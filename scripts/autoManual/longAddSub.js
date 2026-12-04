const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function parseExpr(expr) {
  if (!expr || typeof expr !== "string") return null;
  const match = expr.trim().match(/^([\d.]+)\s*([+\-])\s*([\d.]+)\s*=\s*xxx$/i);
  if (!match) return null;
  return {
    a: parseFloat(match[1]),
    operator: match[2],
    b: parseFloat(match[3]),
  };
}

function formatAnswer(num) {
  const rounded = Math.round(num * 1e10) / 1e10;
  return String(rounded);
}

function processQuestion(q, cidPrefix) {
  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];
  const prefix = cidPrefix || "";
  const dynamicQname = `a${q.qNumber}`;

  const expr = q.expr;
  const layout = q.layout || "Vertical";

  const ctype = q.type || (expr && expr.includes("+") ? "LongAddition" : "LongSubtraction");
  const cid = q.cid || `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans01`;

  let answerValue = "";
  const rawAnswer = q.correctAnswer ?? q.correctanswer;
  if (rawAnswer !== undefined && rawAnswer !== null && String(rawAnswer).trim() !== "") {
    answerValue = String(rawAnswer);
  } else {
    const parsed = parseExpr(expr);
    if (parsed) {
      const result = parsed.operator === "+" ? parsed.a + parsed.b : parsed.a - parsed.b;
      answerValue = formatAnswer(result);
    }
  }

  const compXml = `<div cid="${cid}" ctype="${ctype}" expr="${expr}" layout="${layout}" qname="${dynamicQname}"></div>`;

  let currentContentHtml = q.content
    ? q.content.includes("[LONG:1]")
      ? q.content.replace("[LONG:1]", compXml)
      : q.content + compXml
    : compXml;

  const answerKeyHtml = `<div cid="${cid}" ctype="${ctype}" expr="${expr}" layout="${layout}" qname="${dynamicQname}">\n<div cid="${cid}" type="answerKey">${answerValue}</div>\n</div>`;

  const comp = {
    id: cid,
    value: answerValue,
    type: ctype,
    sourceBrand: "PIM26",
  };
  if (q.subtype) comp.subtype = q.subtype;
  comps.push(comp);

  scoringGroups.push({
    componentGradingRules: [
      {
        componentId: cid,
        componentType: ctype,
        autoScore: true,
        rubricRule: null,
      },
    ],
    maxScore: 1,
  });

  textAnswers.push(answerValue);

  return {
    htmlContent: currentContentHtml,
    answerKeyHtml,
    comps,
    scoringGroups,
    textAnswers,
    commonFields: {
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
      linkToQuestion: q.linkToQuestion,
    },
  };
}

function generate(questionsList) {
  if (!Array.isArray(questionsList)) {
    questionsList = [questionsList];
  }
  let fileContent = "";
  questionsList.forEach((q) => {
    const parts = processQuestion(q);

    const htmlOutput = `
        <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${parts.htmlContent}</div>
        </div>
    `;

    const correctAnswer = { comps: parts.comps };
    const componentgradingrules = { test: null, scoringGroups: parts.scoringGroups };
    const correctanswertexthtml = parts.answerKeyHtml;

    const questionData = buildQuestionData({
      questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
      correctanswer: correctAnswer,
      questionnumber: q.qNumber,
      correctanswertexthtml: correctanswertexthtml,
      componentgradingrules: componentgradingrules,
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
      linktoquestion: q.linkToQuestion
    });

    fileContent += buildCleanInsertSql("question", questionData) + "\n";
  });
  return fileContent;
}

function getUpdateData(q) {
  const parts = processQuestion(q);
  const htmlOutput = `
        <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${parts.htmlContent}</div>
        </div>
    `;
  const correctanswer = { comps: parts.comps };
  const componentgradingrules = { test: null, scoringGroups: parts.scoringGroups };
  const correctanswertexthtml = parts.answerKeyHtml;
  const questionxml = convertHtmlToXmlFormat(htmlOutput.trim());
  return { questionxml, correctanswer, correctanswertexthtml, componentgradingrules };
}

function generateParts(q, cidPrefix) {
  return processQuestion(q, cidPrefix);
}

module.exports = {
  generate,
  generateParts,
  getUpdateData,
};

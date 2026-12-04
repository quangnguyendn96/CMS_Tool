const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function formatNumber(num) {
  const n = Number(num);
  if (!isNaN(n) && Number.isFinite(n) && num.trim() !== "") {
    if (Number.isInteger(n)) {
      return n.toLocaleString("en-US");
    }
    return n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 10 });
  }
  return num;
}

function processQuestion(q, cidPrefix) {
  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];
  const dynamicQname = `a${q.qNumber}`;
  const prefix = cidPrefix || "";
  let currentContentHtml = "";

  if (!q.type || q.type == "standard") {
    currentContentHtml = `${q.content}`;

    const fibMatches = [...currentContentHtml.matchAll(/\[FIB:(\d+)\]/g)];

    fibMatches.forEach((match) => {
      const fibNum = parseInt(match[1], 10);
      const suffixId = String(fibNum).padStart(2, "0");

      const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans${suffixId}`;
      const fibXml = `<div cid="${cid}" ctype="InlineMath" decimal="true" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>`;

      currentContentHtml = currentContentHtml.replace(
        `[FIB:${fibNum}]`,
        fibXml,
      );

      const answerValue = (q[`correctAnswer${fibNum}`] ?? q[`correctanswer${fibNum}`] ?? "") + "";

      comps.push({
        id: cid,
        value: answerValue,
        type: "InlineMath",
        subtype: "not-accepted-exp",
      });

      scoringGroups.push({
        componentGradingRules: [
          {
            componentId: cid,
            componentType: "InlineMath",
            componentSubtype: "not-accepted-exp",
            autoScore: true,
            rubricRule: null,
          },
        ],
        maxScore: 1,
      });
      if (answerValue !== "") textAnswers.push(formatNumber(answerValue));
    });
  } else if (q.type == "daucan") {
    const cid1 = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans01`;
    const cid2 = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans02`;

    const ca1 = q.correctAnswer1 ?? q.correctanswer1;
    const ca2 = q.correctAnswer2 ?? q.correctanswer2;

    const remainderHtml =
      ca2 !== undefined && ca2 !== ""
        ? `\n<div>R</div>\n\n<div>\n<div cid="${cid2}" ctype="InlineMath" decimal="true" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>\n</div>`
        : "";

    currentContentHtml = `
        <div style="display: flex; flex-direction: column;">\n<div style="display: flex; align-items: center;gap: 5px; padding-left: 21px;">
        <div>
        <div cid="${cid1}" ctype="InlineMath" decimal="true" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>
        </div>${remainderHtml}
        </div>
        <div>\\(\\begin{array}{rll} \\require{enclose} ${number1} \\enclose{longdiv}{${number2}} \\end{array}\\)</div>
        </div>`;

    comps.push({
      id: cid1,
      value: ca1,
      type: "InlineMath",
      subtype: "not-accepted-exp",
    });
    textAnswers.push(formatNumber(ca1));

    if (ca2) {
      comps.push({
        id: cid2,
        value: ca2,
        type: "InlineMath",
        subtype: "not-accepted-exp",
      });
      textAnswers.push(formatNumber(ca2));
    }

    scoringGroups.push({
      componentGradingRules: [
        {
          componentId: cid1,
          componentType: "InlineMath",
          componentSubtype: "not-accepted-exp",
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    });
    if (ca2 !== undefined && ca2 !== "") {
      scoringGroups.push({
        componentGradingRules: [
          {
            componentId: cid2,
            componentType: "InlineMath",
            componentSubtype: "not-accepted-exp",
            autoScore: true,
            rubricRule: null,
          },
        ],
        maxScore: 1,
      });
    }
  }

  return {
    htmlContent: currentContentHtml,
    comps,
    scoringGroups,
    textAnswers,
    commonFields: {
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
    },
  };
}

// =========================================================================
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
    const correctanswertexthtml = parts.textAnswers.join("<br />");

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
  const correctanswertexthtml = parts.textAnswers.join("<br />");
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





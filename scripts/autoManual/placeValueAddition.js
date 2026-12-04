const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

const DEFAULT_EXPR = {
  PlaceValueAddition: "xxxx+xxxx=xxxx",
  PlaceValueSubtract: "xxxx-xxxx=xxxx",
};

function normalizeCtype(value, expr) {
  const raw = String(value || "").trim();
  if (/subtract/i.test(raw)) return "PlaceValueSubtract";
  if (/addition|add/i.test(raw)) return "PlaceValueAddition";
  return expr && expr.includes("-") ? "PlaceValueSubtract" : "PlaceValueAddition";
}

function formatNumber(num) {
  const rounded = Math.round(Number(num) * 1e10) / 1e10;
  return String(rounded);
}

function parseNumbersFromSource(source) {
  if (Array.isArray(source)) {
    return source.map(Number).filter(n => Number.isFinite(n));
  }
  if (source === undefined || source === null) return [];

  const text = String(source).trim();
  if (!text) return [];

  const eqMatch = text.match(/^([\d.]+)\s*[+\-]\s*([\d.]+)\s*=\s*([\d.]+)?$/);
  if (eqMatch) {
    return [eqMatch[1], eqMatch[2], eqMatch[3]].filter(Boolean).map(Number);
  }

  if (/[|,;]/.test(text)) {
    return text.split(/[|,;]/).map(s => s.trim()).filter(Boolean).map(Number).filter(n => Number.isFinite(n));
  }

  const value = Number(text);
  return Number.isFinite(value) ? [value] : [];
}

function parseExprNumbers(expr) {
  if (!expr || typeof expr !== "string") return null;
  const match = expr.trim().match(/([\d.]+)\s*([+\-])\s*([\d.]+)\s*=\s*(?:[\d.]+|x+)/i);
  if (!match) return null;
  return { nums: [Number(match[1]), Number(match[3])], operator: match[2] };
}

function buildAnswer(q, expr, ctype) {
  let source = q.values || q.numbers;
  if (source === undefined) source = q.correctAnswer ?? q.correctanswer;

  let nums = parseNumbersFromSource(source);
  const exprParsed = parseExprNumbers(expr);
  if (nums.length < 2 && exprParsed) nums = exprParsed.nums;

  if ([q.a, q.b].every(v => v !== undefined && v !== null && String(v).trim() !== "")) {
    nums = [Number(q.a), Number(q.b)];
  }

  const operator = ctype === "PlaceValueSubtract"
    ? "-"
    : (exprParsed && exprParsed.operator === "-" ? "-" : "+");

  const a = nums[0];
  const b = nums[1];
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error("PlaceValue: cần 2 số để tính đáp án (values/numbers/correctAnswer hoặc expr).");
  }

  const computed = operator === "-" ? a - b : a + b;
  const result = Number.isFinite(nums[2]) ? nums[2] : computed;
  const parts = [a, b, result].map(formatNumber);

  return {
    a,
    b,
    result,
    value: parts.join("|"),
  };
}

function processQuestion(q, cidPrefix) {
  const prefix = cidPrefix || "";
  const ctype = normalizeCtype(q.type || q.ctype, q.expr);
  const expr = q.expr || DEFAULT_EXPR[ctype];
  const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans01`;
  const qname = q.qname || `a${q.qNumber}`;
  const answer = buildAnswer(q, expr, ctype);

  const layoutAttr = q.layout ? ` layout="${q.layout}"` : "";
  const subtypeAttr = q.subtype ? ` subtype="${q.subtype}"` : "";
  const compXml = `<div cid="${cid}" ctype="${ctype}" expr="${expr}"${layoutAttr}${subtypeAttr} qname="${qname}"></div>`;

  const htmlContent = q.content
    ? q.content.includes("[PLACEVALUE:1]")
      ? q.content.replace("[PLACEVALUE:1]", compXml)
      : q.content + compXml
    : compXml;

  const answerKeyHtml = `<div cid="${cid}" ctype="${ctype}" expr="${expr}"${layoutAttr}${subtypeAttr} qname="${qname}">\n<div cid="${cid}" type="answerKey">${answer.value}</div>\n</div>`;

  const comp = {
    id: cid,
    value: answer.value,
    type: ctype,
  };
  if (q.sourceBrand) comp.sourceBrand = q.sourceBrand;
  if (q.subtype) comp.subtype = q.subtype;

  const scoringGroups = [
    {
      componentGradingRules: [
        {
          componentId: cid,
          componentType: ctype,
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    },
  ];

  return {
    htmlContent,
    answerKeyHtml,
    comps: [comp],
    scoringGroups,
    textAnswers: [answer.value],
    commonFields: {
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
      linkToQuestion: q.linkToQuestion,
    },
  };
}

function generate(questionsList) {
  const list = Array.isArray(questionsList) ? questionsList : [questionsList];
  let fileContent = "";

  list.forEach(q => {
    const parts = processQuestion(q);
    const htmlOutput = `
        <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${parts.htmlContent}</div>
        </div>
    `;

    const questionData = buildQuestionData({
      questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
      correctanswer: { comps: parts.comps },
      questionnumber: q.qNumber,
      correctanswertexthtml: parts.answerKeyHtml,
      componentgradingrules: { test: null, scoringGroups: parts.scoringGroups },
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
      linktoquestion: q.linkToQuestion,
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

  return {
    questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
    correctanswer: { comps: parts.comps },
    correctanswertexthtml: parts.answerKeyHtml,
    componentgradingrules: { test: null, scoringGroups: parts.scoringGroups },
  };
}

function generateParts(q, cidPrefix) {
  return processQuestion(q, cidPrefix);
}

module.exports = {
  generate,
  generateParts,
  getUpdateData,
};

const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function processQuestion(q, cidPrefix) {
  const contentHtml = q.content;
  const prefix = cidPrefix || "";
  const subtype = q.subtype || "MC";

  const inputData = {
    a: q.a,
    b: q.b,
    c: q.c,
    d: q.d,
  };

  const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans01`;
  const dynamicQname = `a${q.qNumber}`;

  const htmlItems = [];
  for (const [key, val] of Object.entries(inputData)) {
    if (val !== undefined && val !== null && val !== "") {
      htmlItems.push(`  <div itemid="${key}" itemlabel="">${val}</div>`);
    }
  }

  const htmlContent = `${contentHtml}
<div cid="${cid}" ctype="MultipleChoice" layout="${q.layout || "Horizontal"}" qname="${dynamicQname}" rendertype="hidden-label" subtype="${subtype}">
${htmlItems.join("\n\n")}
</div>`;

  let compsValue;
  let correctanswertexthtml;

  if (subtype === "MSC") {
    const raw = (q.correctAnswer || q.correctanswer || "a") + "";
    const letters = raw.split(",").map(s => s.trim().toLowerCase()).filter(l => ["a","b","c","d"].includes(l));
    compsValue = letters.join(",");
    correctanswertexthtml = letters.map(l => inputData[l]).filter(Boolean).join("<br />");
  } else {
    const actualCorrectKey = q.correctAnswer || q.correctanswer || "a";
    const userChoice = actualCorrectKey.toLowerCase().trim();
    const correctLetter = ["a", "b", "c", "d"].includes(userChoice)
      ? userChoice
      : (userChoice[0] || "a");
    compsValue = correctLetter;
    correctanswertexthtml = q[actualCorrectKey] || inputData[correctLetter];
  }

  const comps = [
    {
      id: cid,
      value: compsValue,
      type: "MultipleChoice",
    },
  ];

  const scoringGroups = [
    {
      componentGradingRules: [
        {
          componentId: cid,
          componentType: "MultipleChoice",
          componentSubtype: null,
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    },
  ];

  return {
    htmlContent,
    comps,
    scoringGroups,
    textAnswers: correctanswertexthtml ? [correctanswertexthtml] : [],
    commonFields: {
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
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

    const htmlOutput = `<div class="question-questionStem question-questionStem-1-column"><div class="question-stem-content">${parts.htmlContent}</div></div>`;

    const correctanswerObj = { comps: parts.comps };
    const componentgradingrules = { test: null, scoringGroups: parts.scoringGroups };
    const correctanswertexthtml = parts.textAnswers.join("<br />");

    const questionData = buildQuestionData({
      questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
      correctanswer: correctanswerObj,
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
  const htmlOutput = `<div class="question-questionStem question-questionStem-1-column"><div class="question-stem-content">${parts.htmlContent}</div></div>`;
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
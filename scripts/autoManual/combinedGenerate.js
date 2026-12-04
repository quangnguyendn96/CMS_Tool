const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function combineParts(parts, qNumber) {
  const commonFields = parts[0].commonFields || {};
  const data = buildCombinedData(parts);

  const questionData = buildQuestionData({
    questionxml: data.questionxml,
    correctanswer: data.correctanswer,
    questionnumber: qNumber,
    correctanswertexthtml: data.correctanswertexthtml,
    componentgradingrules: data.componentgradingrules,
    passageid: commonFields.passageid,
    resourceid: commonFields.resourceid,
    productid: commonFields.productid,
    linktoquestion: commonFields.linkToQuestion
  });

  return buildCleanInsertSql("question", questionData) + "\n";
}

function buildCombinedData(parts) {
  const combinedHtmlContent = parts.map(p => p.htmlContent).join("\n");

  const combinedComps = [];
  const combinedScoringGroups = [];
  const textAnswers = [];

  for (const p of parts) {
    if (p.comps) combinedComps.push(...p.comps);
    if (p.scoringGroups) combinedScoringGroups.push(...p.scoringGroups);
    if (p.textAnswers) textAnswers.push(...p.textAnswers);
  }

  const htmlOutput = `
    <div class="question-questionStem question-questionStem-1-column">
      <div class="question-stem-content">${combinedHtmlContent}</div>
    </div>
  `;

  return {
    questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
    correctanswer: { comps: combinedComps },
    correctanswertexthtml: textAnswers.join("<br />"),
    componentgradingrules: { test: null, scoringGroups: combinedScoringGroups },
  };
}

module.exports = { combineParts, buildCombinedData };

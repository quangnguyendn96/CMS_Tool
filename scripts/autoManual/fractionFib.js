const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function processToUpdateData(q) {
  let currentContentHtml = `${q.content}`;

  const fractionSubtype = q.type || "Fraction";

  const fractionMatches = [
    ...currentContentHtml.matchAll(/\[FRACTION:(\d+)\]/g),
  ];

  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];
  const dynamicQname = `a${q.qNumber}`;

  fractionMatches.forEach((match) => {
    const fracNum = parseInt(match[1], 10);
    const suffixId = String(fracNum).padStart(2, "0");
    const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}_ans${suffixId}`;

    const expAttr =
      fractionSubtype === "Expression" && q[`exp${fracNum}`]
        ? ` exp="${q[`exp${fracNum}`]}"`
        : "";
    const fractionXml = `<div cid="${cid}" ctype="FractionFIB" qname="${dynamicQname}" type="${fractionSubtype}"${expAttr}></div>`;
    currentContentHtml = currentContentHtml.replace(
      `[FRACTION:${fracNum}]`,
      fractionXml,
    );

    const answerValue =
      (q[`correctAnswer${fracNum}`] ??
        q[`correctanswer${fracNum}`] ??
        q.correctAnswer ??
        q.correctanswer ??
        "") + "";

    const compSubtype =
      fractionSubtype === "MixedNumber" ? "MixedNumber" : "FractionFIB";

    comps.push({
      id: cid,
      value: answerValue,
      type: "FractionFIB",
      subtype: compSubtype,
    });

    scoringGroups.push({
      componentGradingRules: [
        {
          componentId: cid,
          componentType: "FractionFIB",
          componentSubtype: compSubtype,
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    });

    if (answerValue !== "") {
      if (
        answerValue.includes("|") &&
        (fractionSubtype == "Fraction" || fractionSubtype == "Expression")
      ) {
        let mathTexHtml;
        if (answerValue.split("|").length == 3) {
          const parts = answerValue.split("|");
          const honSo = parts[0] || "";
          const tuSo = parts[1] || "";
          const mauSo = parts[2] || "";
          mathTexHtml = `<span class="math-tex">\\(${honSo}\\frac{${tuSo}}{${mauSo}}\\)</span>`;
        } else {
          const parts = answerValue.split("|");
          const tuSo = parts[0] || "";
          const mauSo = parts[1] || "";
          mathTexHtml = `<span class="math-tex">\\(\\frac{${tuSo}}{${mauSo}}\\)</span>`;
        }
        textAnswers.push(mathTexHtml);
      } else if (
        answerValue.includes("|") &&
        fractionSubtype == "MixedNumber"
      ) {
        const parts = answerValue.split("|");
        const honSo = parts[0] || "";
        const tuSo = parts[1] || "";
        const mauSo = parts[2] || "";
        const mathTexHtml = `<span class="math-tex">\\(${honSo}\\frac{${tuSo}}{${mauSo}}\\)</span>`;
        textAnswers.push(mathTexHtml);
      } else {
        textAnswers.push(answerValue);
      }
    }
  });

  const htmlOutput = `
      <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${currentContentHtml}</div>
      </div>
    `;

  const correctanswer = { comps };
  const componentgradingrules = { test: null, scoringGroups };
  const correctanswertexthtml = textAnswers.join("<br />");

  const questionxml = convertHtmlToXmlFormat(htmlOutput.trim());
  return {
    questionxml,
    correctanswer,
    correctanswertexthtml,
    componentgradingrules,
  };
}

function generate(questionsList) {
  if (!Array.isArray(questionsList)) {
    questionsList = [questionsList];
  }
  let fileContent = "";

  questionsList.forEach((q) => {
    let currentContentHtml = `${q.content}`;

    // ĐỌC DỮ LIỆU ĐỘNG: Lấy type từ data gửi lên, nếu không có tự động lấy mặc định "Fraction"
    const fractionSubtype = q.type || "Fraction";

    const fractionMatches = [
      ...currentContentHtml.matchAll(/\[FRACTION:(\d+)\]/g),
    ];

    const comps = [];
    const scoringGroups = [];
    const textAnswers = [];
    const dynamicQname = `a${q.qNumber}`;

    fractionMatches.forEach((match) => {
      const fracNum = parseInt(match[1], 10);
      const suffixId = String(fracNum).padStart(2, "0");
      const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}_ans${suffixId}`;

      // 1. Map biến động fractionSubtype vào thuộc tính type="..." của thẻ XML
      const expAttr =
        fractionSubtype === "Expression" && q[`exp${fracNum}`]
          ? ` exp="${q[`exp${fracNum}`]}"`
          : "";
      const fractionXml = `<div cid="${cid}" ctype="FractionFIB" qname="${dynamicQname}" type="${fractionSubtype}"${expAttr}></div>`;
      currentContentHtml = currentContentHtml.replace(
        `[FRACTION:${fracNum}]`,
        fractionXml,
      );

      const answerValue =
        (q[`correctAnswer${fracNum}`] ??
          q[`correctanswer${fracNum}`] ??
          q.correctAnswer ??
          q.correctanswer ??
          "") + "";

      const compSubtype =
        fractionSubtype === "MixedNumber" ? "MixedNumber" : "FractionFIB";

      // 2. Map biến động fractionSubtype vào trường subtype của object chấm điểm comps
      comps.push({
        id: cid,
        value: answerValue,
        type: "FractionFIB",
        subtype: compSubtype,
      });

      // 3. Map biến động fractionSubtype vào quy tắc chấm điểm scoringGroups
      scoringGroups.push({
        componentGradingRules: [
          {
            componentId: cid,
            componentType: "FractionFIB",
            componentSubtype: compSubtype,
            autoScore: true,
            rubricRule: null,
          },
        ],
        maxScore: 1,
      });

      if (answerValue !== "") {
        if (
          answerValue.includes("|") &&
          (fractionSubtype == "Fraction" || fractionSubtype == "Expression")
        ) {
          const parts = answerValue.split("|");
          const tuSo = parts[0] || "";
          const mauSo = parts[1] || "";

          // Tạo chuỗi định dạng hiển thị Math-Tex đúng theo yêu cầu của bạn
          const mathTexHtml = `<span class="math-tex">\\(\\frac{${tuSo}}{${mauSo}}\\)</span>`;
          textAnswers.push(mathTexHtml);
        } else if (
          answerValue.includes("|") &&
          fractionSubtype == "MixedNumber"
        ) {
          const parts = answerValue.split("|");
          const honSo = parts[0] || "";
          const tuSo = parts[1] || "";
          const mauSo = parts[2] || "";

          // Tạo chuỗi định dạng hiển thị Math-Tex đúng theo yêu cầu của bạn
          const mathTexHtml = `<span class="math-tex">\\(${honSo}\\frac{${tuSo}}{${mauSo}}\\)</span>`;
          textAnswers.push(mathTexHtml);
        } else {
          // Fallback nếu chuỗi không chứa dấu gạch đứng để tránh lỗi sập code
          textAnswers.push(answerValue);
        }
      }
    });

    const htmlOutput = `
      <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${currentContentHtml}</div>
      </div>
    `;

    const correctanswer = { comps };
    const componentgradingrules = { test: null, scoringGroups };
    const correctanswertexthtml = textAnswers.join("<br />");

    const questionData = buildQuestionData({
      questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
      correctanswer: correctanswer,
      questionnumber: q.qNumber,
      correctanswertexthtml: correctanswertexthtml,
      componentgradingrules: componentgradingrules,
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
  return processToUpdateData(q);
}

function processQuestion(q, cidPrefix) {
  let currentContentHtml = `${q.content}`;

  const fractionSubtype = q.type || "Fraction";
  const prefix = cidPrefix || "";

  const fractionMatches = [
    ...currentContentHtml.matchAll(/\[FRACTION:(\d+)\]/g),
  ];

  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];
  const dynamicQname = `a${q.qNumber}`;

  fractionMatches.forEach((match) => {
    const fracNum = parseInt(match[1], 10);
    const suffixId = String(fracNum).padStart(2, "0");
    const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans${suffixId}`;

    const expAttr =
      fractionSubtype === "Expression" && q[`exp${fracNum}`]
        ? ` exp="${q[`exp${fracNum}`]}"`
        : "";
    const fractionXml = `<div cid="${cid}" ctype="FractionFIB" qname="${dynamicQname}" type="${fractionSubtype}"${expAttr}></div>`;
    currentContentHtml = currentContentHtml.replace(
      `[FRACTION:${fracNum}]`,
      fractionXml,
    );

    const answerValue =
      (q[`correctAnswer${fracNum}`] ??
        q[`correctanswer${fracNum}`] ??
        q.correctAnswer ??
        q.correctanswer ??
        "") + "";

    const compSubtype =
      fractionSubtype === "MixedNumber" ? "MixedNumber" : "FractionFIB";

    comps.push({
      id: cid,
      value: answerValue,
      type: "FractionFIB",
      subtype: compSubtype,
    });

    scoringGroups.push({
      componentGradingRules: [
        {
          componentId: cid,
          componentType: "FractionFIB",
          componentSubtype: compSubtype,
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    });

    if (answerValue !== "") {
      if (
        answerValue.includes("|") &&
        (fractionSubtype == "Fraction" || fractionSubtype == "Expression")
      ) {
        const parts = answerValue.split("|");
        const tuSo = parts[0] || "";
        const mauSo = parts[1] || "";
        const mathTexHtml = `<span class="math-tex">\\(\\frac{${tuSo}}{${mauSo}}\\)</span>`;
        textAnswers.push(mathTexHtml);
      } else if (
        answerValue.includes("|") &&
        fractionSubtype == "MixedNumber"
      ) {
        const parts = answerValue.split("|");
        const honSo = parts[0] || "";
        const tuSo = parts[1] || "";
        const mauSo = parts[2] || "";
        const mathTexHtml = `<span class="math-tex">\\(${honSo}\\frac{${tuSo}}{${mauSo}}\\)</span>`;
        textAnswers.push(mathTexHtml);
      } else {
        textAnswers.push(answerValue);
      }
    }
  });

  return {
    htmlContent: currentContentHtml,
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

function generateParts(q, cidPrefix) {
  return processQuestion(q, cidPrefix);
}

module.exports = {
  generate,
  generateParts,
  getUpdateData,
};

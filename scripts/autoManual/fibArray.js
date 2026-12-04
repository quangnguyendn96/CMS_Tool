const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function processToUpdateData(q) {
  let currentContentHtml = q.content || "";
  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];
  const dynamicQname = `a${q.qNumber}`;

  const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}_ans01`;

  const fibMatches = [...currentContentHtml.matchAll(/\[FIB:(\d+)\]/g)];

  if (fibMatches.length > 0) {
    const valueParts = [];
    const subtypeParts = [];

    fibMatches.forEach((match) => {
      const fibNum = parseInt(match[1], 10);

      const fibXml = `<div ctype="Fib_Array" decimal="true" gid="${cid}" index="${fibNum}" itype="InlineMath" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>`;
      currentContentHtml = currentContentHtml.replace(`[FIB:${fibNum}]`, fibXml);

      const answerValue = (q[`correctAnswer${fibNum}`] ?? q[`correctanswer${fibNum}`] ?? "") + "";

      valueParts.push(`\${${fibNum}:${answerValue}}`);

      subtypeParts.push("InlineMath(not-accepted-exp)");

      if (answerValue !== "") textAnswers.push(answerValue);
    });

    const finalSubtype = subtypeParts.join(";");
    const finalValue = `[${valueParts.join(";")}]`;

    comps.push({
      id: cid,
      value: finalValue,
      type: "Fib_Array",
      subtype: finalSubtype,
      scoreRule: q.scoreRule,
      sourceBrand: "PIM26",
    });

    scoringGroups.push({
      componentGradingRules: [
        {
          componentId: cid,
          componentType: "Fib_Array",
          componentSubtype: finalSubtype,
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    });
  }

  const htmlOutput = `
        <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${currentContentHtml}</div>
        </div>
    `;

  const correctanswer = { comps };
  const componentgradingrules = { test: null, scoringGroups };
  const correctanswertexthtml = textAnswers.join("; ");

  const questionxml = convertHtmlToXmlFormat(htmlOutput.trim());
  return { questionxml, correctanswer, correctanswertexthtml, componentgradingrules };
}

function generate(questionsList) {
  if (!Array.isArray(questionsList)) {
    questionsList = [questionsList];
  }
  let fileContent = "";
  
  questionsList.forEach((q) => {
    let currentContentHtml = q.content || "";
    const comps = [];
    const scoringGroups = [];
    const textAnswers = [];
    const dynamicQname = `a${q.qNumber}`;
    
    // GID dùng chung cho tất cả các ô FIB trong câu hỏi này
    const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}_ans01`;

      // Quét tìm toàn bộ các thẻ [FIB:X] có trong nội dung câu hỏi
      const fibMatches = [...currentContentHtml.matchAll(/\[FIB:(\d+)\]/g)];

      if (fibMatches.length > 0) {
        const valueParts = [];
        const subtypeParts = [];

        fibMatches.forEach((match) => {
          const fibNum = parseInt(match[1], 10);

          // SỬA TẠI ĐÂY: Thay thế trực tiếp [FIB:X] thành thẻ div Fib_Array đầy đủ thuộc tính, không bọc cha nữa
          const fibXml = `<div ctype="Fib_Array" decimal="true" gid="${cid}" index="${fibNum}" itype="InlineMath" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>`;
          currentContentHtml = currentContentHtml.replace(`[FIB:${fibNum}]`, fibXml);

          // Lấy đáp án tương ứng từ JSON (Ví dụ: q.correctAnswer1, q.correctAnswer2...)
          const answerValue = (q[`correctAnswer${fibNum}`] ?? q[`correctanswer${fibNum}`] ?? "") + "";
          
          // Đẩy vào mảng để sinh chuỗi value dạng: [${1:ans1};${2:ans2}]
          valueParts.push(`\${${fibNum}:${answerValue}}`);
          
          // Thêm chuỗi subtype tương ứng với từng ô nhập
          subtypeParts.push("InlineMath(not-accepted-exp)");
          
          if (answerValue !== "") textAnswers.push(answerValue);
        });

        // GIỮ NGUYÊN cấu trúc correctAnswer và gradingrule đã đúng của bạn
        const finalSubtype = subtypeParts.join(";");
        const finalValue = `[${valueParts.join(";")}]`;

        comps.push({
          id: cid,
          value: finalValue,
          type: "Fib_Array",
          subtype: finalSubtype,
          scoreRule : q.scoreRule,
          sourceBrand: "PIM26",

        });

        scoringGroups.push({
          componentGradingRules: [
            {
              componentId: cid,
              componentType: "Fib_Array",
              componentSubtype: finalSubtype,
              autoScore: true,
              rubricRule: null,
            },
          ],
          maxScore: 1,
        });
      }

    // Convert toàn bộ nội dung sau khi đã inline các thẻ div thành XML
    const htmlOutput = `
        <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">${currentContentHtml}</div>
        </div>
    `;

    const correctAnswer = { comps };
    const componentgradingrules = { test: null, scoringGroups };
    const correctAnswertexthtml = textAnswers.join("; ");

    const questionData = buildQuestionData({
      questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
      correctanswer: correctAnswer,
      questionnumber: q.qNumber,
      correctanswertexthtml: correctAnswertexthtml,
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
  return processToUpdateData(q);
}

function generateParts(q, cidPrefix) {
  const prefix = cidPrefix || "";
  let currentContentHtml = q.content || "";
  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];
  const dynamicQname = `a${q.qNumber}`;

  const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans01`;

  const fibMatches = [...currentContentHtml.matchAll(/\[FIB:(\d+)\]/g)];

  if (fibMatches.length > 0) {
    const valueParts = [];
    const subtypeParts = [];

    fibMatches.forEach((match) => {
      const fibNum = parseInt(match[1], 10);

      const fibXml = `<div ctype="Fib_Array" decimal="true" gid="${cid}" index="${fibNum}" itype="InlineMath" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>`;
      currentContentHtml = currentContentHtml.replace(`[FIB:${fibNum}]`, fibXml);

      const answerValue = (q[`correctAnswer${fibNum}`] ?? q[`correctanswer${fibNum}`] ?? "") + "";

      valueParts.push(`\${${fibNum}:${answerValue}}`);

      subtypeParts.push("InlineMath(not-accepted-exp)");

      if (answerValue !== "") textAnswers.push(answerValue);
    });

    const finalSubtype = subtypeParts.join(";");
    const finalValue = `[${valueParts.join(";")}]`;

    comps.push({
      id: cid,
      value: finalValue,
      type: "Fib_Array",
      subtype: finalSubtype,
      scoreRule: q.scoreRule,
      sourceBrand: "PIM26",
    });

    scoringGroups.push({
      componentGradingRules: [
        {
          componentId: cid,
          componentType: "Fib_Array",
          componentSubtype: finalSubtype,
          autoScore: true,
          rubricRule: null,
        },
      ],
      maxScore: 1,
    });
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
      linkToQuestion: q.linkToQuestion,
    },
  };
}

module.exports = {
  generate,
  generateParts,
  getUpdateData,
};
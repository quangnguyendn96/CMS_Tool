const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function processToUpdateData(q) {
  let finalContentHtml = q.content;

  const dropMatches = [...finalContentHtml.matchAll(/\[DROP:(\d+)\]/g)];

  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];

  dropMatches.forEach((match) => {
    const dropNum = parseInt(match[1], 10);
    const suffixId = String(dropNum).padStart(2, '0');

    const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}_ans${suffixId}`;
    const dynamicQname = `a${q.qNumber}`;

    const inputData = {
      a: q[`a${dropNum}`],
      b: q[`b${dropNum}`],
      c: q[`c${dropNum}`],
      d: q[`d${dropNum}`],
      e: q[`e${dropNum}`],
      f: q[`f${dropNum}`],
    };

    const correctLetter = q[`correctanswer${dropNum}`] || q[`correctAnswer${dropNum}`] || q.correctanswer || q.correctAnswer || 'a';

    const htmlItems = [];
    for (const [key, val] of Object.entries(inputData)) {
      if (val !== undefined && val !== null && val !== '') {
        htmlItems.push(`<div idx="${key}">${val}</div>`);
      }
    }

    const dropDownXml = `<div cid="${cid}" ctype="Drop_Down" qname="${dynamicQname}"><div subid="options"><div idx="">Choose</div>\n${htmlItems.join('\n')}\n</div></div>`;

    finalContentHtml = finalContentHtml.replace(`[DROP:${dropNum}]`, dropDownXml);

    comps.push({
      id: cid,
      value: correctLetter,
      type: "Drop_Down"
    });

    scoringGroups.push({
      componentGradingRules: [
        { 
          componentId: cid, 
          componentType: "Drop_Down", 
          componentSubtype: null, 
          autoScore: true, 
          rubricRule: null 
        }
      ],
      maxScore: 1
    });

    const answerText = q[`${correctLetter}${dropNum}`];
    if (answerText) textAnswers.push(answerText);
  });

  const htmlOutput = `<div class="question-questionStem question-questionStem-1-column"><div class="question-stem-content">${finalContentHtml}</div></div>`;

  const correctanswer = { comps };
  const componentgradingrules = { test: null, scoringGroups };
  const correctanswertexthtml = textAnswers.join('<br />');

  const questionxml = convertHtmlToXmlFormat(htmlOutput.trim());
  return { questionxml, correctanswer, correctanswertexthtml, componentgradingrules };
}

// =========================================================================
function generate(questionsList) {
  if (!Array.isArray(questionsList)) {
    questionsList = [questionsList];
  }
  let fileContent = "";

  questionsList.forEach((q) => {
    let finalContentHtml = q.content;

    // Quét tìm toàn bộ các thẻ [DROP:X] trong nội dung câu hỏi
    const dropMatches = [...finalContentHtml.matchAll(/\[DROP:(\d+)\]/g)];

    const comps = [];
    const scoringGroups = [];
    const textAnswers = [];

    // Duyệt qua từng DROP để dựng cấu trúc XML và Data chấm điểm
    dropMatches.forEach((match) => {
      const dropNum = parseInt(match[1], 10);            // Số thứ tự: 1, 2, 3...
      const suffixId = String(dropNum).padStart(2, '0'); // Chuyển thành đuôi: 01, 02...
      
      const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}_ans${suffixId}`; 
      const dynamicQname = `a${q.qNumber}`; 

      // Gom các lựa chọn tương ứng với số thứ tự DROP (Ví dụ: a1, b1, c1, d1)
      const inputData = {
        a: q[`a${dropNum}`],
        b: q[`b${dropNum}`],
        c: q[`c${dropNum}`],
        d: q[`d${dropNum}`],
        e: q[`e${dropNum}`],
        f: q[`f${dropNum}`],
      };

      // ĐÃ SỬA LOGIC ĐỌC ĐÁP ÁN: 
      // Kiểm tra xem frontend truyền 'correctanswer1' hay 'correctAnswer1' hay 'correctanswer' (không số) để lấy đúng key ('a','b','c','d')
      const correctLetter = q[`correctanswer${dropNum}`] || q[`correctAnswer${dropNum}`] || q.correctanswer || q.correctAnswer || 'a';

      // Tạo mảng thẻ div chứa các option cho ô Dropdown này
      const htmlItems = [];
      for (const [key, val] of Object.entries(inputData)) {
        if (val !== undefined && val !== null && val !== '') {
          htmlItems.push(`<div idx="${key}">${val}</div>`);
        }
      }

      // Khung cấu trúc Dropdown XML nội tại của DROP hiện tại
      const dropDownXml = `<div cid="${cid}" ctype="Drop_Down" qname="${dynamicQname}"><div subid="options"><div idx="">Choose</div>\n${htmlItems.join('\n')}\n</div></div>`;

      // Thay thế thẻ [DROP:X] bằng đoạn Dropdown XML vừa dựng xong
      finalContentHtml = finalContentHtml.replace(`[DROP:${dropNum}]`, dropDownXml);

      // Đẩy cấu trúc đáp án vào danh sách comps tổng
      comps.push({
        id: cid,
        value: correctLetter,
        type: "Drop_Down"
      });

      // Đẩy quy tắc chấm điểm tự động vào danh sách scoringGroups tổng
      scoringGroups.push({
        componentGradingRules: [
          { 
            componentId: cid, 
            componentType: "Drop_Down", 
            componentSubtype: null, 
            autoScore: true, 
            rubricRule: null 
          }
        ],
        maxScore: 1
      });

      // Truy xuất chuỗi text đáp án đúng thực tế (Ví dụ: q['a1'] -> "<") để hiển thị giải trình
      const answerText = q[`${correctLetter}${dropNum}`];
      if (answerText) textAnswers.push(answerText);
    });

    // Bọc khung HTML tổng bên ngoài câu hỏi sau khi đã thay thế toàn bộ DROP inline
    const htmlOutput = `<div class="question-questionStem question-questionStem-1-column"><div class="question-stem-content">${finalContentHtml}</div></div>`;

    // Tổng hợp lại các Object đầu ra cuối cùng cho câu hỏi
    const correctanswer = { comps };
    const componentgradingrules = { test: null, scoringGroups };
    const correctanswertexthtml = textAnswers.join('<br />');

    const questionData = buildQuestionData({
      questionxml: convertHtmlToXmlFormat(htmlOutput.trim()),
      correctanswer: correctanswer,
      questionnumber: q.qNumber,
      correctanswertexthtml: correctanswertexthtml,
      componentgradingrules: componentgradingrules,
      passageid: q.passageid,   // Lấy động từ dữ liệu ngoài đổ vào qua app.js
      resourceid: q.resourceid,
      productid: q.productid,  // Lấy động từ dữ liệu ngoài đổ vào qua app.js
      linktoquestion: q.linkToQuestion
    });

    // Sinh câu lệnh SQL INSERT và tích lũy vào fileContent
    fileContent += buildCleanInsertSql('question', questionData) + "\n";
  });

  return fileContent;
}

function getUpdateData(q) {
  return processToUpdateData(q);
}

function generateParts(q, cidPrefix) {
  const prefix = cidPrefix || "";
  let finalContentHtml = q.content;

  const dropMatches = [...finalContentHtml.matchAll(/\[DROP:(\d+)\]/g)];

  const comps = [];
  const scoringGroups = [];
  const textAnswers = [];

  dropMatches.forEach((match) => {
    const dropNum = parseInt(match[1], 10);
    const suffixId = String(dropNum).padStart(2, '0');

    const cid = `${q.productcode}_${q.resourceid}_q${q.qNumber}${prefix}_ans${suffixId}`;
    const dynamicQname = `a${q.qNumber}`;

    const inputData = {
      a: q[`a${dropNum}`],
      b: q[`b${dropNum}`],
      c: q[`c${dropNum}`],
      d: q[`d${dropNum}`],
      e: q[`e${dropNum}`],
      f: q[`f${dropNum}`],
    };

    const correctLetter = q[`correctanswer${dropNum}`] || q[`correctAnswer${dropNum}`] || q.correctanswer || q.correctAnswer || 'a';

    const htmlItems = [];
    for (const [key, val] of Object.entries(inputData)) {
      if (val !== undefined && val !== null && val !== '') {
        htmlItems.push(`<div idx="${key}">${val}</div>`);
      }
    }

    const dropDownXml = `<div cid="${cid}" ctype="Drop_Down" qname="${dynamicQname}"><div subid="options"><div idx="">Choose</div>\n${htmlItems.join('\n')}\n</div></div>`;

    finalContentHtml = finalContentHtml.replace(`[DROP:${dropNum}]`, dropDownXml);

    comps.push({
      id: cid,
      value: correctLetter,
      type: "Drop_Down"
    });

    scoringGroups.push({
      componentGradingRules: [
        {
          componentId: cid,
          componentType: "Drop_Down",
          componentSubtype: null,
          autoScore: true,
          rubricRule: null
        }
      ],
      maxScore: 1
    });

    const answerText = q[`${correctLetter}${dropNum}`];
    if (answerText) textAnswers.push(answerText);
  });

  return {
    htmlContent: finalContentHtml,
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
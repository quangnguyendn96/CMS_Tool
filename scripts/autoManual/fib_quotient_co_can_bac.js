const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const { buildCleanInsertSql, buildQuestionData, saveSqlFile } = require("./questionTemplate");

// =========================================================================
// 1. DANH SÁCH (LIST) CÁC CÂU HỎI ĐẦU VÀO
// Test trường hợp number2 = '' (không có số dư) ở câu hỏi số 3 để kiểm tra logic
// =========================================================================
const questionsList = [
    {
        qNumber: 49,
        number1: 19,
        number2: "$114.00",
        correctAnswer1: "6.00",
        correctAnswer2: ''
    },
    {
        qNumber: 50,
        number1: 26,
        number2: "$208.00",
        correctAnswer1: "8.00",
        correctAnswer2: ''
    },
    {
        qNumber: 51,
        number1: 15,
        number2: "$139.50",
        correctAnswer1: "9.30",
        correctAnswer2: ''
    },
    {
        qNumber: 52,
        number1: 42,
        number2: "$153.30",
        correctAnswer1: "3.65",
        correctAnswer2: ''
    },
    {
        qNumber: 53,
        number1: 28,
        number2: "$157.92",
        correctAnswer1: "5.64",
        correctAnswer2: ''
    },
    {
        qNumber: 54,
        number1: 31,
        number2: "$186.62",
        correctAnswer1: "6.02",
        correctAnswer2: ''
    },
    {
        qNumber: 55,
        number1: 53,
        number2: "$365.70",
        correctAnswer1: "6.90",
        correctAnswer2: ''
    },
    {
        qNumber: 56,
        number1: 85,
        number2: "$177.65",
        correctAnswer1: "2.09",
        correctAnswer2: ''
    },
    {
        qNumber: 57,
        number1: 34,
        number2: "$173.06",
        correctAnswer1: "5.09",
        correctAnswer2: ''
    },
    {
        qNumber: 58,
        number1: 47,
        number2: "$325.24",
        correctAnswer1: "6.92",
        correctAnswer2: ''
    },
    {
        qNumber: 59,
        number1: 32,
        number2: "$322.56",
        correctAnswer1: "10.08",
        correctAnswer2: ''
    },
    {
        qNumber: 60,
        number1: 11,
        number2: "$250.25",
        correctAnswer1: "22.75",
        correctAnswer2: ''
    },
    {
        qNumber: 61,
        number1: 28,
        number2: "$56.56",
        correctAnswer1: "2.02",
        correctAnswer2: ''
    },
    {
        qNumber: 62,
        number1: 17,
        number2: "$35.02",
        correctAnswer1: "2.06",
        correctAnswer2: ''
    },
    {
        qNumber: 63,
        number1: 26,
        number2: "$286.26",
        correctAnswer1: "11.01",
        correctAnswer2: ''
    },
    {
        qNumber: 64,
        number1: 64,
        number2: "$204.80",
        correctAnswer1: "3.20",
        correctAnswer2: ''
    }
];
const passageid = '9557369';
const resourceid = '493914';

let fileContent = "-- --- GENERATED SQL INSERT LIST ---\n\n";

questionsList.forEach((q) => {
    // Định nghĩa nội dung HTML hiển thị phép toán
    const contentHtml = `<div style="display: flex; flex-direction: column;">\n<div style="display: flex; align-items: center;gap: 5px; padding-left: 21px;">`;

    const cid1 = `803198_g5_cla_l11_15_ch3_q0${q.qNumber}_ans01`;
    const cid2 = `803198_g5_cla_l11_15_ch3_q0${q.qNumber}_ans02`;
    const dynamicQname = `a${q.qNumber}`;

    const remainderHtml = q.correctAnswer2 !== '' ? `\n<div>R</div>\n\n<div>\n<div cid="${cid2}" ctype="InlineMath" decimal="true" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>\n</div>` : '';

    const questionxml = `
<div class="question-questionStem question-questionStem-1-column">
<div class="question-stem-content">
${contentHtml}
<div>
$<div cid="${cid1}" ctype="InlineMath" decimal="true" numberonly="true" qname="${dynamicQname}" subtype="primary"></div>
</div>${remainderHtml}
</div>
<div>\\(\\begin{array}{rll} \\require{enclose} ${q.number1} \\enclose{longdiv}{${q.number2}} \\end{array}\\)</div>
</div>
</div>
</div>
`;

    // Cấu trúc comps đáp án động dựa trên sự tồn tại của number2
    const comps = [
        { id: cid1, value: q.correctAnswer1 + "", type: "InlineMath", subtype: "not-accepted-exp" }
    ];
    if (q.correctAnswer2 !== '') {
        comps.push({ id: cid2, value: q.correctAnswer2 + "", type: "InlineMath", subtype: "not-accepted-exp" });
    }
    const correctanswer = { comps };

    // Cấu trúc chuỗi text html đáp án động
    let correctanswertexthtml = q.correctAnswer2 !== '' 
        ? "" + q.correctAnswer1 + "<br />" + q.correctAnswer2 
        : "" + q.correctAnswer1;

    // Cấu trúc quy tắc chấm điểm động (Component Grading Rules)
    const scoringGroups = [
        {
            componentGradingRules: [
                { componentId: cid1, componentType: "InlineMath", componentSubtype: "not-accepted-exp", autoScore: true, rubricRule: null }
            ],
            maxScore: 1
        }
    ];
    if (q.correctAnswer2 !== '') {
        scoringGroups.push({
            componentGradingRules: [
                { componentId: cid2, componentType: "InlineMath", componentSubtype: "not-accepted-exp", autoScore: true, rubricRule: null }
            ],
            maxScore: 1
        });
    }
    const componentgradingrules = { test: null, scoringGroups };

    // Đổ toàn bộ dữ liệu vào Object Mapping của table 'question'
    const questionData = buildQuestionData({
        questionxml: convertHtmlToXmlFormat(questionxml.trim()),
        correctanswer: correctanswer,
        questionnumber: q.qNumber,
        correctanswertexthtml: correctanswertexthtml,
        componentgradingrules: componentgradingrules,
        passageid: passageid,
        resourceid: resourceid
    });

    // Sinh câu lệnh SQL INSERT
    fileContent += buildCleanInsertSql('question', questionData) + "\n";
});

saveSqlFile(
    "insert_questions.sql", 
    fileContent, 
    "XUẤT FILE THÀNH CÔNG THEO MẪU TRẮC NGHIỆM ĐÃ CẤU TRÚC!"
);
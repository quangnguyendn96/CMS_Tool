const crypto = require('crypto');
const fs = require('fs');

// =========================================================================
// 2. HÀM TỐI ƯU HÓA SQL (Tự động lọc bỏ các field rỗng, null, hoặc undefined)
// =========================================================================
function buildCleanInsertSql(tableName, dataObject) {
    const fields = [];
    const values = [];

    for (const [key, val] of Object.entries(dataObject)) {
        if (val === null || val === undefined || val === '') {
            continue;
        }

        fields.push(key);

        if (typeof val === 'string') {
            if (val === 'NOW()' || val === 'CURRENT_TIMESTAMP') {
                values.push(val);
            } else {
                const escapedStr = val.replace(/'/g, "''");
                values.push(`'${escapedStr}'`);
            }
        } else if (typeof val === 'object') {
            const jsonStr = JSON.stringify(val).replace(/'/g, "''");
            values.push(`'${jsonStr}'`);
        } else if (typeof val === 'boolean') {
            values.push(val ? 'true' : 'false');
        } else {
            values.push(val);
        }
    }

    return `INSERT INTO ${tableName} (\n  ${fields.join(', ')}\n) VALUES (\n  ${values.join(', ')}\n);\n`;
}


/**
 * Hàm tạo cấu trúc câu hỏi đầy đủ cho DB
 * @param {Object} dynamicFields - Các trường dữ liệu thay đổi theo từng câu hỏi
 * @returns {Object} Object question hoàn chỉnh
 */
function buildQuestionData({
    questionxml,
    correctanswer,
    questionnumber,
    correctanswertexthtml,
    componentgradingrules,
    passageid,
    resourceid,
    productid,
    linktoquestion = null
}) {
    return {
        questionuid: crypto.randomUUID(),
        questionxml: questionxml,
        maxscore: 1,
        correctanswer: correctanswer,
        passageid: passageid,
        resourceid: resourceid,
        productid: productid,
        questionnumber: questionnumber,
        questiontypeid: 49,
        rendertype: '',
        labelschema: 'AL',
        standards: null,
        scramble: false,
        rubric: '',
        hidequestionlabel: false,
        epilog: null,
        hint: null,
        linktoquestion: linktoquestion,
        correctanswertexthtml: correctanswertexthtml,
        programtoc: null,
        title: null,
        action: null,
        problemsolution: '',
        rubricrules: null,
        word: '',
        rubricid: null,
        rubrictitle: null,
        hideoptionlabel: false,
        scrambleoption: false,
        writeonlines: null,
        originalitemid: null,
        webdok: null,
        correctasis: false,
        questionnumcssstyle: null,
        questionnumcssclass: null,
        createddate: 'NOW()',
        modifieddate: null,
        algorithym: null,
        renderrule: null,
        definitionword: '',
        connotation: null,
        reportingrule: null,
        hidelabelrule: '',
        questionxmltemp: '',
        converttomc4print: false,
        rendertype4print: 'D',
        correctanswer4print: null,
        wordmeaning: '',
        labelschemacustom: null,
        xmlcontent2017: null,
        scoringformula: null,
        screenid: null,
        screenelementid: '',
        componentgradingrules: componentgradingrules,
        autoscorete: true,
        questionxmlprint: null,
        correctanswerprint: null,
        correctanswertexthtmlprint: null,
        correctanswer4printtext: '',
        collaboration: '',
        wordmapcontent: '',
        wordmapuri: '',
        feedback: null,
        questiontext: null,
        ans1: null,
        ans2: null,
        ans3: null,
        ans4: null,
        ans5: null,
        disabled: '',
        wordid: null,
        adaptivefeedback: '',
        adaptivequestionxml: '',
        pathwayset1: '',
        pathwayset2: '',
        settype: null,
        adaptiveanswercount: null,
        questionxml_backup: null,
        correctanswer_bk: null,
        correctanswertexthtml_bk: null,
        sharetoprogramtocids: null
    };
}
function buildUpdateSql(tableName, dataObject, idField, idValue) {
    const setClauses = [];
    for (const [key, val] of Object.entries(dataObject)) {
        if (val === null || val === undefined || val === '') continue;

        let escapedVal;
        if (typeof val === 'string') {
            if (val === 'NOW()' || val === 'CURRENT_TIMESTAMP') {
                escapedVal = val;
            } else {
                const escapedStr = val.replace(/'/g, "''");
                escapedVal = `'${escapedStr}'`;
            }
        } else if (typeof val === 'object') {
            const jsonStr = JSON.stringify(val).replace(/'/g, "''");
            escapedVal = `'${jsonStr}'`;
        } else if (typeof val === 'boolean') {
            escapedVal = val ? 'true' : 'false';
        } else {
            escapedVal = val;
        }
        setClauses.push(`  ${key} = ${escapedVal}`);
    }

    return `UPDATE ${tableName}\nSET\n${setClauses.join(',\n')}\nWHERE ${idField} = '${idValue}';\n`;
}

function saveSqlFile(fileName, fileContent, successMessage = "XUẤT FILE THÀNH CÔNG!") {
    fs.writeFile(fileName, fileContent, "utf8", (err) => {
        if (err) {
            console.error("❌ Đã xảy ra lỗi khi ghi file SQL:", err);
        } else {
            console.log(`🎉 ${successMessage}`);
            console.log(`👉 File kết quả SQL nằm tại: ${fileName}`);
        }
    });
}

module.exports = {
    buildCleanInsertSql,
    buildQuestionData,
    buildUpdateSql,
    saveSqlFile
};
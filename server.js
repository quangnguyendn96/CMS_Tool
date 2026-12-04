const express = require("express");
const crypto = require('crypto');
const db = require('./db');
const fib = require("./scripts/autoManual/fib");
const dropDown = require("./scripts/autoManual/drop_down");
const fractionFib = require("./scripts/autoManual/fractionFib");

const multipleChoice = require("./scripts/autoManual/mutipleChoice");
const dragDrop = require("./scripts/autoManual/drag_drop");
const fibArray = require("./scripts/autoManual/fibArray");
const longAddSub = require("./scripts/autoManual/longAddSub");
const placeValue = require("./scripts/autoManual/placeValueAddition");
const { combineParts, buildCombinedData } = require("./scripts/autoManual/combinedGenerate");
const { buildUpdateSql } = require("./scripts/autoManual/questionTemplate");

const app = express();
app.use(require('cors')());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(__dirname));

const engines = {
    fib,
    multipleChoice,
    dragDrop,
    dropDown,
    fractionFib,
    fibArray,
    longAddSub,
    placeValue
};

app.post("/generate", (req, res) => {
    try {
        const { rows } = req.body;

        const groupedByQNumber = {};
        for (const row of rows) {
            const engine = engines[row.engine];
            if (!engine) continue;

            const questionList = Array.isArray(row.questionList)
                ? row.questionList
                : [row.questionList];

            for (const q of questionList) {
                const qNum = q.qNumber;
                if (qNum === undefined || qNum === null) continue;
                if (!groupedByQNumber[qNum]) {
                    groupedByQNumber[qNum] = [];
                }
                groupedByQNumber[qNum].push({ engineName: row.engine, data: q });
            }
        }

        let finalSql = "";
        for (const [qNum, items] of Object.entries(groupedByQNumber)) {
            if (items.length === 1) {
                const { engineName, data } = items[0];
                finalSql += engines[engineName].generate([data]);
                finalSql += "\n";
            } else {
                const parts = [];
                for (const { engineName, data } of items) {
                    const eng = engines[engineName];
                    if (typeof eng.generateParts === "function") {
                        const prefix = `_${engineName}`;
                        parts.push(eng.generateParts(data, prefix));
                    }
                }
                if (parts.length > 0) {
                    finalSql += combineParts(parts, Number(qNum));
                }
            }
        }

        res.json({
            success: true,
            output: finalSql
        });

    } catch (err) {
        res.json({
            success: false,
            output: err.stack
        });

    }

});

app.post("/generate-update", (req, res) => {
    try {
        const { rows } = req.body;

        const grouped = new Map();
        for (const row of rows) {
            const engine = engines[row.engine];
            const questionList = Array.isArray(row.questionList)
                ? row.questionList
                : [row.questionList];

            for (const q of questionList) {
                const qid = q.questionId;
                if (!qid) {
                    return res.json({ success: false, output: "questionid not found" });
                }
                const key = `${qid}__${q.qNumber}`;
                if (!grouped.has(key)) grouped.set(key, []);
                grouped.get(key).push({ engineName: row.engine, engine, data: q });
            }
        }

        let finalSql = "";
        for (const items of grouped.values()) {
            const first = items[0];
            const qid = first.data.questionId;
            const linkToQuestion = first.data.linkToQuestion || null;

            let data;
            if (items.length === 1) {
                if (!first.engine || typeof first.engine.getUpdateData !== "function") continue;
                data = first.engine.getUpdateData(first.data);
                data.linktoquestion = linkToQuestion;
            } else {
                const parts = [];
                for (const { engineName, engine, data: q } of items) {
                    if (engine && typeof engine.generateParts === "function") {
                        const prefix = `_${engineName}`;
                        parts.push(engine.generateParts(q, prefix));
                    }
                }
                if (parts.length === 0) continue;
                data = buildCombinedData(parts);
                data.linktoquestion = linkToQuestion;
            }

            finalSql += buildUpdateSql("question", {
                questionxml: data.questionxml,
                correctanswer: data.correctanswer,
                correctanswertexthtml: data.correctanswertexthtml,
                componentgradingrules: data.componentgradingrules,
                linktoquestion: data.linktoquestion,
            }, "questionid", qid) + "\n";
        }

        res.json({ success: true, output: finalSql });

    } catch (err) {
        res.json({ success: false, output: err.stack });
    }
});

app.get('/get-question', async (req, res) => {
    const { questionid, questionuid } = req.query;

    if (!questionid && !questionuid) {
        return res.status(400).json({ error: "Thiếu questionid hoặc questionuid" });
    }

    try {
        let queryText, params;
        if (questionuid) {
            queryText = `
                SELECT questionid, questionxml, correctanswer, correctanswertexthtml, webdok, standards, componentgradingrules
                FROM question
                WHERE questionuid = $1;
            `;
            params = [questionuid];
        } else {
            queryText = `
                SELECT questionid, questionxml, correctanswer, correctanswertexthtml, webdok, standards, componentgradingrules
                FROM question
                WHERE questionid = $1;
            `;
            params = [Number(questionid)];
        }

        const dbResult = await db.query(queryText, params);

        if (dbResult.rows.length === 0) {
            return res.status(404).json({ error: "Không tìm thấy question" });
        }

        res.status(200).json(dbResult.rows[0]);
    } catch (err) {
        console.error("Lỗi khi lấy question:", err.message);
        res.status(500).json({ error: err.message });
    }
});

app.post('/update-question', async (req, res) => {
    const { questionid, questionxml, correctanswer, correctanswertexthtml, webdok, standards, componentgradingrules } = req.body;

    if (!questionid) {
        return res.status(400).json({ success: false, error: "Thiếu questionid" });
    }

    try {
        const queryText = `
            UPDATE question
            SET questionxml = $1,
                correctanswer = $2,
                correctanswertexthtml = $3,
                webdok = $4,
                standards = $5,
                componentgradingrules = $6
            WHERE questionid = $7;
        `;
        const values = [questionxml, correctanswer, correctanswertexthtml, webdok, standards, componentgradingrules, Number(questionid)];
        const result = await db.query(queryText, values);

        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, error: "Không tìm thấy question" });
        }

        res.status(200).json({ success: true, message: "Cập nhật thành công!" });
    } catch (err) {
        console.error("Lỗi khi cập nhật question:", err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/create-passage', async (req, res) => {
    const { resourceid, content, productId } = req.body;

    const passageuid = crypto.randomUUID(); 

    // 2. Nếu frontend không gửi tên, ta tự động đặt tên theo định dạng giống mẫu của bạn
    const passageName = `Passage ${passageuid}`;
    let finalContent =  `<div class="direction_section">${content}</div>`;
    // Tạo chuỗi 13 chữ số ngẫu nhiên đầu 9500 để nạp vào DB
const generatedPassageNumber = "9500" + Math.floor(Math.random() * 1000000009);
    try {

        const queryText = `
            INSERT INTO passage (
                passageuid, 
                passagecontent, 
                name, 
                resourceid, 
                productid,
                scramble,
                passagenumber
            ) 
            VALUES ($1, $2, $3, $4, $5, $6, $7) 
            RETURNING passageid;
        `;
        
        // Gán mảng giá trị tương ứng ($1, $2, $3, $4, $5)
        const values = [
            passageuid, 
            finalContent,            
            passageName,        
            resourceid ? Number(resourceid) : null, // map vào cột resourceid
            productId,
            false,
            generatedPassageNumber,
        ];
        
        const dbResult = await db.query(queryText, values);
        
        // Lấy ra id vừa sinh từ cột passageid
        const newPassageId = dbResult.rows[0].passageid;

        res.status(200).json({
            success: true,
            message: "Lưu Passage thành công!",
            data: { id: newPassageId }
        });

    } catch (err) {
        console.error("Lỗi khi thêm dữ liệu vào bảng passage:", err.message);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

app.get('/get-passages', async (req, res) => {
    // Lấy resourceid từ client gửi lên qua URL (Ví dụ: /get-passages?resourceid=493914)
    const { resourceid } = req.query;

    if (!resourceid) {
        return res.status(400).json({ error: "Thiếu tham số resourceid" });
    }

    try {
        // Câu lệnh SQL lấy ra ID và Tên của các passage thuộc resourceid đó
        const queryText = `
            SELECT passageid, passagecontent 
            FROM passage 
            WHERE resourceid = $1 
            ORDER BY passageid;
        `;
        
        const dbResult = await db.query(queryText, [Number(resourceid)]);
        
        // Trả về mảng danh sách cho frontend dưới dạng JSON
        res.status(200).json(dbResult.rows);

    } catch (err) {
        console.error("Lỗi khi lấy danh sách bài đọc:", err.message);
        res.status(500).json({
            error: "Lỗi kết nối cơ sở dữ liệu: " + err.message
        });
    }
});

app.post("/execute-sql", async (req, res) => {
    const { sql, db: dbName } = req.body || {};

    if (!sql) {
        return res.status(400).json({ success: false, error: "Không tìm thấy câu lệnh SQL" });
    }

    const allowedDbs = ['', 'default', 'cqa2'];
    const targetDb = String(dbName || '').toLowerCase();
    if (!allowedDbs.includes(targetDb)) {
        return res.status(400).json({ success: false, error: "DB không hợp lệ" });
    }

    try {
        const result = await db.queryByDb(targetDb, sql); 
        
        let payload;
        if (result.rows && result.rows.length > 0) {
            payload = { success: true, rows: result.rows, rowCount: result.rowCount };
        } else {
            payload = { success: true, affectedRows: result.rowCount };
        }
        const body = JSON.stringify(payload);
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.send(body);
    } catch (err) {
        console.error("Lỗi chạy SQL:", err);
        let message = err.message;
        try {
            JSON.stringify({ success: false, error: message });
        } catch (serErr) {
            message = "Dữ liệu trả về không thể serialize JSON: " + (serErr.message || serErr);
        }
        res.status(500).json({ success: false, error: message });
    }
});

const UPDATABLE_QUESTION_COLUMNS = [
    'questionxml',
    'correctanswer',
    'correctanswertexthtml',
    'linktoquestion',
    'webdok',
    'standards',
    'componentgradingrules'
];

app.post('/bulk-update-questions', async (req, res) => {
    const { rows } = req.body || {};

    if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ success: false, error: 'Danh sách rows rỗng' });
    }

    let client;
    try {
        client = await db.getClient();
        await client.query('BEGIN');

        let updated = 0;

        for (const row of rows) {
            const qid = row && row.questionid != null ? String(row.questionid).trim() : '';
            if (!qid) {
                throw new Error('Có record thiếu questionid');
            }

            const sets = [];
            const values = [];

            for (const column of UPDATABLE_QUESTION_COLUMNS) {
                const providedKey = Object.keys(row).find(key => key.toLowerCase() === column);
                if (!providedKey) continue;

                values.push(row[providedKey]);
                sets.push(`${column} = $${values.length}`);
            }

            if (sets.length === 0) continue;

            values.push(qid);
            const result = await client.query(
                `UPDATE question SET ${sets.join(', ')} WHERE questionid = $${values.length}`,
                values
            );
            updated += result.rowCount;
        }

        await client.query('COMMIT');
        res.json({ success: true, updated });
    } catch (err) {
        if (client) {
            try { await client.query('ROLLBACK'); } catch (rollbackErr) { }
        }
        console.error('Lỗi bulk update question:', err.message);
        res.status(500).json({ success: false, error: err.message });
    } finally {
        if (client) client.release();
    }
});

app.listen(3000, () => {
    console.log("http://localhost:3000");
});

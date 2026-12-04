const rowsContainer = document.getElementById("rows");

function parseQuestionInput(rawText) {
    let formattedText = (rawText || "").trim();
    if (!formattedText) throw new Error("empty");
    if (!formattedText.startsWith("[") && formattedText.includes("}")) {
        formattedText = "[" + formattedText + "]";
    }
    try {
        return JSON.parse(formattedText);
    } catch (e1) {
        try {
            return eval("(" + formattedText + ")");
        } catch (e2) {
            // Hỗ trợ chuỗi template/backtick `...` (multiline, chứa dấu nháy kép) bằng cách chuyển sang chuỗi JSON
            const converted = formattedText.replace(/`([\s\S]*?)`/g, (_, inner) => JSON.stringify(inner));
            return JSON.parse(converted);
        }
    }
}

// --- CHỨC NĂNG CHUYỂN TAB (ĐÃ SỬA: Thêm tham số e để tránh lỗi trên Firefox) ---
function switchTab(tabId, e) {
    document.querySelectorAll(".tab-content").forEach((tab) => tab.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach((btn) => btn.classList.remove("active"));

    document.getElementById(tabId).classList.add("active");
    if (e && e.currentTarget) {
        e.currentTarget.classList.add("active");
    } else if (window.event && window.event.srcElement) {
        window.event.srcElement.classList.add("active");
    }
}


// --- QUẢN LÝ DÒNG CÂU HỎI ---
function addRow() {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `
        <textarea
            class="questionList"
            placeholder="Paste questionsList JSON hoặc chọn Template bên cạnh"
        ></textarea>
        <div class="right-panel" style="display: flex; flex-direction: column; gap: 5px;">
            <select class="engine" style="width: 175px; height: 30px;">
                <option value="">-- Chọn Engine --</option>
                <option value="multipleChoice">Multiple Choice</option>
                <option value="fib">FIB</option>
                <option value="dragDrop">Drag Drop</option>
                <option value="dropDown">Drop Down</option>
                <option value="fractionFib">Fraction</option>
                <option value="fibArray">Fib Array</option>
                <option value="longAddSub">Long Addition / Subtraction</option>
                <option value="placeValue">Place Value (Addition / Subtract)</option>
            </select>
            <input type="text" class="linkToQuestion" placeholder="Link To Question" style="width: 175px; height: 30px; padding: 4px 8px; font-size: 13px; border: 1px solid #d9d9d9; border-radius: 6px;">
            <select class="templateSelect" style="width: 175px; height: 30px; display: none;">
                <option value="">-- Chọn Template --</option>
            </select>
            <button class="deleteBtn" style="height: 30px; margin-left: 0; width: 175px;">
                Delete
            </button>
            <div style="display: flex; gap: 20px; align-items: flex-start; margin-top: 15px;"></div>
        </div>
        <div id="imagePreviewContainer" style="margin-top: 15px; text-align: center; display: none;">
            <h4 style="margin-top: 0; color: #555;">Template:</h4>
            <img id="templateImage" src="" alt="Template Image" style="max-width: 100%; height: auto; border: 1px solid #ccc; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        </div>
    `;

    const engineSelect = row.querySelector(".engine");
    const templateSelect = row.querySelector(".templateSelect");
    const questionTextArea = row.querySelector(".questionList");

    // Sự kiện Thay đổi Engine
    engineSelect.addEventListener("change", () => {
        const selectedEngine = engineSelect.value;
        templateSelect.innerHTML = '<option value="">-- Chọn Template --</option>';

        if (selectedEngine && TEMPLATES[selectedEngine]) {
            templateSelect.style.display = "block";
            TEMPLATES[selectedEngine].forEach((tpl, index) => {
                const option = document.createElement("option");
                option.value = index; 
                option.textContent = tpl.name;
                templateSelect.appendChild(option);
            });
        } else {
            templateSelect.style.display = "none";
        }
    });

    // Sự kiện Chọn Template
    templateSelect.addEventListener("change", () => {
        const selectedEngine = engineSelect.value;
        const selectedTemplateIndex = templateSelect.value;

        const imgContainer = row.querySelector("#imagePreviewContainer");
        const imgElement = row.querySelector("#templateImage");

        if (selectedTemplateIndex === "") {
            if (imgContainer) imgContainer.style.display = "none";
            return;
        }

        if (TEMPLATES[selectedEngine] && TEMPLATES[selectedEngine][selectedTemplateIndex]) {
            const template = TEMPLATES[selectedEngine][selectedTemplateIndex];
            questionTextArea.value = ""; 

            if (template.data) {
                let jsonString = JSON.stringify(template.data, null, 2);
                // Hiển thị backtick cho các trường nội dung để dễ nhập HTML nhiều dòng
                jsonString = jsonString.replace(/"(content|contentHtml)":\s*"([\s\S]*?)"/g, '"$1": `$2`');
                jsonString = jsonString.replace(/"(dragZone)":\s*\{[\s\S]*?\n\s*\}/g, (block) =>
                    block.replace(/:\s*"([\s\S]*?)"/g, ': `$1`')
                );
                jsonString = jsonString.replace(/"(dropZone)":\s*\{[\s\S]*?\n\s*\}/g, (block) =>
                    block.replace(/:\s*"([\s\S]*?)"/g, ': `$1`')
                );
                questionTextArea.value = jsonString;
            }       

            if (template.image && imgElement) {
                imgElement.src = template.image;      
                imgContainer.style.display = "block";  
            } else if (imgContainer) {
                imgContainer.style.display = "none";   
            }
        }
    });

    row.querySelector(".deleteBtn").addEventListener("click", () => {
        row.remove();
    });

    rowsContainer.appendChild(row);
}

// Gán sự kiện cho nút Add Row chính thức
document.getElementById("addRowBtn").addEventListener("click", addRow);

// --- NÚT GENERATE (ĐÃ SỬA ĐỒNG BỘ LOGIC MẢNG ĐỂ KHÔNG BỊ PHÁT SINH LỖI ENGINE) ---
document.getElementById("generateBtn").addEventListener("click", async () => {
    const rows = document.querySelectorAll(".row");
    const resourceId = document.getElementById("resourceId").value.trim();
    const passageId = document.getElementById("passageId").value.trim();
    const productId = document.getElementById("productId").value.trim();
    
    const productSelect = document.getElementById("productId");
    const selectedOption = productSelect ? productSelect.options[productSelect.selectedIndex] : null;
    const currentProductCode = selectedOption ? selectedOption.dataset.productcode : null;

    const rowsData = []; 

    rows.forEach((row) => {
        const rawText = row.querySelector(".questionList").value.trim();
        const engineValue = row.querySelector(".engine").value;
        
        const linkInput = row.querySelector(".linkToQuestion");
        const linkToQuestion = linkInput ? linkInput.value : "";

        if (!rawText) return;

        let parsedData;
        try {
            parsedData = parseQuestionInput(rawText);
        } catch (e) {
            alert("Cú pháp dữ liệu câu hỏi trong ô nhập liệu bị sai, không thể xử lý!\n" + e.message);
            return;
        }

        // Giữ nguyên đoạn kiểm tra mảng phía dưới của bạn
        if (!Array.isArray(parsedData)) {
            parsedData = [parsedData];
        }
        parsedData.forEach((q) => {
            q.resourceid = resourceId ? Number(resourceId) || resourceId : null;
            q.passageid = passageId ? Number(passageId) || passageId : null;
            q.productcode = currentProductCode;
            q.productid = productId ? Number(productId) || productId : null;
            q.linkToQuestion = linkToQuestion ? (Number(linkToQuestion) || linkToQuestion) : null;
            if (q.content) {
                q.content = formatContentToLatex(q.content);
            }
            if (q.a) q.a = formatContentToLatex(q.a);
            if (q.b) q.b = formatContentToLatex(q.b);
            if (q.c) q.c = formatContentToLatex(q.c);
            if (q.d) q.d = formatContentToLatex(q.d);
        });

        // SỬA ĐỔI QUAN TRỌNG: Đẩy dữ liệu phẳng của mảng câu hỏi vào hàng hiện tại để server map chính xác
        rowsData.push({
            engine: engineValue,
            questionList: parsedData, 
        });
    });

    const finalPayload = {
        rows: rowsData, 
    };

    try {
        const response = await fetch("/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(finalPayload),
        });

        const result = await response.json();
        document.getElementById("output").value = result.output;
    } catch (err) {
        alert("Lỗi khi kết nối đến Server tạo mã SQL: " + err.message);
    }
});

// --- NÚT GENERATE TO UPDATE ---
document.getElementById("generateUpdateBtn").addEventListener("click", async () => {
    const rows = document.querySelectorAll(".row");
    const resourceId = document.getElementById("resourceId").value.trim();
    const passageId = document.getElementById("passageId").value.trim();
    const productId = document.getElementById("productId").value.trim();

    const productSelect = document.getElementById("productId");
    const selectedOption = productSelect ? productSelect.options[productSelect.selectedIndex] : null;
    const currentProductCode = selectedOption ? selectedOption.dataset.productcode : null;

    const rowsData = [];

    rows.forEach((row) => {
        const rawText = row.querySelector(".questionList").value.trim();
        const engineValue = row.querySelector(".engine").value;

        const linkInput = row.querySelector(".linkToQuestion");
        const linkToQuestion = linkInput ? linkInput.value : "";

        if (!rawText) return;

        let parsedData;
        try {
            parsedData = parseQuestionInput(rawText);
        } catch (e) {
            alert("Cú pháp dữ liệu câu hỏi trong ô nhập liệu bị sai, không thể xử lý!\n" + e.message);
            return;
        }

        if (!Array.isArray(parsedData)) {
            parsedData = [parsedData];
        }
        parsedData.forEach((q) => {
            q.resourceid = resourceId ? Number(resourceId) || resourceId : null;
            q.passageid = passageId ? Number(passageId) || passageId : null;
            q.productcode = currentProductCode;
            q.productid = productId ? Number(productId) || productId : null;
            q.linkToQuestion = linkToQuestion ? (Number(linkToQuestion) || linkToQuestion) : null;
            if (q.content) {
                q.content = formatContentToLatex(q.content);
            }
            if (q.a) q.a = formatContentToLatex(q.a);
            if (q.b) q.b = formatContentToLatex(q.b);
            if (q.c) q.c = formatContentToLatex(q.c);
            if (q.d) q.d = formatContentToLatex(q.d);
        });

        rowsData.push({
            engine: engineValue,
            questionList: parsedData,
        });
    });

    const finalPayload = { rows: rowsData };

    try {
        const response = await fetch("/generate-update", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(finalPayload),
        });

        const result = await response.json();
        document.getElementById("output").value = result.output;
    } catch (err) {
        alert("Lỗi khi kết nối đến Server tạo SQL Update: " + err.message);
    }
});

// --- XỬ LÝ PASSAGE VÀ CÁC LOGIC KHÁC GIỮ NGUYÊN ---
document.getElementById("savePassageBtn").addEventListener("click", async () => {
    const resourceId = document.getElementById("pResourceId").value.trim();
    const content = document.getElementById("pContent").value.trim();
    const productId = document.getElementById("pProductId").value.trim(); 

    if (!content || !resourceId) {
        alert("Vui lòng điền đầy đủ Resource ID và nội dung văn bản!");
        return;
    }

    const passagePayload = {
        resourceid: resourceId ? Number(resourceId) : null,
        content: content,
        productid: productId,
    };

    try {
        const response = await fetch("/create-passage", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(passagePayload),
        });
        const result = await response.json();
        if (response.ok && result.success) {
            alert(`Tạo Passage thành công! ID mới: ${result.data.id}`);
            document.getElementById("passageId").value = result.data.id;
            document.getElementById("resourceId").value = resourceId;
            document.getElementById("pContent").value = "";
            const firstTab = document.querySelector(".tab-btn");
            if (firstTab) firstTab.click();
        } else {
            alert("Lỗi từ server: " + result.error);
        }
    } catch (err) {
        alert("Lỗi từ server:: " + err.message);
    }
});

document.getElementById("getListPassageBtn").addEventListener("click", async () => {
    const resourceId = document.getElementById("resourceId").value.trim();
    const container = document.getElementById("passageListContainer");

    if (!resourceId) {
        alert("Vui lòng điền Resource ID trước khi lấy danh sách!");
        return;
    }

    container.innerHTML = "<em>Đang tải danh sách bài đọc...</em>";

    try {
        const response = await fetch(`/get-passages?resourceid=${resourceId}`);
        const passages = await response.json();

        if (!response.ok) throw new Error(passages.error || "Lỗi không xác định");
        if (passages.length === 0) {
            container.innerHTML = "<p style='color: orange;'>Không tìm thấy Passage nào.</p>";
            return;
        }

        let tableHtml = `
            <table class="passage-table">
                <thead>
                    <tr><th style="width:220px">Passage ID</th><th style="width:600px">Name</th><th>Action</th></tr>
                </thead>
                <tbody>
        `;

        passages.forEach((p) => {
            tableHtml += `
                <tr>
                    <td><strong>${p.passageid}</strong></td>
                    <td>${p.passagecontent || "Không có tên"}</td>
                    <td><button class="select-passage-btn" data-id="${p.passageid}">Chọn</button></td>
                </tr>
            `;
        });

        tableHtml += `</tbody></table>`;
        container.innerHTML = tableHtml;

        container.querySelectorAll(".select-passage-btn").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                document.getElementById("passageId").value = e.target.getAttribute("data-id");
            });
        });
    } catch (err) {
        container.innerHTML = `<p style='color: red;'>Lỗi: ${err.message}</p>`;
    }
});

document.getElementById("executeBtn").addEventListener("click", async () => {
    const sqlContent = document.getElementById("output").value.trim();

    if (!sqlContent) {
        alert("Không có câu lệnh SQL nào để thực thi!");
        return;
    }

    if (!confirm("Bạn có chắc chắn muốn thực thi toàn bộ các câu lệnh SQL này vào Database không?")) {
        return;
    }

    try {
        const response = await fetch("/execute-sql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sql: sqlContent }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
            alert(`Thực thi SQL thành công! Số câu lệnh đã chạy: ${result.affectedRows || 1}`);
        } else {
            alert("Lỗi thực thi SQL từ Server: " + result.error);
        }
    } catch (err) {
        alert("Lỗi kết nối mạng hoặc sập server: " + err.message);
    }
});

function formatContentToLatex(text) {
    if (!text || typeof text !== "string") return text;
    
    let processedText = text.replace(/(\d+)\|(\d+)\|(\d+)/g, (match, phanNguyen, tuSo, mauSo) => {
        return `<span class="math-tex">${phanNguyen}\\(\\frac{${tuSo}}{${mauSo}}\\)</span>`;
    });

    processedText = processedText.replace(/(?<![a-zA-Z])(\d+)\|(\d+)(?![a-zA-Z])/g, (match, tuSo, mauSo) => {
        return `<span class="math-tex">\\(\\frac{${tuSo}}{${mauSo}}\\)</span>`;
    });

    processedText = processedText.replace(/(?<![a-zA-Z])(\d+)\/(\d+)(?![a-zA-Z])/g, (match, tuSo, mauSo) => {
        return `<span class="math-tex">\\(\\frac{${tuSo}}{${mauSo}}\\)</span>`;
    });

    return processedText;
}

function copyTemplateText(textarea) {
    if (!textarea.value) return;
    
    // Chọn và copy text
    textarea.select();
    document.execCommand('copy');
    
    // Hiển thị toast thông báo
    const toast = document.getElementById("toast");
    toast.classList.add("show");
    
    // Tự động ẩn đi sau 2 giây (2000ms)
    setTimeout(function() {
        toast.classList.remove("show");
    }, 2000);
}

function updateTemplatePreview() {
    const select = document.getElementById('htmlTemplateId');
    const container = document.getElementById('templatePreviewContainer');
    const imageArea = document.getElementById('templateImageArea');
    const codeArea = document.getElementById('templateCodeArea');
    const previewImg = document.getElementById('templateImagePreview');

    const selectedValue = select.value;

    if (selectedValue && templates[selectedValue]) {
        container.style.display = "block";
        // Hiển thị ảnh minh họa mẫu
        imageArea.innerHTML = `<img src="${templates[selectedValue].img}" alt="${selectedValue}" style="max-height: 80px; object-fit: contain;"/>`;
        // Đổ mã HTML vào textarea
        codeArea.value = templates[selectedValue].code;
        // Cập nhật Preview Image khi chọn template
        if (previewImg) { previewImg.src = templates[selectedValue].img; previewImg.style.display = 'block'; }
    } else {
        container.style.display = "none";
        imageArea.innerHTML = "";
        codeArea.value = "";
        if (previewImg) { previewImg.style.display = 'none'; previewImg.src = ''; }
    }
}
// --- TEMPLATE QUICK COPY ---
(function initQuickCopy() {
    const select = document.getElementById('quickCopySelect');
    const contentArea = document.getElementById('quickCopyContent');
    const correctanswer = document.getElementById('correctanswer');
    const copyBtn = document.getElementById('copyQuickBtn');
    const imagePreview = document.getElementById('templateImagePreview');

    TEMPLATE_LIST.forEach(tpl => {
        const opt = document.createElement('option');
        opt.value = tpl.id;
        opt.textContent = tpl.name;
        select.appendChild(opt);
    });

    select.addEventListener('change', () => {
        const tpl = TEMPLATE_LIST.find(t => t.id === Number(select.value));
        contentArea.value = tpl ? tpl.content : '';
        correctanswer.value = tpl ? tpl.correctAnswer : '';
        if (imagePreview) {
            if (tpl && tpl.img) {
                imagePreview.src = tpl.img;
                imagePreview.style.display = 'block';
            } else {
                imagePreview.style.display = 'none';
                imagePreview.src = '';
            }
        }
    });

    copyBtn.addEventListener('click', () => {
        if (!contentArea.value) return;
        contentArea.select();
        document.execCommand('copy');
        showToastMsg('Copied!');
    });

    const imageInput = document.getElementById('templateImageInput');

    if (imageInput) {
        imageInput.addEventListener('change', function () {
            const file = imageInput.files && imageInput.files[0];
            if (!file) { if (imagePreview) { imagePreview.style.display = 'none'; imagePreview.src = ''; } return; }
            const reader = new FileReader();
            reader.onload = function (ev) { if (imagePreview) { imagePreview.src = ev.target.result; imagePreview.style.display = 'block'; } };
            reader.readAsDataURL(file);
        });
    }
})();

function showToastMsg(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

function cleanExcelValue(val) {
    if (val === undefined || val === null) return "";
    let str = String(val);
    // Xóa bỏ xuống dòng (CHAR(10) và CHAR(13))
    str = str.replace(/[\r\n]+/g, "");
    // Escape dấu nháy đơn ' thành '' để tránh lỗi cú pháp SQL
    str = str.replace(/'/g, "''");
    return str.trim();
}

document.getElementById('processExcelBtn').addEventListener('click', function() {
    const fileInput = document.getElementById('excelFile');
    const outputTextArea = document.getElementById('excelSqlOutput');
    const copyBtn = document.getElementById('copyExcelSqlBtn');
    const executeBtn = document.getElementById('excelExecuteBtn');
    
    if (!fileInput.files || fileInput.files.length === 0) {
        alert("Vui lòng chọn một file Excel trước!");
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
        
        let sqlStatements = [];

        for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (!row || row.length === 0) continue;

            const questionId = cleanExcelValue(row[19]); // Cột T
            if (!questionId) continue;
            const qNumberVal = cleanExcelValue(row[20]); 
            
            let rawHtmlContent = cleanExcelValue(row[6]);
            if (qNumberVal && rawHtmlContent) {
                const targetQname = ` qname="a${qNumberVal}" `;
                const qnameRegex = /\s*qname\s*=\s*\\*"\s*[^"\\]*\\*"\s*/gi;
                rawHtmlContent = rawHtmlContent.replace(qnameRegex, targetQname);
            }

            let questionXml = "";
            if (rawHtmlContent && typeof convertHtmlToXmlFormat === "function") {
                questionXml = convertHtmlToXmlFormat(rawHtmlContent);
            } else {
                questionXml = rawHtmlContent; // Fallback nếu không tìm thấy hàm convert
            }

            const correctAnswer = cleanExcelValue(row[7]);       // Cột H
            const componentGradingRules = cleanExcelValue(row[8]); // Cột I
            const standards = cleanExcelValue(row[9]); // Cột J
            const webDok = cleanExcelValue(row[10]);             // Cột K
            const maxscore = cleanExcelValue(row[11]);               // Cột L
            const correctAnswerTextHtml = cleanExcelValue(row[13]);               // Cột N

            // Bổ sung thêm trường questionxml vào câu lệnh UPDATE
            const sql = `update question set questionxml = '${questionXml}', correctanswer = '${correctAnswer}', correctanswertexthtml = '${correctAnswerTextHtml}', componentgradingrules = '${componentGradingRules}', webdok= '${webDok}', standards = '${standards}', maxscore = '${maxscore}' where questionid = '${questionId}';`;
            sqlStatements.push(sql);
        }

        if (sqlStatements.length === 0) {
            outputTextArea.value = "-- Không tìm thấy dữ liệu hợp lệ để tạo SQL Update.";
            copyBtn.style.display = "none";
            executeBtn.style.display = "none";
        } else {
            outputTextArea.value = sqlStatements.join("\n");
            copyBtn.style.display = "inline-block";
            executeBtn.style.display = "inline-block";
            
            const toast = document.getElementById("toast");
            if (toast) {
                toast.innerText = `Đã xử lý xong ${sqlStatements.length} dòng!`;
                toast.classList.add("show");
                setTimeout(() => toast.classList.remove("show"), 2000);
            }
        }
    };

    reader.readAsArrayBuffer(file);
});

document.getElementById('copyExcelSqlBtn').addEventListener('click', function() {
    const outputTextArea = document.getElementById('excelSqlOutput');
    if (!outputTextArea.value || outputTextArea.value.startsWith("--")) return;

    outputTextArea.select();
    document.execCommand('copy');

    const toast = document.getElementById("toast");
    if (toast) {
        toast.innerText = "Copied All Update SQL!";
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2000);
    }
});

document.getElementById('excelExecuteBtn').addEventListener('click', async function() {
    const outputTextArea = document.getElementById('excelSqlOutput');
    const sqlContent = outputTextArea.value.trim();

    if (!sqlContent || sqlContent.startsWith("--")) {
        alert("Không có câu lệnh SQL nào để thực thi!");
        return;
    }

    if (confirm("Bạn có chắc chắn muốn thực thi toàn bộ các câu lệnh UPDATE này vào Database?")) {
        const response = await fetch("/execute-sql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sql: sqlContent }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
            alert(`Thực thi SQL thành công! Số câu lệnh đã chạy: ${result.affectedRows || 1}`);
        } else {
            alert("Lỗi thực thi SQL từ Server: " + result.error);
        }
    }
});

function convertHtmlToXmlFormat(inputHtml) {
    if (!inputHtml) return '';

    // 1. Chuyển đổi nội dung HTML gốc (đổi <, > và thêm &#xd;)
    const encodedContent = inputHtml
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\r?\n/g, '&#xd;\n');

    // 2. Định nghĩa phần XML đầu và cuối (giữ nguyên cấu trúc XML của bạn)
    const xmlHeader = `<?xml version="1.0" encoding="UTF-8"?>\n<root circle="" underline="" inPassage="false" x="" y="" pDirection="" puzzleNumber="" puncMark="" acceptOne=""><question>`;
    const xmlFooter = `</question><direction></direction><direction4Print></direction4Print><epilog></epilog><showOptionLabel>true</showOptionLabel><scrambleOption>true</scrambleOption></root>`;

    return xmlHeader + encodedContent + xmlFooter;
}

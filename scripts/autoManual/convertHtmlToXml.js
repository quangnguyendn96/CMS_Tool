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

    // 3. Ghép tất cả lại với nhau
    return xmlHeader + encodedContent + xmlFooter;
}

module.exports = convertHtmlToXmlFormat;

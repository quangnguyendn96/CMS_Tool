// index.js
const db = require('./db');

async function checkData() {
  try {
    // Thực hiện truy vấn tới bảng Passage
    const res = await db.query('SELECT * FROM passage WHERE resourceid = $1', [493914]);
    
    // Kiểm tra xem có dòng dữ liệu nào trả về không
    if (res.rows && res.rows.length > 0) {
      console.log(`Tìm thấy ${res.rows.length} kết quả:`);
      console.log(res.rows); // In ra toàn bộ danh sách các dòng tìm được
      
      // Nếu muốn in chi tiết dòng đầu tiên:
      // console.log("Dòng đầu tiên:", res.rows[0]);
    } else {
      console.log('Kết nối DB thành công nhưng KHÔNG tìm thấy dữ liệu nào khớp với resourceid = 493914.');
    }
  } catch (err) {
    console.error('Lỗi thực hiện truy vấn:', err.message);
  }
}

checkData();
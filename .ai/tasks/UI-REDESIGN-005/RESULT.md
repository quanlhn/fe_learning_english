# UI-REDESIGN-005 (frontend) — 2026-12-24

Yêu cầu, kế hoạch, thay đổi khi code: `UI-REDESIGN-BRIEF.md`, `UI-REDESIGN-PLAN.md` ở thư mục cha. Chưa commit. Đã sửa theo một vòng đánh giá của agent khác.

- Nền chấm nhỏ cho mọi trang, hình vẽ nhạt ở hai lề từ 1440px (`assets/images/page-pattern.svg` là bản dễ đọc của hình trong CSS).
- Học: tìm kiếm và Bộ lọc cùng hàng với tab; Từ vựng đi theo nhóm, chủ đề, bài (`group` trên URL); thẻ thay cho hàng dài và thanh tiến độ rỗng.
- Bài học: một thẻ, nút `<` cạnh tiêu đề, nút Bắt đầu cuối hàng thông tin; kiến thức và thẻ từ ở giữa.
- Làm bài và ôn tập: một thẻ hai cột, tiến độ bên trái, câu hỏi bên phải. Đoạn đọc dài hơn 240 ký tự cuộn riêng.
- Trình nghe: thời gian trên thanh, bảng tốc độ nhỏ, tua 5 giây hai bên nút phát, phím ← →.
- Tiến độ là các ô đánh số có dấu đúng, sai. Từ 1000px, kiến thức mở sẵn ở Ngữ pháp và Nghe.
- Thẻ nhóm từ vựng có biểu tượng theo `groupKey`; nhóm lạ dùng hình chung.
- `PageController.loadTask`: chỉ lần tải mới nhất được đổi `loading`, `error`, `missing`; `dropLoad()` bỏ lần đang chạy.
- Menu hiện khi làm bài. Rời bài chỉ hỏi khi có bản thu chưa lưu.

Kiểm tra: `tsc` đạt, 171 test đạt, build production đạt (cảnh báo dung lượng ban đầu 882 kB so với mức 500 kB). Đã xem ở 1440, 1024, 768, 390, 360 và 320px với API giả dùng nội dung thật trong `be_learning_english/data`; chưa chạy với backend thật.

# SPEAKING-006 (frontend) — 2026-12-25

Chưa commit. Chưa có agent khác xem lại code.

- Khu Nghe nói: thư viện shadowing, tạo bài nghe, luyện từng câu, nghe chép. Menu có 6 mục.
- Bài shadowing trong Học dùng cùng màn luyện (LE-01): một nút thu, nghe nối tiếp mẫu và giọng mình, sóng âm, phím tắt, không bắt nghe hết hay lưu.
- Nút nghe cho từ và ví dụ ở bài học, thẻ từ, Tra cứu (LE-02); ẩn khi máy không có giọng tiếng Anh.
- Kiểm tra từ bằng nhận dạng của trình duyệt, có hỏi đồng ý, không có điểm.
- Sửa lỗi: bấm Dừng thu mà màn hình vẫn ghi "Đang thu".

Khác đề xuất LE-01: thu xong không tự lưu lên máy chủ, vì đĩa có trần và bản thu là dữ liệu riêng tư. Rời trang khi còn bản thu chưa lưu vẫn hỏi bằng hộp thoại của trình duyệt.

Kiểm tra: 195 test đạt, build production đạt. Đã thử thật với backend, micro giả và giọng tổng hợp ở 1440 và 360 px; đo tràn ngang ở 320, 768, 850 px, không tràn. Đã thử cả khi từ chối micro, không có giọng đọc, không có nhận dạng.

Chưa thử: micro và giọng người thật, điện thoại thật, Safari, Firefox, chấm Azure thật, giọng đọc qua mạng.

Để sau: phát riêng một từ theo mốc thời gian của Azure.

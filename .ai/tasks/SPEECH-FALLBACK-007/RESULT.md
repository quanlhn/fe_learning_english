# SPEECH-FALLBACK-007 (frontend) — 2026-12-25

Chưa deploy. Backend không đổi.

- Màn luyện câu có lựa chọn "Kiểm tra bằng": Azure (có điểm) hoặc Máy này (nhận dạng của trình duyệt, không điểm). Lưu theo tài khoản trên từng trình duyệt, mặc định Azure. Chỉ hiện khi server bật chấm Azure.
- Chấm bằng Azure: hỏi đồng ý, lưu bản thu lên máy chủ, tạo lượt chấm, chờ tối đa 25 giây.
- Tự chuyển sang máy khi: mất mạng, hết lượt hoặc hết chỗ lưu, Azure trả 401/403/429, Azure lỗi, quá chậm. Azure nghỉ 5 phút (mất mạng: 30 giây); bấm Azure để thử lại ngay.
- Không chuyển khi Azure không nghe ra giọng nói, hoặc khi người học không đồng ý gửi.
- Không tự mở micro và không hỏi lại điều người học đã từ chối khi chuyển.
- Nút "Tải gói tiếng Anh" gọi `SpeechRecognition.install()`, chỉ khi người học bấm. Mục 15.5 của SPEECH-PLAN từng để việc này cho chủ dự án quyết; thêm vào vì không có gói thì trình duyệt không nghe được khi mất mạng.

Server gộp key sai và hết hạn mức (401, 403) vào `PROVIDER_CONFIGURATION`, nên giao diện nêu cả hai khả năng.

Kiểm tra: 210 test đạt, build production đạt. Thử bản build với API giả ở 360 px: chấm thành công, và hết hạn mức thì chuyển sang máy. Chưa thử: key Azure thật, mất mạng thật, tải gói tiếng Anh thật, micro và điện thoại thật.

# Màn hình và API cho 5 luồng

Phân tích 2026-11-27 từ SRS V1.1 và Swagger của BE. Route dưới đây là đề xuất FE; API là path thật trong Swagger. Các trạng thái/lượt có thể dùng chung component nhưng cần URL để reload/resume/chia sẻ.

## 01 — Tài khoản và cấp độ
| Màn / route dự kiến | Nội dung và thao tác | API |
|---|---|---|
| Trang chủ `/` | Giới thiệu 5 khu, đăng nhập/đăng ký; người có phiên vào Hôm nay | Không cần API |
| Đăng nhập `/auth/login` | Email/password, lỗi từng field; không OTP; quay lại đích hợp lệ | POST `/api/auth/login` |
| Đăng ký `/auth/register` | Email/password/confirm ở client, duplicate email; không OTP | POST `/api/auth/register` |
| Thiết lập `/setup` | B1/B2/C1/C2; sau lưu chọn Telegram hoặc Để sau | GET `/api/accounts/learning-options`; PUT `/api/accounts/me/learning-preferences` |
| Hôm nay `/today` | Cấp độ, bài học dở, số mục đến hạn, lối vào Học/Ôn/Chơi | GET `/api/accounts/me`, `/api/learning/continue`, `/api/review/summary`; có thể GET `/api/review/sessions/continue` cho resume |
| Hồ sơ `/profile` | Email, defaultLevel, override theo 5 khu, link Telegram/lịch sử, đăng xuất | GET `/api/accounts/me`, `/api/accounts/learning-options`; PUT learning-preferences; POST `/api/auth/logout` |
| Lịch sử `/profile/history` | Điều hướng các nguồn: bài/lượt có ID, lỗi/nguồn ôn và bài Telegram | API các domain dưới đây; chưa có endpoint lịch sử tổng tài khoản |

Không triển khai form quên mật khẩu kiểu base project vì BE chưa có endpoint. Đăng ký trả nextStep=SELECT_LEVEL; login trả nextStep và current account; không tự gọi get-role CRM.

## 02 — Chọn khu và học bài
| Màn / route dự kiến | Nội dung và thao tác | API |
|---|---|---|
| Khu học/danh mục `/learn` | 5 kỹ năng, level hiệu lực theo khu, chủ đề, tình trạng bài, phân trang | GET `/api/learning/lessons?area=...&level=...&topic=...&page=...&size=...` |
| Chi tiết bài `/learn/lessons/:lessonId` | Mục tiêu/ví dụ/số câu, Bắt đầu, Tiếp tục, Làm lại | GET `/api/learning/lessons/{lessonId}`; POST `.../{lessonId}/attempts`; GET `.../{lessonId}/continue` |
| Làm bài `/learn/attempts/:attemptId` | Câu hỏi/tiến độ, trình phát audio/mic, nộp, feedback, câu tiếp, khôi phục | GET `/api/learning/attempts/{attemptId}`; GET `.../{attemptId}/questions/{position}`; POST `.../{attemptId}/questions/{position}/submissions` |
| Kết quả `/learn/attempts/:attemptId/result` | Đúng/tổng câu chấm; lỗi, giải thích, hoạt động tự thu riêng; vào ôn | GET `/api/learning/attempts/{attemptId}/result` |

### Renderer chung cho 7 loại câu
| Loại API | Tương tác | Payload LearningAnswer |
|---|---|---|
| WORD_ASSEMBLY | Chọn/bỏ các chữ từ tiles; dùng đủ chữ trước khi nộp | tileIds theo thứ tự |
| SINGLE_CHOICE | Chọn một nghĩa/cặp âm/trọng âm/đáp án | optionId |
| TEXT_INPUT | Điền từ/cụm từ hoặc viết lại có đáp án duyệt | text |
| SENTENCE_ORDER | Chọn từ/cụm theo thứ tự; có thể bỏ/đổi trước nộp | tileIds theo thứ tự |
| ERROR_CORRECTION | Chọn errorSegment và nhập phần thay | segmentId + text |
| READING_EVIDENCE | Đoạn đọc, chọn option và câu bằng chứng | optionId + evidenceId |
| SELF_RECORDING | Nghe mẫu, ghi/dừng/nghe lại/thu lại; mic từ chối có bỏ qua | activityStatus COMPLETED hoặc SKIPPED |

Prompt dùng instruction/text/context/options/tiles/sentences/errorSegments/audioUrl từ BE; không đoán đáp án từ prompt. Feedback sau nộp chứa đáp án, giải thích/ví dụ/transcript và cờ đúng từng phần. Recording blob chỉ ở browser, cleanup khi rời màn; BE chỉ nhận trạng thái.

## 03 — Ôn tập cá nhân
| Màn / route dự kiến | Nội dung và thao tác | API |
|---|---|---|
| Danh sách ôn `/review` | Tên kiến thức, kỹ năng/level, nguồn lỗi gần nhất, lịch đến hạn, Ôn ngay/Tiếp tục; no-history/not-due | GET `/api/review/summary`, `/api/review/items`, `/api/review/sessions/continue`; POST `/api/review/sessions` |
| Lịch sử mục `/review/items/:id/history` | Nguồn web/match/Telegram/review, kết quả, giải thích, lịch mới; phân trang | GET `/api/review/items/{id}/history` |
| Lượt ôn `/review/sessions/:id` | Renderer chung; gợi ý được ghi server; nhận phản hồi/lịch sau từng câu | GET `/api/review/sessions/{id}`; POST `.../{id}/questions/{position}/hint`; POST `.../{id}/questions/{position}/responses` |
| Kết quả ôn `/review/sessions/:id/result` | Đã ôn, đúng độc lập, có hỗ trợ, sai; nextDueAt, link bài gốc nếu có | GET `/api/review/sessions/{id}/result` |

Danh sách kiến thức không phải danh sách câu trùng. Không giảm/tăng số đến hạn bằng tính toán client; tải lại summary server. Mất mạng giữ requestId/payload và resume kết quả đã ghi, tránh chấm/hẹn lại lần hai.

## 04 — Chơi cùng bạn
| Màn / route dự kiến | Nội dung và thao tác | API |
|---|---|---|
| Tạo/vào phòng `/play` | Form cấu hình + displayName; form nhập invite code/link; reconnect tài khoản cũ | POST `/api/matches/rooms`; POST `/api/matches/rooms/join` |
| Phòng `/play/rooms/:id` — WAITING | Mã/link mời, players, ready; host sửa config và bắt đầu | GET `/api/matches/rooms/{id}`; PUT `.../{id}/configuration`; PUT `.../{id}/ready`; POST `.../{id}/start` |
| Phòng cùng URL — RUNNING | Renderer câu chung, đồng hồ theo giờ server, trạng thái đã nộp; poll/sync | GET `/api/matches/rooms/{id}`; POST `.../{id}/questions/{position}/answers` |
| Kết quả `/play/rooms/:id/result` | Bảng xếp hạng chung và Lỗi của tôi riêng; wrong/skipped, answer/feedback | GET `/api/matches/rooms/{id}/leaderboard`; GET `.../{id}/me/mistakes` |

Invite URL trỏ `/play?code=...`, sau login giữ đích. Poll tuần tự, hủy khi rời; countdown bù serverTime và không tự cấp thêm lượt khi reconnect. Kết quả đấu chỉ receipt trước khi FINISHED; không lộ đáp án/tính điểm tại client. Không có list-room/leave-room API, không dựng nút hứa hủy/xóa phòng ở server.

## 05 — Telegram
| Màn / route dự kiến | Nội dung và thao tác | API |
|---|---|---|
| Cài đặt `/profile/telegram` | available/linked, xin link token, mở bot, kiểm tra liên kết, ngắt có xác nhận | GET `/api/telegram/settings`; POST `/api/telegram/link-token`; DELETE `/api/telegram/link` |
| Lịch gửi cùng màn | Ngày/giờ/timezone IANA, skill/level, học mới/ôn, 1 hoặc 3–5 câu; lưu/bật/tạm dừng | PUT `/api/telegram/schedule`; POST `/api/telegram/schedule/pause` |
| Lịch sử Telegram trong `/profile/history` | Phân trang trạng thái/reason, scheduledAt/gradedAt, kết quả; kể cả module tắt | GET `/api/telegram/deliveries` |
| Chi tiết `/profile/telegram/deliveries/:id` | Trạng thái gửi, điểm/answers/explanations/nextDueAt khi đã chấm | GET `/api/telegram/deliveries/{id}` |

Việc reply câu và chấm qua bot thuộc BE, không tạo một web form gọi webhook thay người dùng. Hướng dẫn cú pháp reply được hiển thị trong settings; không yêu cầu bot token/chat ID/webhook secret trên web. Nếu available=false, giải thích module chưa bật thay vì cho thao tác chắc chắn lỗi.

## Ngoài luồng và các thiếu hụt API
- 404 route / lỗi tải dữ liệu / retry / session expired là trạng thái chung phải có.
- `/api/reference/items` là mẫu kỹ thuật opt-in; `/api/auth/csrf` deprecated; `/api/telegram/webhook` chỉ dành server/bot; không đưa vào service/màn người học.
- `/actuator/health` chỉ probe kết nối, không chứng minh có giáo trình, PostgreSQL seed hay bot gửi thành công.
- Chưa có API global history/progress statistics/reset password/list phòng; không hiển thị số liệu giả hoặc gọi endpoint tự nghĩ ra. Mô tả giới hạn lịch sử trong UI/docs, dùng danh mục bài có trạng thái/continue và lịch sử review/Telegram đã có.

## Kết quả rà style
- `lib/styles/styles.scss` đã có `.btn` cao 36px, radius 8px; `.form-control` cao 36px + hover/focus/invalid; style header/body/section card radius 12px. Reuse và bổ sung chung, không sao chép CSS từng màn.
- Bootstrap `$font-size-base` đã 0.875rem (14px); `$font-family-sans-serif` vẫn Public Sans, body Roboto: cần thống nhất variables và mọi control về Roboto/400.
- Cần bổ sung focus-visible/disabled, select/textarea, form field/error text nhất quán, responsive cho shell và question/results. Header cùng cấp phải dùng cùng size/weight.
- Các binding hiện có như hasSubmenu/includes cần đổi sang view model/pure pipe nếu sửa component đó; new templates không thêm hàm tính toán chạy mỗi change detection.

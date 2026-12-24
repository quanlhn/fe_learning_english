# Learner API index

2026-12-24 VOCABULARY-DICTIONARY-004: dictionary-api.service.ts covers `/api/dictionary/search` and `/api/dictionary/entries/{id}`; learning-api.service.ts adds `/api/learning/vocabulary/topics` and `/api/learning/vocabulary/lessons`. [Result](tasks/VOCABULARY-DICTIONARY-004/RESULT.md).

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS against ../be_learning_english/docs/swagger.json (OpenAPI 3.1.0). All 40 learner operations are represented in service contract tests. Services live in `src/app/data/services/learner/`; DTOs in `src/app/common/models/learning-api.model.ts`.

Base from AppConfig, default same-origin `/api`, local development proxy to 127.0.0.1:8080. Register/login public; other rows use Authorization Bearer. Logout/unlink return empty 204. No CSRF/OTP/refresh call. API errors are ProblemDetail, normalized to ApiFailure.

| HTTP | Path | Service | Purpose |
|---|---|---|---|
| PUT | `/api/telegram/schedule` | telegram-api.service.ts | Lưu và bật/sửa lịch Telegram |
| PUT | `/api/matches/rooms/{id}/ready` | match-api.service.ts | Đổi trạng thái sẵn sàng của chính mình |
| PUT | `/api/matches/rooms/{id}/configuration` | match-api.service.ts | Chủ phòng đổi cấu hình trước trận |
| PUT | `/api/accounts/me/learning-preferences` | account-api.service.ts | Lưu cấp độ mặc định và theo kỹ năng |
| POST | `/api/telegram/schedule/pause` | telegram-api.service.ts | Tạm dừng lịch Telegram |
| POST | `/api/telegram/link-token` | telegram-api.service.ts | Tạo liên kết dùng một lần để mở bot |
| POST | `/api/review/sessions` | review-api.service.ts | Tạo phiên ôn từ các mục đến hạn |
| POST | `/api/review/sessions/{id}/questions/{position}/responses` | review-api.service.ts | Nộp câu ôn và hẹn lần tiếp theo |
| POST | `/api/review/sessions/{id}/questions/{position}/hint` | review-api.service.ts | Xin gợi ý đã duyệt cho câu ôn |
| POST | `/api/matches/rooms` | match-api.service.ts | Tạo phòng chơi và tham gia làm chủ phòng |
| POST | `/api/matches/rooms/{id}/start` | match-api.service.ts | Chủ phòng bắt đầu trận |
| POST | `/api/matches/rooms/{id}/questions/{position}/answers` | match-api.service.ts | Nộp đáp án trong thời hạn trận |
| POST | `/api/matches/rooms/join` | match-api.service.ts | Vào phòng bằng mã mời hoặc reconnect |
| POST | `/api/learning/lessons/{lessonId}/attempts` | learning-api.service.ts | Bắt đầu lượt học mới |
| POST | `/api/learning/attempts/{attemptId}/questions/{position}/submissions` | learning-api.service.ts | Nộp câu trả lời của bài học |
| POST | `/api/auth/register` | account-api.service.ts | Đăng ký tài khoản mới |
| POST | `/api/auth/logout` | account-api.service.ts | Thu hồi access token hiện tại |
| POST | `/api/auth/login` | account-api.service.ts | Đăng nhập và cấp access token |
| GET | `/api/telegram/settings` | telegram-api.service.ts | Xem liên kết và lịch Telegram |
| GET | `/api/telegram/deliveries` | telegram-api.service.ts | Xem lịch sử gửi/chấm Telegram |
| GET | `/api/telegram/deliveries/{id}` | telegram-api.service.ts | Xem một lượt Telegram của mình |
| GET | `/api/review/summary` | review-api.service.ts | Xem số mục đến hạn và thời điểm ôn tiếp |
| GET | `/api/review/sessions/{id}` | review-api.service.ts | Đọc tiến độ phiên ôn |
| GET | `/api/review/sessions/{id}/result` | review-api.service.ts | Xem tổng kết phiên ôn hoàn thành |
| GET | `/api/review/sessions/continue` | review-api.service.ts | Tiếp tục phiên ôn dang dở |
| GET | `/api/review/items` | review-api.service.ts | Xem danh sách kiến thức cần ôn |
| GET | `/api/review/items/{id}/history` | review-api.service.ts | Xem lịch sử nguồn của một mục ôn |
| GET | `/api/matches/rooms/{id}` | match-api.service.ts | Đọc phòng và câu chung theo giờ server |
| GET | `/api/matches/rooms/{id}/me/mistakes` | match-api.service.ts | Xem lỗi sai của riêng mình sau trận |
| GET | `/api/matches/rooms/{id}/leaderboard` | match-api.service.ts | Xem bảng xếp hạng chung sau trận |
| GET | `/api/learning/lessons` | learning-api.service.ts | Tìm danh mục bài học |
| GET | `/api/learning/lessons/{lessonId}` | learning-api.service.ts | Xem mục tiêu và thông tin bài |
| GET | `/api/learning/lessons/{lessonId}/continue` | learning-api.service.ts | Tiếp tục lượt đã lưu của một bài |
| GET | `/api/learning/continue` | learning-api.service.ts | Tiếp tục lượt học dang dở gần nhất |
| GET | `/api/learning/attempts/{attemptId}` | learning-api.service.ts | Đọc tiến độ lượt học |
| GET | `/api/learning/attempts/{attemptId}/result` | learning-api.service.ts | Xem kết quả bài đã hoàn tất |
| GET | `/api/learning/attempts/{attemptId}/questions/{position}` | learning-api.service.ts | Đọc một câu của lượt học |
| GET | `/api/accounts/me` | account-api.service.ts | Xem hồ sơ tài khoản đang đăng nhập |
| GET | `/api/accounts/learning-options` | account-api.service.ts | Lấy lựa chọn cấp độ và kỹ năng |
| DELETE | `/api/telegram/link` | telegram-api.service.ts | Ngắt liên kết Telegram |

Screen mapping: [SCREEN_API_MAPPING](tasks/TASK-20261127-FIVE-FLOWS/SCREEN_API_MAPPING.md). Submission/start UUIDs and frozen payloads retained on ambiguous retries. Match answers return receipt only; server owns scores/keys/deadlines. Telegram webhook/reference/legacy CSRF/health are deliberately not learner service operations.

Live local API smoke verifies auth/preferences/filtering/room wait/Telegram reads/logout. Local catalog empty, so live grading, media and results remain unverified; isolated tests cover those orchestration/contracts. No global history or password reset endpoint is invented.

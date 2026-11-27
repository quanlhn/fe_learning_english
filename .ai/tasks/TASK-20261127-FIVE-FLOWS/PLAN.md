# Triển khai giao diện và API cho 5 luồng SRS

Ngày phân tích: 2026-11-27, Asia/Bangkok. FE baseline: `8b6a5a58d7fbc0afef87e25f32ff306b454188c9` (working tree sạch trước khi thêm tài liệu task).
Trạng thái: đã triển khai theo phê duyệt trong hội thoại; xem RESULT.md cho kiểm chứng và giới hạn dữ liệu/bot.

## Phạm vi và căn cứ
- SRS: `SRS-Website-Hoc-Tieng-Anh.docx` tại workspace cha, bản V1.1; đã đọc nội dung cả 5 luồng qua XML trong DOCX, không cần cài thư viện.
- Hợp đồng API: `be_learning_english/docs/swagger.json`, OpenAPI 3.1.0. Đã đọc schemas, methods, parameters, responses và mô tả nghiệp vụ của API người học.
- Tài liệu BE: README, AUTHENTICATION, LOCAL-DEVELOPMENT, SWAGGER-UI, TELEGRAM-SETUP; index và SUMMARY các module learning/review/match/telegram. Hướng dẫn JWT hiện hành ưu tiên hơn phần ghi chú session/CSRF lịch sử.
- FE: AGENTS, PROJECT_INDEX, CONVENTIONS, SUMMARY các module liên quan, angular-feature/module-memory; kiểm tra source bootstrap, routing, AppConfig, shell, styles và forms mẫu.
- Yêu cầu người dùng cho phép sửa screen/models mẫu theo kịch bản và BE, bỏ OTP đăng ký/đăng nhập. Không đổi framework/architecture Angular hiện tại, không thêm dependency, không sửa BE/DB hoặc deploy.
- Danh sách màn, API và giới hạn: [SCREEN_API_MAPPING.md](SCREEN_API_MAPPING.md).

## Hướng triển khai
1. Chuẩn hóa style hiện có: giữ layout screen -> base-layout -> header/sidebar/router-outlet, màu/spacing Bootstrap và card 12px; đổi branding/menu CRM mẫu sang học tiếng Anh. Điều chỉnh phần hiển thị cần thiết để responsive, không dựng một shell cạnh tranh.
2. Tạo model TypeScript theo DTO Swagger trong common/models theo domain account/learning/review/match/telegram; tránh any cho API mới. Chia service data/services theo domain; giữ Promise/firstValueFrom và Angular DI hiện có, không đưa state framework mới.
3. Thay auth ứng dụng đang hoạt động bằng email/password + JWT Bearer. Không gửi mật khẩu/hash vào cache; không dùng cookie-fragment, OTP, /crm-api, get-role hoặc refresh cho luồng mới. Giữ access token trong memory theo docs BE; reload khi mất phiên đưa về login và lưu internal return URL. Nếu sau này cần giữ đăng nhập qua reload, đó là lựa chọn riêng về persistence, không mặc định lưu token dài hạn.
4. Guard xác thực và cấp độ theo AccountResponse; tải /accounts/me cho hồ sơ mới nhất. Sau đăng ký/login chưa có cấp độ -> setup; đã có -> đích nội bộ hợp lệ hoặc Hôm nay. Sau lưu cấp độ có Cấu hình Telegram/Để sau. 401 từ login hiển thị tại form; 401 API riêng tư xóa phiên và điều hướng có return URL; không lặp redirect.
5. Runtime config dùng API cùng origin; development proxy /api -> http://127.0.0.1:8080 theo Swagger, không nới CORS BE. Không gửi token tới assets, audio/CDN hoặc domain ngoài. API base production cấu hình rõ, không hard-code domain CRM cũ.
6. Triển khai từng nhóm màn theo mapping: tài khoản + Hôm nay/Hồ sơ; học bài; ôn tập; phòng đấu; Telegram/lịch sử. Mỗi trang có trạng thái loading, empty, error/retry, disabled khi đang nộp, success dựa trên response thật.
7. Bổ sung component/pipes/directives dùng chung, test các hợp đồng quan trọng, build; cập nhật inventory, API_INDEX và memory/task result theo kết quả thực thi.

## Style và tái sử dụng
- Đã có `.btn`, `.form-control`, invalid feedback, Bootstrap variants và style card. Không tạo lại bộ button/input khác: tách/gom quy tắc vào partial dùng chung dưới `src/app/lib/styles/`, import một lần từ styles.scss; bổ sung focus-visible, disabled, select/textarea, validation và responsive khi thiếu.
- `_variables.scss` hiện đặt font-family-sans-serif Public Sans trong khi body dùng Roboto; thống nhất token Bootstrap và body/control thành Roboto, 14px, 400. Dùng Roboto assets đang có; bỏ yêu cầu tải Public Sans không cần thiết.
- Cùng cấp dùng cùng token: body/control 14px/400; mô tả phụ 14px/400; section title 18px/600; page title 24px/600 (có breakpoint). Không thay đổi font-size toàn bộ html để tránh ảnh hưởng rem.
- Common field/validation, page state (loading/error/empty), page header, paginator, result/feedback panel, skill/level filters.
- Question renderer dùng chung cho học/ôn/đấu; input LearningAnswer, output sự kiện submit. Chỉ renderer biết các dạng câu, trang cha biết API/tiến độ/session.
- Hạn chế hàm trong interpolation/property binding; chuẩn bị view model khi dữ liệu đổi, dùng built-in pipes Date/Decimal và pure pipes cho nhãn kỹ năng/trạng thái/đáp án/thời gian. Hàm trong event binding như submit/click là handler, vẫn dùng bình thường.
- Không copy form/logic submit giữa các trang. Reuse component hoặc helper/service có trách nhiệm rõ; ngOnDestroy/DestroyRef hủy timer, polling, recorder, subscription và blob URL.

## Quy tắc nghiệp vụ cần giữ
- Mọi start/submit có UUID requestId theo Swagger: retry giữ nguyên ID và payload; không tự sinh ID mới khi mất mạng. Giữ pending payload cho tới khi được xác nhận hoặc người dùng hủy rõ ràng; không tự sửa payload cũ rồi dùng lại ID.
- Câu và kết quả dùng phiên bản server. Không tự chấm ở FE, không mở đáp án/transcript trước response hợp lệ, không tự cộng điểm hoặc tính lại lịch ôn.
- Học/ôn resume từ snapshot server, mở đúng câu chưa nộp; vẫn xem được phản hồi đã lưu. Sau nộp giữ feedback trước khi chuyển câu; cuối lượt mở result API.
- Reading yêu cầu cả optionId/evidenceId; sửa lỗi yêu cầu segmentId/text; word/sentence assembly gửi tile IDs đúng thứ tự. Hoạt động ghi âm chỉ gửi COMPLETED/SKIPPED, không gửi blob lên BE và không tính vào mẫu số câu chấm.
- Audio lỗi có retry, không ghi nhận sai; giữ đáp án đang nhập. Mic từ chối có thông báo, vẫn nghe mẫu và bỏ qua; chỉ COMPLETED khi đã thực sự thu/nghe lại theo UI.
- Ôn tập dùng hint endpoint; hintUsed do server quản lý. Hiển thị nextDueAt và các nhóm đúng độc lập/đúng có gợi ý/sai; no-history/not-due/due khác nhau.
- Match dùng REST polling, không giả định WebSocket. Dùng serverTime/deadline để bù lệch đồng hồ, khóa trả lời khi đã nộp/hết hạn; tiếp tục poll câu tiếp theo. Không trả đúng/sai trước khi trận kết thúc. Chỉ gọi /me/mistakes cho lỗi riêng.
- Room code là 16 ký tự hexadecimal A–F/0–9, không phải mã 6 số. Chủ phòng sửa cấu hình làm reset ready; start cần >=2 người và tất cả ready; config giới hạn 1–20 câu, 5–120 giây, 2–8 người.
- Telegram count chỉ 1 hoặc 3/4/5 dù schema min/max bao phủ cả 2; thời gian chính xác phút (seconds=0), timezone IANA. Link token chỉ dùng để mở bot, không ghi log/cache/public URL ngoài deepLink server trả. Module disabled vẫn đọc được settings/history và hiển thị khả dụng đúng.
- Phân trang API dùng page bắt đầu 0, size tối đa 50; UI hiển thị số trang dễ hiểu nhưng không đổi hợp đồng BE.

## Phạm vi file dự kiến
- Routing/menu: application.routes, screen.routing, auth.routing, screen.menu; giữ screen.component và base-layout làm entry shell.
- Shared styles: lib/styles/styles.scss, _variables.scss và các partial controls/learning-layout cần thiết; header/sidebar/base-layout CSS/HTML/TS trong phạm vi branding/menu/responsive.
- Auth/API: core/auth, guards, interceptors, config; data/services và management; common/models domain; cấu hình proxy development/runtime API.
- Screens: public landing; auth login/signup; setup; today; learn (catalog/detail/attempt/result); review (list/history/session/result); play (create/join/room/result); profile/history; telegram settings/delivery.
- Shared: lib/components cho question/feedback/form/state/pagination; lib/pipes cho nhãn và định dạng. Reuse CVA hiện có khi phù hợp.
- Tests: auth/session/interceptor/guards, endpoint/payloads, question validation/renderer, idempotent retries, review hints/resume, match time/poll cleanup và timezone schedule validation. Sửa lỗi TS7015 sidebar nếu vẫn tái hiện vì component đó thuộc phạm vi layout/test.
- Memory: .ai/PROJECT_INDEX, ARCHITECTURE, CONVENTIONS, API_INDEX, QUALITY_GATES; module SUMMARY/LOGIC/HISTORY tương ứng; task RESULT/coverage notes.

## Kiểm chứng dự kiến
- TypeScript: `node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit` và `--project tsconfig.spec.json --noEmit`.
- Jasmine/Karma: `npm.cmd run test -- --watch=false --browsers=ChromeHeadless` (hoặc include các spec liên quan nếu có hạn chế môi trường); không bỏ qua lỗi rồi báo đạt.
- Build: `npm.cmd run build -- --configuration=development`; sau pass kiểm tra production nếu cần để xác minh đóng gói assets/font. Ghi rõ lệnh/exit code và các hạn chế browser/runtime.
- Contract checks qua HttpTestingController: method/path/query/Bearer, typed response, requestId replay, 204 và ProblemDetail. Không gọi webhook từ browser.
- Nếu BE local đang hoạt động và có nội dung test phù hợp: kiểm tra auth/preferences/catalog và các luồng bằng dữ liệu thử rõ ràng; không tự seed DB, tạo bot, phát tin hay sửa hạ tầng.
- Rà UI cùng cấp typography, keyboard/focus, mobile shell, empty/errors, không hàm tính toán trực tiếp trong binding; kiểm tra không có token/password trong log/source.
- Inventory/change-report script với Python 3 hiện có; git diff --check/status/diff và bảo toàn thay đổi không thuộc task.

## Kiểm tra baseline đã chạy trước triển khai
- `node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit`: exit 0.
- `node ./node_modules/typescript/bin/tsc --project tsconfig.spec.json --noEmit`: exit 1, lỗi TS7015 có sẵn tại sidebar.component.ts:82 (window['feather']).
- Script Python rà liên kết Markdown và trailing whitespace của hai tài liệu task: exit 0. Swagger có 45 operations; 40 operations cho người học, 5 operations ngoài phạm vi (reference x2, csrf cũ, webhook, health).
- `git diff --check`: exit 0; `git status --short` chỉ có thư mục tài liệu task mới. Chưa sửa source, config, dependency hoặc BE.

## Giới hạn và điểm cần làm rõ trong kết quả
- Swagger chưa có reset-password, global attempt history/statistics hoặc list phòng đã tham gia. Không dựng luồng giả hoặc tự thêm API. History dùng Telegram deliveries, review item histories và kết quả bài/lượt/phòng có ID đã truy cập; không mô tả đó là toàn bộ lịch sử tài khoản.
- Bot gửi/chấm ở server: web chỉ link/settings/schedule/history; không dùng Telegram secret từ FE. Live Telegram phụ thuộc operator bật module và cấu hình bot.
- Nội dung/audio production chưa tự seed. Empty catalog/no due items/no compatible match questions phải là trạng thái có hướng dẫn, không dùng câu demo để giả API đã có dữ liệu.
- Quy trình cần duyệt: AGENTS.md yêu cầu “For a complex or high-risk task, write `.ai/tasks/<id>/PLAN.md` and request approval before major implementation.” Task này thay auth đang hoạt động, routing và nhiều màn/API nên thuộc điều kiện đó. Chỉ tài liệu phân tích/kế hoạch được thêm trước khi duyệt.

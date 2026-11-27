# TASK-20261127-FIVE-FLOWS — result

Ngày: 2026-11-27 (Asia/Bangkok, theo context người dùng). FE baseline: `8b6a5a58d7fbc0afef87e25f32ff306b454188c9`; không commit/push/deploy. Người dùng đã duyệt PLAN trong hội thoại trước khi triển khai source.

## Kết quả
- Triển khai các route/màn cho cả 5 luồng SRS, ghép 40 API người học đúng Swagger; không dùng dữ liệu giả làm response ứng dụng.
- Tài khoản: trang chủ/email login/register không OTP, chọn cấp độ/override theo khu, Hôm nay, hồ sơ, lịch sử, logout. JWT trong memory, trusted-origin Bearer, 401/return URL; không cache password/hash/token, không refresh. Reload cần login lại theo kế hoạch đã duyệt.
- Học: catalog/filter/paging, mục tiêu/ví dụ, start/continue, renderer 7 dạng, audio retry/recording cục bộ, response/feedback/transcript sau nộp, tổng kết câu chấm và hoạt động riêng.
- Ôn: inbox/due states/history, resume, hint server, retry giữ nguyên UUID+payload, phản hồi và lịch mới, kết quả độc lập/có gợi ý/sai, link bài gốc nếu có.
- Đấu: create/join/config/ready/start, invite code/link, polling và đồng hồ giờ server, own receipt/reconnect/old-position retry, leaderboard và lỗi riêng sau trận.
- Telegram: availability/link token/poll/unlink confirmation, schedule save/pause, day/minute/IANA/count validation, deliveries/history/detail và hướng dẫn reply; browser không gọi webhook/Bot API.
- Giữ NgModule/standalone architecture và screen/base-layout/header/sidebar source topology; đổi menu/branding và responsive. Reuse Bootstrap, gom controls, Roboto 14px/400, header tokens; pure pipes/view fields trong binding, event handlers cho thao tác. Reuse question/feedback/field/state/paginator/config giữa các màn.

## File và phạm vi
- Runtime/layout: application.routes, screen.routing/menu/component; core config/guard/interceptor, LearnerSession, PendingOperation/RecentActivity; proxy.conf.json, angular.json và assets/config.json.
- DTO/API: common/models/learning-api.model.ts; data/services/learner (account/learning/review/match/telegram + typed ApiClient).
- Screens: welcome, auth/access, today, profile, learn, practice, review, play, telegram. Template dài đã tách thành HTML và TS đã định dạng để review.
- Shared: lib/components/learner; lib/pipes/learner-label.pipe.ts; styles/_controls.scss, _learning.scss, styles.scss và Bootstrap font variable; favicon/title/lang mới.
- Tests: learner-api.spec.ts, learner-behavior.spec.ts, practice-flow.spec.ts; sidebar spec cấu hình router phù hợp layout mới. Lỗi TS7015 cũ không còn vì không dùng window.feather.
- README và .ai project/API/architecture/conventions/quality/pattern/module memory được cập nhật. Original CRM auth/dashboard/DTO helpers vẫn giữ làm mẫu nhưng không được route vào ứng dụng người học.
- Không sửa source/config/schema/migration/dependency BE. BE có nhiều thay đổi sẵn của người dùng; chỉ đọc và gọi API local. Không cài dependency, không đổi package.json/package-lock.json/tsconfig, không sửa Git config toàn cục.

## Lệnh thực thi và kết quả cuối
| Lệnh | Exit | Kết quả |
|---|---|---|
| node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit | 0 | App TS đạt sau thay đổi cuối |
| node ./node_modules/typescript/bin/tsc --project tsconfig.spec.json --noEmit | 0 | Spec TS đạt |
| npm.cmd run test -- --watch=false --browsers=ChromeHeadless --progress=false --reporters=dots | 0 | 68/68 Jasmine/Karma tests đạt trên ChromeHeadless 157 |
| npm.cmd run build -- --configuration=development | 0 | Build development đạt; lần đầu sandbox bị chặn đọc parent, đã chạy lại ngoài sandbox |
| npm.cmd run build | 0 | Production build cuối đạt, initial raw 744.76 kB / estimated transfer 154.66 kB; warnings bên dưới |
| node .ai/tasks/TASK-20261127-FIVE-FLOWS/verify-live-api.mjs | 0 | API thật localhost:8080; các kiểm tra có thể chạy đạt, các luồng thiếu nội dung được SKIP rõ ràng |
| npm.cmd run start -- --host=127.0.0.1 --port=4200 | khởi chạy thành công | Dev server/proxy phục vụ Chrome; đã dừng phiên do agent mở bằng Ctrl+C sau QA |
| node .ai/tasks/TASK-20261127-FIVE-FLOWS/verify-browser.mjs | 0 | 12 kiểm tra Chrome desktop/mobile qua BE thật đạt; không lỗi Angular/runtime |
| Python 3.11.9 .ai/scripts/project_inventory.py | 0 | 277 supported-extension paths, verified HEAD; chạy bằng normal user để Git không lỗi owner |
| Python 3.11.9 .ai/scripts/change_report.py --task TASK-20261127-FIVE-FLOWS --base HEAD | 0 | Tạo draft, đã thay bằng kết quả được rà soát này |

68 tests gồm 40 endpoint contracts (method/path/payload/query/Bearer/204), token scoping/401/expiry/return routing, seven answer kinds, retry snapshots, hint/resume/result, match deadlines/reconnect và lịch Telegram. Test mô phỏng không được mô tả là end-to-end backend grading.

Trong quá trình triển khai, compiler phát hiện field initializer dùng constructor injection quá sớm và một truy cập optional trong template; đã sửa bằng inject()/nullable view model và kiểm tra lại. Baseline spec TS7015 được thay layout đúng phạm vi xử lý, không disable strict compiler/test.

## QA thật và giới hạn
- API thật: đăng ký/login không OTP; preferences B2/Reading C1 kế thừa Listening B2; catalog đủ 5 skills x 4 levels; summary/inbox; create/replay/join/config/ready; settings/delivery list; logout/revocation 401.
- DB local không có lesson published trong các bộ lọc. Vì vậy live lesson submit/results và review grading chưa chạy; phòng start trả 409 INSUFFICIENT_CONTENT; các phần này đã có service/UI và isolated tests, cần DB nội dung phù hợp để nghiệm thu thực tế.
- Telegram settings trả available=false. Không tạo liên kết với tài khoản Telegram, không cấu hình bot/webhook, không phát tin; không tuyên bố live audio/mic hoặc bot grading đã đạt.
- Browser qua proxy thật: landing, registration -> setup B2 -> Today, catalog/review empty states, create waiting room, disabled Telegram, history empty, logout; viewport 1440x1000 và 390x844 không tràn ngang. Roboto/14px/400 được kiểm tra bằng computed style.
- Các script QA tạo tài khoản/phòng thử trong DB local. Không tự xóa DB/tài khoản/phòng (Swagger không có API xóa tương ứng), không seed curriculum, không đưa password/JWT vào report/log/file.
- Production warning: initial bundle 744.76 kB vượt warning budget hiện có 500 kB; 4 Bootstrap selector rules bị optimizer bỏ qua. Build vẫn exit 0; không nới budget để che warning.
- Swagger chưa có reset-password, global-history/statistics hay list/leave/delete-room; UI không gọi endpoint tưởng tượng. History phân biệt lịch sử server theo nguồn và recent navigation trong phiên.
- No lint/E2E package script; local smoke scripts dùng Node built-ins/Chrome có sẵn, không cài tool/dependency mới.

## Bằng chứng và memory
- API smoke JSON: [five-flows-live-check.json](../../generated/five-flows-live-check.json).
- Chrome JSON: [five-flows-browser-check.json](../../generated/five-flows-browser-check.json).
- Screenshots: [landing](../../generated/five-flows-welcome.png), [Today desktop](../../generated/five-flows-today.png), [Today mobile](../../generated/five-flows-today-mobile.png).
- Navigation: [PROJECT_INDEX](../../PROJECT_INDEX.md), [API_INDEX](../../API_INDEX.md), [SCREEN_API_MAPPING](SCREEN_API_MAPPING.md).
- SUMMARY/HISTORY: app-shell/core/auth/data-access/shared/dashboard (legacy), learning/review/match/telegram; auth LOGIC supersedes OTP mẫu. Không ghi đè lịch sử onboarding trước đó.
- Inventory mới thay inventory onboarding theo source hiện tại. Final documentation/path/contract/diff checks được rà trước handoff.

## Chạy và tiếp tục
Chạy BE local theo docs của BE rồi `npm.cmd start` trong FE, mở http://localhost:4200/. Token memory-only nên reload cần đăng nhập lại. Muốn nghiệm thu các câu hỏi/kết quả/đấu thực tế, chuẩn bị nội dung approved/published trong DB thử theo docs BE. Muốn chạy bot thật, operator bật Telegram và cấu hình riêng tại BE. Không còn việc triển khai FE nào chờ phê duyệt.

## Rà soát cuối
- Script Node kiểm tra 119 file task: không token-like/trailing whitespace; đối chiếu AST 40 contract cases với 40 learner operations của Swagger: exit 0.
- Script Python: liên kết trong 31 Markdown files và inventory 277 paths/HEAD khớp: exit 0.
- git diff --check và git diff --exit-code cho package manifests/tsconfigs: exit 0; đã review diff auth/interceptor/proxy/config và git status. Không stage/commit/push.

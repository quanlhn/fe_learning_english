# English Practice — Angular frontend

Giao diện Angular 19 cho 5 luồng: tài khoản/cấp độ, học bài, ôn tập cá nhân, đấu nhanh và Telegram. Giữ NgModule bootstrap, standalone feature components và layout screen/base-layout hiện có.

## Chạy local

Để đưa bản build lên **learning.quanlhn.com**, dùng **Nginx** phục vụ Angular và proxy `/api` tới backend, không cần mở CORS. Nếu chạy cả FE/BE trong máy ảo Ubuntu, làm theo [hướng dẫn VM tại thư mục gốc](../UBUNTU-VM-DEPLOYMENT.md); nếu chạy trực tiếp trên Windows, dùng [hướng dẫn Windows](docs/WINDOWS-DEPLOYMENT.md). Có sẵn [site Nginx Ubuntu](deploy/nginx/learning-english.conf) và [nginx.conf Windows](deploy/windows/nginx.conf).

Dùng dependencies đã có theo package-lock.json. Backend chạy ở `http://127.0.0.1:8080` theo [hướng dẫn BE](../be_learning_english/docs/LOCAL-DEVELOPMENT.md).

```powershell
npm.cmd start
```

Mở `http://localhost:4200/`. `angular.json` tự dùng `proxy.conf.json` cho `/api`; không cần nới CORS của BE. Đăng ký email/mật khẩu, chọn cấp độ rồi vào Hôm nay. Không có bước OTP.

`src/assets/config.json` mặc định có `apis: ""` để dùng API cùng origin. Khi host production, reverse proxy `/api` về BE và fallback route Angular về index.html. Nếu dùng origin API riêng, đặt `apis` thành origin HTTPS tin cậy và cấu hình CORS ở hạ tầng BE có chủ đích. FE chỉ gắn Bearer vào API origin đã cấu hình, không gửi tới media/assets.

## Xác thực và dữ liệu

- JWT chỉ giữ trong memory; reload tab cần đăng nhập lại và quay về internal return URL. Không lưu password/hash/token vào localStorage/cookie. Không có refresh token.
- Danh mục có thể trống khi DB chưa có nội dung published/approved. Không nạp dữ liệu giả để che trạng thái này. Xem [nội dung mẫu BE](../be_learning_english/examples/README.md) nếu cần chuẩn bị DB thử riêng.
- Telegram mặc định có thể tắt: trang cài đặt hiển thị trạng thái server. Bot/token/webhook chỉ cấu hình tại BE; web không gửi webhook và không nhận secret.
- Lịch sử gồm Telegram, nguồn lỗi từng mục ôn và các lượt vừa mở trong phiên. Swagger hiện chưa có API lịch sử tổng hoặc quên mật khẩu.
- Ghi âm dùng mic trong secure context (localhost/HTTPS), chỉ phát lại trong browser và gửi COMPLETED/SKIPPED; không tải bản thu lên BE.

## Kiểm tra

```powershell
node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit
node ./node_modules/typescript/bin/tsc --project tsconfig.spec.json --noEmit
npm.cmd run test -- --watch=false --browsers=ChromeHeadless --progress=false
npm.cmd run build -- --configuration=development
npm.cmd run build
```

Chưa có lint/E2E package script. Bằng chứng của task (68 Jasmine tests, smoke API thật, Chrome desktop/mobile và giới hạn dữ liệu) ở [RESULT](.ai/tasks/TASK-20261127-FIVE-FLOWS/RESULT.md). Các script verify-live-api/verify-browser trong task chỉ chạy local; chúng tạo tài khoản/lượt/phòng QA, không seed DB hoặc liên kết/gửi tin bot.

## Điều hướng code

- [PROJECT_INDEX](.ai/PROJECT_INDEX.md), [màn hình/API theo SRS](.ai/tasks/TASK-20261127-FIVE-FLOWS/SCREEN_API_MAPPING.md).
- Typed DTO: `src/app/common/models/learning-api.model.ts`; API services: `src/app/data/services/learner/`.
- Form/question/feedback/state/paginator: `src/app/lib/components/learner/`; pure pipes: `lib/pipes/learner-label.pipe.ts`.
- Style chung: `lib/styles/_controls.scss`, `_learning.scss`, import từ styles.scss; Roboto 16px cho nội dung, màu và khoảng cách lấy từ biến ở đầu `_learning.scss`.
- Các auth/dashboard/DTO CRM cũ còn giữ làm mẫu, không nằm trong route của ứng dụng mới.

# Đưa frontend lên learning.quanlhn.com bằng máy Windows

Cập nhật **28/11/2026**. Dùng cùng máy Windows đang chạy backend, **Nginx phục vụ bản build Angular** và Cloudflare Tunnel cung cấp HTTPS cho `learning.quanlhn.com`. Nếu chạy trong máy ảo Ubuntu, dùng [hướng dẫn VM ở thư mục gốc](../../UBUNTU-VM-DEPLOYMENT.md) và [site Nginx Ubuntu](../deploy/nginx/learning-english.conf).

```text
https://learning.quanlhn.com
  -> Cloudflare Tunnel -> Nginx: 127.0.0.1:8090
       /api/*  -> Spring Boot: 127.0.0.1:8080/api/*
       còn lại -> dist/base-project/browser, fallback index.html
```

Trình duyệt gọi API cùng origin, ví dụ `https://learning.quanlhn.com/api/auth/login`, nên không cần mở CORS backend. Route `api.quanlhn.com` hiện có vẫn dùng cho API client và Telegram.

## 1. Kiểm tra backend

Khởi động backend theo [hướng dẫn Windows của BE](../../be_learning_english/docs/WINDOWS-SERVER.md), rồi kiểm tra trong PowerShell:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:8080/actuator/health
```

Phải nhận `status: UP`. Giữ backend và connector cloudflared chạy suốt khi dùng website.

## 2. Build frontend và chọn API cùng origin

Mở cửa sổ PowerShell mới:

```powershell
Set-Location 'C:\Users\Admin\Documents\Quan\projects\learning_english\fe_learning_english'
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed; stop here.' }
Test-Path .\dist\base-project\browser\index.html
```

Thư mục cần phục vụ là **`dist/base-project/browser`**, không phải toàn bộ repository hoặc `src`. Máy hiện tại có node_modules, không cần cài lại dependency. Nếu clone mới chưa có dependencies, cài theo package-lock.json trước khi build.

File runtime cấu hình API là [src/assets/config.json](../src/assets/config.json), không phải environment.prod.ts. Giá trị `apis` không được chứa `/actuator/health`: app nối trực tiếp API path vào base này, nên health URL sẽ tạo request sai như `/actuator/health/api/auth/login`.

Với mô hình proxy cùng origin, dùng `apis: ""`. Để giữ nguyên chỉnh sửa source hiện có, chỉ sửa bản sao trong **build output** sau mỗi lần build:

```powershell
$runtimeConfigPath = Join-Path (Get-Location) 'dist/base-project/browser/assets/config.json'
$runtimeConfig = Get-Content -LiteralPath $runtimeConfigPath -Raw | ConvertFrom-Json
$runtimeConfig.apis = ''
[System.IO.File]::WriteAllText($runtimeConfigPath, ($runtimeConfig | ConvertTo-Json), [System.Text.UTF8Encoding]::new($false))
```

Kết quả trên máy hiện tại:

```json
{"apis":"","cdn":""}
```

Nếu sau này chủ động sửa source về `apis: ""`, có thể bỏ bước sửa build output. Không bỏ bước này khi source vẫn trỏ health URL. Mỗi lần `npm run build` sẽ chép config từ source lại.

## 3. Cài và chạy Nginx trên Windows

Tải bản Windows mainline từ [Nginx Downloads](https://nginx.org/en/download.html), giải nén để có `C:\Tools\nginx\nginx.exe`, thư mục `conf` và `logs`. Đây là đường dẫn minh họa; thay theo nơi giải nén. Không chỉ copy riêng nginx.exe vì cần cả mime.types và các thư mục đi kèm.

Trong PowerShell tại thư mục frontend, sao lưu cấu hình mẫu **một lần trước khi thay**:

```powershell
$nginxHome = 'C:\Tools\nginx'
$nginxBackupPath = Join-Path $nginxHome 'conf/nginx.before-learning-english.conf'
if (-not (Test-Path -LiteralPath $nginxBackupPath)) {
    Copy-Item -LiteralPath (Join-Path $nginxHome 'conf/nginx.conf') -Destination $nginxBackupPath
}
Copy-Item -LiteralPath .\deploy\windows\nginx.conf -Destination (Join-Path $nginxHome 'conf/nginx.conf')
```

Chỉ thay config của bản Nginx mới dành cho project. Nếu bản cài đang phục vụ website khác, giữ site hiện hữu và tích hợp cấu hình có chủ đích, không chép đè toàn bộ nginx.conf.

[nginx.conf đã chuẩn bị](../deploy/windows/nginx.conf) có root tuyệt đối tới `C:/Users/Admin/Documents/Quan/projects/learning_english/fe_learning_english/dist/base-project/browser`. Nếu checkout nằm nơi khác, sửa dòng `root` trong bản `C:\Tools\nginx\conf\nginx.conf`; dùng dấu `/` và đặt đường dẫn trong dấu nháy nếu có khoảng trắng. Nginx không tự đọc biến PowerShell để thay root.

Kiểm tra rồi chạy Nginx bằng prefix rõ ràng để log, pid và config không phụ thuộc thư mục hiện tại:

```powershell
$nginxHome = 'C:\Tools\nginx'
$nginxExe = Join-Path $nginxHome 'nginx.exe'
$nginxPrefix = $nginxHome.Replace('\', '/') + '/'
& $nginxExe -p $nginxPrefix -c conf/nginx.conf -t
if ($LASTEXITCODE -ne 0) { throw 'Nginx configuration is invalid; stop here.' }
Start-Process -FilePath $nginxExe -ArgumentList @('-p', ('"' + $nginxPrefix + '"'), '-c', 'conf/nginx.conf') -WorkingDirectory $nginxHome -WindowStyle Hidden
```

Nếu Nginx của project đã chạy, dùng lệnh reload ở bước 7 thay vì start thêm instance. Không dùng `npm start`/`ng serve` để phục vụ bản build này.

Nginx bind loopback `8090`, phục vụ file tĩnh và fallback route Angular về index.html. Regex API khớp `/api` và `/api/*`; `proxy_pass http://127.0.0.1:8080;` không có URI/dấu `/` cuối nên giữ nguyên đường dẫn. Token Bearer được chuyển tới backend; hai map giữ giao thức HTTPS được connector loopback chuyển tiếp. [proxy_pass](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass), [try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files).

Nginx Windows chạy như ứng dụng console, chưa tự tạo Windows Service. Nếu muốn vận hành trong Ubuntu VM, dùng systemd theo tài liệu VM. [Cách chạy và quản lý Nginx Windows](https://nginx.org/en/docs/windows.html).

## 4. Kiểm tra frontend và proxy local

Mở trình duyệt tại:

```text
http://127.0.0.1:8090/
http://127.0.0.1:8090/auth/login
```

Trong cửa sổ PowerShell khác:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:8090/assets/config.json
curl.exe -i http://127.0.0.1:8090/api/accounts/me
```

Config phải có `apis` rỗng. Probe chưa đăng nhập phải trả **401 dạng JSON/ProblemDetail**, không phải 200 HTML của Angular. Thử đăng nhập và mở trang người học, sau đó refresh URL như `/today` để kiểm tra fallback; reload yêu cầu đăng nhập lại là hành vi JWT trong memory hiện có.

## 5. Thêm learning.quanlhn.com vào Tunnel đang chạy

Trong **Cloudflare Dashboard → Networking → Tunnels**, chọn Tunnel đang kết nối máy Windows. Không cần tạo thêm Tunnel hay thay token chỉ để thêm hostname.

Vào **Routes → Add route → Published application**, nhập:

| Trường | Giá trị |
|---|---|
| Subdomain | `learning` |
| Domain | `quanlhn.com` |
| Path | Để trống |
| Service URL | `http://127.0.0.1:8090` |

Nếu Type và URL tách riêng, chọn **HTTP**, nhập **127.0.0.1:8090**. Lưu route và giữ route `api.quanlhn.com → http://127.0.0.1:8080` hiện có. [Tạo published application](https://developers.cloudflare.com/tunnel/get-started/).

Cloudflare tự tạo bản ghi hostname tới Tunnel. Trong **DNS → Records**, kiểm tra `learning` là CNAME Proxied tới `<TUNNEL_ID>.cfargotunnel.com`. Nếu đã có bản ghi `learning` phục vụ dịch vụ khác, kiểm tra trước khi thay riêng bản ghi đó. Không trỏ A record vào IP máy tính/mạng nhà, không chỉnh bản ghi DNS ở Spaceship sau khi đã đổi nameserver sang Cloudflare. [DNS route Tunnel](https://developers.cloudflare.com/tunnel/concepts/routing/).

## 6. Kiểm tra HTTPS public

Khi domain và Universal SSL Active, mở:

```text
https://learning.quanlhn.com/
https://learning.quanlhn.com/auth/login
```

Thử thêm trên điện thoại dùng 4G/5G. Trong DevTools → Network, request login phải tới **`https://learning.quanlhn.com/api/auth/login`**, không chứa health URL và không gọi `localhost` trên máy người truy cập.

Giữ **Automatic SSL/TLS** hoặc Full (strict) theo [hướng dẫn HTTPS backend](../../be_learning_english/docs/SERVER-DEPLOYMENT.md#82-https-và-chứng-chỉ); Cloudflare tới connector được mã hóa, local origin ở cổng 8090 dùng HTTP. Không bật No TLS Verify để xử lý origin HTTP.

Không đặt Cache Everything cho hostname này. Nếu có cache rule tùy chỉnh, bypass `/api`, `/api/*` và runtime config; Nginx đặt no-store cho `/assets/config.json` và `/index.html`, gồm HTML được SPA fallback trả về. Giữ JWT/password trong luồng hiện tại, không đưa chúng vào config JSON hoặc URL.

## 7. Vận hành và cập nhật

- Cần giữ **PostgreSQL + Java backend + Nginx + cloudflared** hoạt động. Đây là setup thủ công, chưa tự khởi động sau reboot. Máy sleep/mất mạng thì website và API ngừng phục vụ.
- Khi bật máy lại, chạy backend/connector theo tài liệu BE và chạy lại phần test/start Nginx ở bước 3. Không cần tạo lại hostname hoặc copy lại config nếu không có thay đổi.
- Không mở port 8090/8080/5432 trên router. Nginx và backend chỉ lắng nghe loopback; Tunnel sử dụng kết nối outbound.

Để reload config của Nginx đã chạy, trong PowerShell:

```powershell
$nginxHome = 'C:\Tools\nginx'
$nginxExe = Join-Path $nginxHome 'nginx.exe'
$nginxPrefix = $nginxHome.Replace('\', '/') + '/'
& $nginxExe -p $nginxPrefix -c conf/nginx.conf -t
if ($LASTEXITCODE -ne 0) { throw 'Nginx configuration is invalid; stop here.' }
& $nginxExe -p $nginxPrefix -c conf/nginx.conf -s reload
```

Để cập nhật frontend, dừng nhẹ Nginx của project bằng lệnh dưới đây, chờ tiến trình kết thúc, build lại và sửa runtime config theo bước 2 rồi test/start ở bước 3. Không cần restart backend khi chỉ đổi giao diện:

```powershell
& 'C:\Tools\nginx\nginx.exe' -p C:/Tools/nginx/ -c conf/nginx.conf -s quit
```

Giữ cùng prefix/config ở lệnh start/reload/quit để tác động đúng instance. Không dùng taskkill theo tên để dừng mọi Nginx trên máy. Đóng cửa sổ PowerShell đã dùng Start-Process không tự gửi lệnh quit tới Nginx.

## Chẩn đoán

| Hiện tượng | Kiểm tra |
|---|---|
| Public 502 | Nginx có chạy ở 127.0.0.1:8090 không; Tunnel Service URL có đúng cổng không |
| Trang mở nhưng login 502 | Backend 8080/DB có chạy không; xem log Java và Nginx |
| URL chứa /actuator/health/api | Chưa sửa runtime config bản build hoặc đang dùng config cache |
| Đăng nhập bị CORS | Config vẫn gọi API khác origin; mô hình này yêu cầu `apis: ""` |
| /api/accounts/me trả HTML | API proxy chưa được áp dụng hoặc đang phục vụ bằng web server khác |
| Refresh /today lỗi 404 | Phải chạy đúng nginx.conf có try_files fallback |
| Nginx báo root/đường dẫn lỗi | Kiểm tra root tuyệt đối, dấu / và file index.html trong browser output |
| Nginx không start hoặc reload | Chạy -t với đúng prefix/config; xem C:\Tools\nginx\logs\error.log và log của site |
| JWT mất sau reload | FE chỉ giữ token trong memory; đây là hành vi xác thực hiện có |

Nếu chuyển sang Cloudflare Pages sau này, cấu hình Nginx này không chạy trên Pages. Cần một proxy cùng origin trên cloud hoặc CORS backend được cấu hình riêng; chỉ upload browser output chưa đủ để `/api` hoạt động.

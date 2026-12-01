# Liên kết và công cụ

Nhóm: Chung · Tạo 25/10/2026
Liên quan: [[00 Mục lục]] · [[Bàn giao phiên]] · [[Công cụ Claude]] · [[KPI Ảnh web qua jsDelivr]] · [[KPI Cập nhật bằng clasp]] · [[KPI Kiểm thử]]

Một chỗ gom mọi đường dẫn, mã file, kết nối và công cụ phiên trước đã dùng, để phiên sau không phải đi tìm. **Không ghi mật khẩu ở đây.**

## Repo GitHub
- https://github.com/phamdoanchiengroup-cloud/githubforclaude160695 (**công khai** – kiểm 25/10 bằng API `private=false`; chủ dự án chọn giữ công khai). Công cụ GitHub là MCP `mcp__github__*`, không có `gh` CLI.
- Mỗi dự án một nhánh:
  - **Web KPI**: `claude/beautiful-ptolemy-f2j7za` (nhánh này).
  - Thiên Cơ Các (`tuvi-app/`): `claude/happy-brown-lttkz3`.
  - Trợ lý KPI qua Zalo (`tro-ly-kpi/`): `claude/awesome-heisenberg-iulbd6`.
- Không tạo PR nếu chủ dự án không yêu cầu.
- ~~**Trang giới thiệu có ảnh xem trước**: https://kpicarbon.io.vn~~ (BỎ 23/11 – đã gỡ `docs/`) (tên miền chủ dự án mua 08/11, GitHub Pages từ thư mục `docs/` nhánh KPI) – [[KPI Trang giới thiệu kpicarbon.io.vn (08-11)]]. Trang cũ chủ dự án tự làm trên Qoder: https://kpi-san-xuat-tefppm4sll9.qoder.website/

## Google Drive (kết nối Google Drive của tài khoản phamdoanchiengroup@gmail.com)
- **Sheet "CSDL KPI"** (dữ liệu thật của web): https://docs.google.com/spreadsheets/d/1znHlbc3ulMRQILePmLZbwNQx-mMXFxd9sm0PBG9lrF8 – tải xlsx (~3 MB) bằng `download_file_content` + `exportMimeType` xlsx, đọc bằng openpyxl. **KPI chốt tháng = tab `KPIThang`** (Ky, MaNV, HoTen, MaXuong, HieuSuatSL, ChatLuong, TuanThu, AnToan, TongKPI, Loai, Hang…) – giữ cả người đã nghỉ; trạng thái hiện nay ở `NhanSu.TrangThai` (Đang làm / Nghỉ việc / Tạm nghỉ), không có cột ngày nghỉ → dùng ngày cuối có `NhatKySanXuat` (+ `_LuuTru`).
  - Lấy dữ liệu thử:
    1. Gọi `download_file_content` với `fileId` = mã trên, `exportMimeType` = `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.
    2. Chạy `python3 -I kpi-app/tests/csdl-tu-drive.py <file kết quả công cụ> $S/dl/csdl.json`.
  - Có thông tin cá nhân: chỉ để ở scratchpad, **không commit**.
- **Ảnh web: lấy từ repo qua jsDelivr** (25/10), link `https://cdn.jsdelivr.net/gh/phamdoanchiengroup-cloud/githubforclaude160695@<commit>/kpi-app/<đường dẫn>` – cách làm ở [[KPI Ảnh web qua jsDelivr]]. Thư mục Drive "KPI – Ảnh web" (`1_CBq5LU4HZuBFaemZakQMV4mW1Ewl54O`) không còn dùng.
- Giới hạn công cụ Drive:
  - `share_file` chỉ chia sẻ cho từng email, không bật được "ai có link": chủ dự án tự bật.
  - `create_file` cần base64 trong lời gọi, nên không tải được ảnh vài trăm KB: gửi ảnh cho chủ dự án tự kéo vào.
  - `download_file_content` chỉ tải file **dưới 10 MB**. File lớn hơn thì dùng `read_file_content` để đọc phần chữ (31/10, file 36 MB đọc được).
  - Chủ dự án tải lên Claude tối đa 30 MB; file to hơn thì chủ dự án đưa lên Drive rồi gửi link.
- **Sheet "Trạng thái đơn hàng"** (theo dõi đơn, của tài khoản khác chia sẻ cho chủ dự án): `1FKrF_wyQcl0SpDhvoRBg7VoaBzgzhSJ7zZ5U2A5ReMU`. Script gắn kèm (project `19Do2R9xW9GjJZ_PHTFhKLDJvvasZTifEcg3MUP4EPQj9fBZkW64YB3Oq`) không mở được qua Drive; chủ dự án đã gửi mã nguồn. (02/11) Sheet này **quá lớn để tải qua Drive** (xuất xlsx báo lỗi, `read_file_content` chỉ trả tiêu đề) – kiểm thử dùng bộ đơn giả `scratchpad/gen/tao-dh.js` hoặc file chủ dự án tải lên.
- **Sheet cầu nối "Cau noi bao cao don hang (Claude - chi doc)"** (07/11): `1lZ1AS0-DiWD4uX_9mpqHN2PJKsgDhMGuEqTD5G3tffk`, trong Drive chủ dự án. Một tab, mỗi khối 61 cột là `=IMPORTRANGE(<sheet đơn hàng>;"'<tab>'!A1:BH")` cho 8 tab kênh + ĐƠN ƯU TIÊN + HT-2026 (bỏ hàng trăm cột ngày phía sau) → nhỏ, tải được: `download_file_content` với `exportMimeType`=`text/csv` (~5 MB). Không cần bấm "Cho phép truy cập". Tab POD-ECOMSTONE trống vì chưa có đơn (18/11) – không phải lỗi. Dữ liệu tải về chỉ để scratchpad. Dùng để làm báo cáo số thật khi chủ dự án không ở văn phòng: CSV → `{tab: rows}` → `DH=` của `tao-ban-xem-thu.js`.
- **Sheet "CSDL Đơn hàng (web)"** (web tạo 17/11, Drive chủ dự án): `187Z8diuXgtHrEoCJzd0QAgN7uXPrlc-gyFASGsJvzE0`. Tab DongHuy (hủy / bớt / tạm dừng – Loai HUY/BOT/DUNG, TrangThai HIEU_LUC), SuKien, DonBan (đơn Bán hàng), DeNghiUu. Nhỏ → đọc bằng Google Drive `read_file_content` (ra bảng chữ). Dùng để trừ hủy / tạm dừng khỏi số cầu nối.
- CSDL Đơn hàng (web) có thêm (22/11) tab **DoiHan** (lịch sử đổi deadline: Luc, Tab, MaDon, Ten, Cu, Moi, Nguon) và **HanCuoi** (ẩn – mốc deadline lần trước để phát hiện sửa thẳng Sheet). File KPI có thêm sheet ẩn **HanRiengMa** (21/11, hạn riêng từng mã).
- **Sheet "Đơn đến hạn 10 ngày (web)"**: `1vpTdbM9vkQ5pqwlfSNxA4EkcZa-qXiLN6SQs18NtFpk`.
- **Sheet "Tóm tắt đơn hàng cho trợ lý (web)"** (18/11, web tự tạo + ghi mỗi giờ 6h–22h sau lượt đồng bộ 10 phút; prop `DTT_SS_ID`): tìm bằng `search_files` "title contains 'Tóm tắt đơn hàng cho trợ lý'". Tab TongQuan · TheoKenh · TungDon · TamDung · UuTien · DeNghi – **số đúng như web** (đã trừ hủy / bớt, tách tạm dừng, ngày 5 làn). Có rồi thì ĐỌC FILE NÀY TRƯỚC, cầu nối chỉ để đối chiếu. Chưa có (chưa 2-CAP-NHAT.bat / chưa tới giờ) thì dùng cầu nối + CSDL Đơn hàng (web).
- **File dữ liệu cho [[KPI Quy trình sản xuất]]** (31/10): "THÔNG SỐ GẬY.xlsx" `1wM3DydKenFuPo4PWTirgr2WzE15yBNqB`. Hai file danh mục mã và trạng thái đơn hàng được tải lên trực tiếp vào phiên, không có trên Drive.
- **Chấm công (03/11)**: thư mục ảnh `1sj-7VartwovgM1YMweWBc1DLxJBj9Irt`; file sửa `1MwEdEj5XELPcjEhLd3BZz-3Tcs4rbQR01KD9hFnor3g`, file bộ phận ngoài SX `1KAbgfq0QMZNmFeyF7VWFcEwjWM-ADK4sRR8FghUAcgk` – [[KPI Nhân sự theo chấm công]]. Phiên không có kết nối Google Sheets (chỉ Drive: đọc, tạo file).
- Thư mục Drive "Báo cáo KPI hằng tháng" do web tự tạo khi chốt tháng: xem [[KPI Báo cáo tháng]].

- **File bên Bán hàng** (chủ dự án gửi 21/11, chỉ đọc; có tên / địa chỉ / SĐT khách → chỉ tải về scratchpad, KHÔNG commit): "DEALER OEM NN ORDER" `1oRYbWm1KMopMdKQiy2XXH_LGidNL6DK32z8xex7KMpo` (tab DEALER orders, Đặt kho nội địa, Đặt kho nước ngoài 2, 2027 Đặt hàng nước ngoài, ĐƠN GĂNG, DATA (SKU), Price reference) · "Q2 2026 - SHOPIFY ORDER" `1m17T1xsvdc-h55EX8qBS5YSaR_eNjTh8YIW6TBogi7I` (tab SHOPIFY_ORDER ~14.200 dòng / 10.000 đơn từ 05/2026, ISSUES ~1.200 khiếu nại, EXCEPTION LOG). Tải: `download_file_content` + `exportMimeType` xlsx rồi đọc bằng openpyxl. Đánh giá 21/11 ở [[Nhật ký thay đổi]].

## Apps Script và clasp
- Cập nhật web: bộ cài `kpi-app/cai-dat-clasp/`. Gửi lại cho chủ dự án: `cd kpi-app && zip -qr $S/cai-dat-clasp-KPI.zip cai-dat-clasp`, rồi gửi file bằng công cụ gửi file.
- Mã dự án Apps Script (`scriptId`) và đăng nhập clasp chỉ nằm trên máy chủ dự án (`C:\Users\<tên>\KPI-AppsScript`), không có trong repo. Chi tiết: [[KPI Cập nhật bằng clasp]].
- Bộ cài chỉ đẩy 5 file cố định (`$CacFileHtml` trong `chung.ps1`): Code.gs, Index.html, SoDo.html, HoatAnh.html, AmThanh.html.

## Trang Artifact của chủ dự án (riêng tư)
- **Bộ não web KPI** (đăng lại sau mỗi việc): https://claude.ai/artifact/PXgStqzHKBtykmfvDch6GE
- Slide họp Sản xuất – Bán hàng (17/11 khuya): https://claude.ai/artifact/UqiDkrJZfvUo7zSYyaaKhB
- Bản trình bày Cách tính KPI mới từ T11 (21/11): https://claude.ai/artifact/6MFU4zcWD3frTzXbV3KFWh
- Bốn kiểu giao diện KPI (demo 22/10): https://claude.ai/artifact/S35dXvGWZFSHA6UFSh4bb6
- Giới thiệu Nhà máy Carbon Billiards: https://claude.ai/artifact/63EC8tT6gTTMLfKccyjUEQ
- Nhà máy Carbon Billiards 3D: https://claude.ai/artifact/DDeNNhgicGzDcTmNgnEi5Y
- Âm thanh và giọng nói: https://claude.ai/artifact/ALKtCTRUzjSCtnWRMfACza
- Giao diện KPI Carbon (bản đầu, 27/08): https://claude.ai/artifact/EaecfHxMqfF4YKiCs7xeBZ
- Các artifact Thiên Cơ Các, bóng đá, banner thuộc dự án khác. Muốn xem đủ danh sách: dùng Artifact `action: "list"`.

## Kết nối (MCP) phiên trước đã dùng
- **Google Drive**: `search_files`, `download_file_content`, `create_file`, `get_file_permissions`.
- **GitHub**: `mcp__github__*`.
- **Claude Code Remote**: `create_session` (mở phiên mới), `send_later`, `read_documentation`.
- **Artifact**: đăng trang bản đồ, demo.
- Kết nối gắn với tài khoản claude.ai và có thể khác giữa các phiên. Thiếu cái nào thì tra `read_documentation` (connectors.add).

## Skill, vai chuyên gia, plugin (chi tiết ở [[Công cụ Claude]])
- Skill trong repo `.claude/skills/` (tự nạp): `impeccable`, `taste-skill`, `redesign-skill`, `minimalist-skill`, `brutalist-skill`, `soft-skill`.
- Vai chuyên gia `.claude/agents/` (Agency Agents): `bao-mat-ma-ai`, `bao-mat-ung-dung`, `quan-ly-van-hanh`, `kiem-tra-de-dung`, `dong-vai-nguoi-dung`, `soat-giao-dien-cuoi`, `nhac-nho-dong-vien`, `thiet-ke-dao-tao`, `hoi-nhap-nhan-su`. Ví dụ: ngày 22/10 dùng `hoi-nhap-nhan-su` + `thiet-ke-dao-tao` cho [[KPI Kỹ năng]].
- Plugin khai báo trong `.claude/settings.json`: ponytail, claude-mem, task-observer, claude-code-setup. Trên phiên đám mây thường không tải được.
- Skill có sẵn của Claude hay dùng: `artifact-design` (trước khi viết trang Artifact).
- (29/11 bổ sung) Skill có sẵn khác đã / hay dùng: `anthropic-skills:xlsx` (file Excel SKU còn thiếu, báo cáo), `anthropic-skills:pptx` (PPT), `anthropic-skills:pdf` (đọc / tạo PDF – xem [[Đọc PDF ít tốn token]]), `dataviz` (khi vẽ biểu đồ), `code-review`, `simplify`, `security-review`.
- Repo / công cụ ngoài đã dùng hoặc đã xem:
  - **Agent-Reach** (repo thu thập dữ liệu mạng xã hội, chủ dự án gợi ý 28/11): cần đăng nhập Instagram → KHÔNG dùng (không dùng tài khoản của chủ dự án); thay bằng **yt-dlp** (`pip install yt-dlp`, tải reel công khai không cần đăng nhập) + ffmpeg cắt khung hình.
  - **Agency Agents** (nguồn 9 vai chuyên gia `.claude/agents/`, giấy phép `.claude/LICENSE-agency-agents`, nguồn ghi ở `.claude/AGENTS-NGUON.md`).
  - Repo nhánh khác của chủ dự án: Thiên Cơ Các (`claude/happy-brown-lttkz3`), Trợ lý KPI qua Zalo (`claude/awesome-heisenberg-iulbd6`) – cùng repo `githubforclaude160695`.
- Kết nối có trong tài khoản nhưng CHƯA dùng cho web KPI: Gmail, Google Calendar, Canva, Figma, Adobe, Lovable, Make, HubSpot, Bitly… – chỉ dùng khi chủ dự án yêu cầu.
- Giới hạn đã gặp 28/11: phiên tạo từ phiên khác quá nhiều đời (lineage 8) thì KHÔNG đặt lịch hẹn / tạo phiên con được – chủ dự án phải tự mở phiên mới.

## Thư viện / cảm hứng giao diện (tìm hiểu 01/12, chưa dùng)
- **21st.dev** – 12.000+ component React + Tailwind + shadcn (copy vào repo qua CLI `npx @21st-dev/cli`, có MCP cho Claude Code); miễn phí 2 lần copy / ngày, thành viên trả phí không giới hạn. Web KPI là HTML + JS thuần (Apps Script, không React) → chỉ lấy ý tưởng / chuyển tay.
- **curated.design** – ~2.900 website thật cắt thành "section" + template Framer; có MCP cho Claude Code; free 2 lần mở khóa, Pro 9 USD/tháng. Hợp để lấy bố cục.
- **recent.design** – thư viện ảnh cảm hứng (web, giao diện, nhận diện, chuyển động, poster), không có code.
- **originkit.dev** – 873 component hoạt ảnh (nền 317, tương tác, chữ, loader, con trỏ, gallery…); Free 3 copy / ngày, Pro 79 USD/năm, Ultimate 99 USD/năm.
- **threeui.com** – component Three.js / WebGL (nền 3D, hero, chữ động, landing page) – gần nhất với web KPI (đã dùng three.js cho mô hình gậy, sơ đồ nhà máy 3D). Nhiều mục ghi "extracted from" website khác → kiểm bản quyền trước khi dùng.
- **Replica skill** (tìm hiểu 01/12, chưa cài): (1) `albertirgi/replica` – dựng lại giao diện từ website / ảnh / video rồi chấm điểm giống (bố cục, kiểu, điểm ảnh, chuyển động; mức faithful ≥ 95/95/85/90), cần Node 20 + Chromium, MIT, ~140 sao; (2) `Jakeschincariol/replica-skill` – 11 skill làm lại TÍNH NĂNG một app (recon → build → test → deploy, "clean-room"), Python thuần, MIT, ~11k sao. Cả hai: tài sản / chữ / logo của trang gốc thuộc chủ trang.

## Công cụ trong máy ảo (phiên đám mây)
- Playwright + Chromium có sẵn: `require('/opt/node22/lib/node_modules/playwright')`. Không chạy `playwright install`.
- 3D: `npm pack three@0.160.0` vào scratchpad, đặt `THREE=$S/three/package`; Chromium chạy `--use-gl=swiftshader` (chậm).
- Python: Pillow, numpy, openpyxl có sẵn; ffmpeg đủ codec lấy từ pip `imageio-ffmpeg`.
- Tải trang ngoài qua proxy: Chromium không tin CA của proxy, nên dùng `curl` hoặc Node `fetch` (NODE_USE_ENV_PROXY=1).
- (08/11) **KPI - Nhân sự ngoài sản xuất (hồ sơ)** – Google Sheet trong Drive chủ dự án, mã `1wmavTqA4C_yjR-Zl1RaqaEKuCSeV2aEu__jXeWbrUuw` (`NS_CC_FILE_NGOAI`): bản gốc danh sách 6 bộ phận ngoài SX (87 người), cột BoPhan, Nhom, MaNV, HoTen, ChucDanh, NgayVaoLam, NgayChinhThuc, PhepConLai, TrangThai, GhiChu. Thay file 03/11 `1KAbgfq0…`. Web: Nhân sự › Bộ phận ngoài sản xuất › "Cập nhật từ file". – [[KPI Quy trình sản xuất]]
- (15/11) **Qoder** (AI trên máy chủ dự án) – làm việc nhỏ theo `kpi-app/HUONG-DAN-QODER.md` (lời dặn dán sẵn, các bước gửi file cho Claude gộp). Phiên đám mây không điều khiển trực tiếp được Qoder.

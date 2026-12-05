# KPI Hàng lẻ + POD – tem QR (05-12)

Liên quan: [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]] · [[Quyết định – Đơn hàng]] · [[Nhật ký thay đổi]] · [[Lần dán lên Apps Script]]

## Yêu cầu (chủ dự án 05/12)
- Làn đơn lẻ + POD có người riêng: **Lâm C160 (PP In UV) → Thắng C477 (PP Hoàn thiện) → Linh C191 (PP Đóng gói)** → gửi khách. Đơn tăng đột biến, thiếu nguyên liệu → trễ; mỗi đơn 1 cây 1 mã; hỏng làm lại khó theo; hàng lên Đóng gói còn chờ lâu mới xuất. Sheet 05/12: ~360/381 dòng lẻ không có số nào sau UV.
- Chốt: tab riêng, **chỉ 3 người + chủ dự án** (ổn mới mở BĐH); theo dõi **UV → HT → ĐG → Đã gửi**; **web tự ghi ngược Sheet** (không nhập tay cột UV / HT / ĐG hàng lẻ nữa); **làm QR trước**; 3 tab kênh (Thường · Custom · POD) card theo **ngày đặt**, chỉ cây chưa sang công đoạn; tab trạng thái card theo **ngày nhận**; quét hiện **mã đơn + SKU + yêu cầu custom**. Chuyên gia product-manager góp ý: nhật ký theo từng cây, chỉ bên NHẬN bấm, Hỏng → làm lại giữ hạn, giám sát theo thời gian nằm.

## Cách làm
- Máy chủ `tests/hang-le/hang-le.gs` (nối cuối Code.gs qua `va-hang-le.py`): sheet **HangLeTheoDoi** (CSDL KPI, tự tạo): Luc · Id · Tab · MaDon · Ten · Sku · Cay (k/n) · HanhDong (NHAN / GUI / HONG / SUA) · BoPhan · VeCD · Nguoi · HoTen · GhiChu · VanDon. Mã cây = FNV(tab|mã đơn|tên) base36 + "-k". `layHangLe` (trạng thái suy từ Sheet nếu chưa quét, rồi nhật ký đè lên; Đã gửi giữ 7 ngày), `hlQuet(ids, cheDo, opt)` (khóa ghi, báo trùng / nhảy bước, ghi ngược Sheet: UV / HT / DG = số cây đã tới, Hàng đi = số đã gửi – chỉ tăng, bỏ ô công thức, kiểm tên dòng). Quyền `HL_NGUOI` = C160 UV · C477 HT · C191 DG + chủ sở hữu.
- Web `tests/hang-le/hl-web.js` (mảnh QuyTrinh.html) + mục vá 62 `va-hang-le-web.py` (tab `hl` "Hàng lẻ + POD", `hlCoXem`, `vHL`, `hlLinkDoc` đọc `?hl=` bằng `google.script.url.getLocation` sau đăng nhập). Dải số giám sát (Chưa in · Đã in · Đang HT · ĐG đã nhận · Gửi hôm nay · Trễ hạn · Làm lại · ĐG chờ gửi > 24 giờ); chế độ Nhận / Gửi khách (Linh + chủ) / Hỏng → làm lại; tìm mã đơn / SKU; card màu (xanh / vàng còn ≤ 1 ngày / đỏ trễ), "lâu nhất …".
- Quét: 📷 camera trong web (html5-qrcode 2.3.8 cdnjs) – **có thể bị Google chặn camera trong khung web → thử trên điện thoại thật**; dự phòng: camera điện thoại / Zalo mở link tem; súng quét / gõ mã hoặc số cuối mã đơn. Tem: qrcode-generator 1.4.4, A4 3 cột, 36 mm; gậy 2 khúc 2 tem (GẬY + CHUÔI), ngọn / chuôi / nối / gậy 1 khúc lẻ 1 tem; tem có mã đơn, SKU, custom, kênh, hạn, k/n.
- Kiểm thử `tests/hang-le-web.js` 18/18 (QR_LIB = thư mục thư viện tải sẵn khi không mạng).

## 06/12 – bổ sung
- Dòng gửi đủ → tô xanh trên Sheet đơn; mã đơn gửi đủ mọi cây → tự chuyển sang tab HT-<năm> (chép theo tên cột, cột 0 = mã đơn, tô xanh) rồi xóa khỏi tab kênh (chủ dự án: "đổi màu dòng để Kim Loan dễ thấy và chuyển sang HT-2026"). Không chuyển nếu đơn có dòng tạm dừng / dòng Sheet vừa đổi tên (báo để Kim Loan chuyển tay).
- Người không có tab quét tem (link) → `hlXem` xem thông tin (chỉ xem).
- Hướng dẫn gửi các thành viên: `kpi-app/thong-bao/Huong-dan-quy-trinh-hang-le-POD-tem-QR.pdf`.

## Chờ / để sau
- Thử camera trong web trên điện thoại thật (Android Chrome / iPhone Safari).
- Mở cho ban điều hành khi chủ dự án thấy ổn. Báo cáo tỷ lệ hỏng theo công đoạn, nhắc 8h / 15h – giai đoạn 2.

## 06/12 – người quét thay, vùng khóa Sheet thật, sổ Đóng gói
- Người quét thay: mặc định 3 TP (C083 UV, C043 HT, C069 DG) + ban điều hành thêm / bỏ ở nút 👥 (Script Properties `HL_THAY`). Hàm `hlBpCua_` dùng cho mọi chỗ kiểm quyền; web nhận `ME.hlBp`.
- Sheet thật (🔎 06/12): WEB LẺ ĐƠN THƯỜNG khóa J:J, POD-A.BÁCH khóa A:H → ghi số được, KHÔNG tự chuyển HT (web báo chuyển tay, dòng vẫn tô xanh từ cột sau vùng khóa). Mở khóa: chủ Sheet thêm email chạy web vào quyền sửa vùng khóa.
- Sổ sản lượng Đóng gói theo pcs cho Tuyết Anh: tab riêng `sldg` (mục 63) – xem [[Nhật ký thay đổi]] 06/12.


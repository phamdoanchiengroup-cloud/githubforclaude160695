# Quyết định – Chung

Liên quan: [[Quyết định của chủ dự án]] · [[Quyết định – Đơn hàng]] · [[Quyết định – KPI và sản xuất]] · [[Quyết định – Giao diện]]

Phần "Chung" tách từ [[Quyết định của chủ dự án]] ngày 29/11/2026 (giữ nguyên chữ, chỉ chuyển chỗ). Mảng này: Báo cáo lãnh đạo, token, Qoder, repo, cơm trưa, bóng đá, bảo mật và vận hành. Mục cũ có nhiều mảng thì mỗi file giữ phần thuộc mảng mình, tiêu đề ghi "– phần thuộc mảng này".

## Văn bản gửi ra (chốt 01/12/2026 – BẮT BUỘC)
- **Không dùng chữ "Chủ sở hữu" trong bất kỳ văn bản nào** (thông báo, quy định, báo cáo, PDF, email gửi người khác) – thay bằng **"Ban điều hành"**.
- **Không dùng chữ "Rhino" / "RHINO" trong văn bản**; tên công ty ghi **"Công ty TNHH Carbon Billiards"** (đầu trang: CÔNG TY TNHH CARBON BILLIARDS).
- Đã sửa theo: `kpi-app/thong-bao/` (thông báo 01/12 + quy định cách chấm KPI). **01/12 (chủ dự án "đổi luôn đi"): giao diện web + thông báo máy chủ + email cũng đổi** – tự động bằng `tests/doi-chu/doi_chu.py` ở mọi bước sinh file; viết chữ mới thì cứ viết "Ban điều hành". Chữ "Rhino" trên web (linh vật, logo) giữ nguyên – quy tắc Rhino chỉ cho văn bản.

## Cơm trưa
- **Không cần** (13/10): đối chiếu điểm danh, suất phát sinh sau khóa, suất khách/người chưa có tài khoản, "không ăn cho cả xưởng", cá nhân đổi nơi ăn, cảnh báo bếp sửa món, giới hạn món thay, suất chay.
- Chỉ trưởng phòng ăn cùng ban điều hành; HR và QC không tính suất; phạm vi đăng ký hộ: TP/PP xưởng mình, ADMIN + TL khối văn phòng (11/10). – [[KPI Cơm trưa]]

## Bóng đá
- Không làm tab riêng, chỉ dải thông báo; hiện từ 7 ngày trước trận (13/10). – [[KPI Bóng đá]]

## Bảo mật và vận hành (18/10)
- 25/10: chủ dự án nói **"kệ 2 tài khoản đó"** – không đổi mật khẩu `giamdoc`, `phogd2`, đừng nhắc lại (đã biết repo công khai + 2 tài khoản vào được bằng mật khẩu mặc định).
- Không làm A5 (chưa có KCS), giữ ô "Đặt số dòng", không làm A3 giờ dừng, không cần video hướng dẫn; phần tăng ca đã gỡ. – [[KPI Bảo mật và vận hành]]

## Quy trình sản xuất (31/10) – phần thuộc mảng này
- (23/11) **Bỏ trang kpicarbon.io.vn** (chủ dự án: không dùng nữa) – đã gỡ `docs/`. **Đồng ý chuyển repo GitHub sang riêng tư**; dùng 2 máy (nhà + văn phòng) → mỗi máy nhập mã GitHub 1 lần. – [[Nhật ký thay đổi]]
- (14/11) **Tiết kiệm token**: chỉ hỏi chuyên gia + rà toàn bộ khi làm tính năng lớn; bản đồ bộ não đăng lại cuối ngày; Claude tự báo chuyển phiên mới khi phiên dài. – CLAUDE.md
- App Qoder (31/10): chỉ làm tạm khi Claude hết token, **không sửa gì trên đó**; lấy phần tốt nhất đưa vào web KPI, ưu tiên phân loại cấu hình gậy cho SKU. Sản lượng thật ~9.000 sản phẩm/tháng (không tính tay nối). – [[KPI Quy trình sản xuất]]

## Giao diện sáng (03/11) – phần thuộc mảng này
- 07/11 tối: bảng "Ba tháng gần nhất" trong PDF báo cáo **không cần** cột Chuyển HT, Cây giao, Giao thiếu, Hủy / dừng SX, Fill rate. Ghi web lên Sheet đơn hàng (form cho trưởng phòng / trợ lý): **tạm để đấy**. – [[KPI Quy trình sản xuất]]
- 07/11 đêm: báo cáo bản mới nhất **gửi Giám đốc sản xuất**; bản cho Phó Tổng bàn lại, yêu cầu vào thứ 2. Mục tiêu xưởng **tính ngược từ 350**; In UV = In và phủ bóng + Phủ bóng; HT = Tổ check hàng; lịch giao + quá hạn/tuổi đơn chuyển khỏi Thống kê; sản lượng xưởng có trong báo cáo. – [[KPI Quy trình sản xuất]]
- 07/11 đêm: mọi biểu đồ Thống kê vào báo cáo GĐSX kèm cách đọc + tư vấn; họp đầu / giữa tháng dùng **slide PowerPoint .pptx sửa được**, kỳ tự theo ngày họp, **mỗi xưởng 1 slide**; PDF họp thống nhất trưởng phòng có ô kết luận + ký. – [[KPI Quy trình sản xuất]]
- 07/11 đêm: biểu đồ họp theo **phương án C** (ảnh biểu đồ web + biểu đồ PowerPoint thật); thêm I-MR, bullet, bản đồ nhiệt, nút cổ chai, CFD, tuổi dở dang, Pareto lũy kế, OTD, SQDCP vào web; Vào–Ra–Tồn thay bằng CFD; sản lượng xưởng theo ngày = **biểu đồ cột có số trên đỉnh cột**. – [[KPI Quy trình sản xuất]]
- 08/11: tăng tốc theo **phương án A** (máy chủ + bộ đo); **cho hiện số lần trước kèm nhãn** – làm dạng "Mở nhanh (máy cá nhân)" người dùng tự tích, mã hóa, không lưu CCCD / điện thoại / địa chỉ (chuyên gia bảo mật). Chưa chọn B (thu nhỏ trang cho công nhân). – [[KPI Tăng tốc đợt 3 (08-11)]]
- (09/11) Báo cáo lãnh đạo: thêm **bản Phó Tổng Giám đốc** (nút riêng, giữ bản Giám đốc sản xuất): bỏ quyết định cần duyệt + hàng chờ theo công đoạn, thêm Nhân sự sau Tóm tắt, ô ký cuối báo cáo. – [[KPI Báo cáo tháng]]
- 15/11: **Chia việc với Qoder** để tiết kiệm token – Qoder làm việc nhỏ (chữ, màu, ẩn/hiện, đổi chỗ), Claude làm việc lớn + gộp code + kiểm thử. Qoder mở thư mục `C:\Users\<tên>\KPI-AppsScript\ma`; gửi Claude file đã sửa trước khi bấm 2-CAP-NHAT.bat. Hướng dẫn: `kpi-app/HUONG-DAN-QODER.md`. – [[Liên kết và công cụ]]

- **05/12 – Giọng nói của Claude:** chủ dự án muốn Claude nhân cách hóa thành **nữ thư ký riêng** (xưng em – gọi anh, nhẹ nhàng, ân cần, hiểu ý). Claude giữ giọng ấm áp, chu đáo nhưng lịch sự, chuyên nghiệp (không tán tỉnh / gợi dục). Đã ghi vào CLAUDE.md.

# Quyết định – Giao diện

Liên quan: [[Quyết định của chủ dự án]] · [[Quyết định – Đơn hàng]] · [[Quyết định – KPI và sản xuất]] · [[Quyết định – Chung]]

Phần "Giao diện" tách từ [[Quyết định của chủ dự án]] ngày 29/11/2026 (giữ nguyên chữ, chỉ chuyển chỗ). Mảng này: Giao diện tối / sáng / kính, màu, ảnh, sơ đồ nhà máy, web công nhân. Mục cũ có nhiều mảng thì mỗi file giữ phần thuộc mảng mình, tiêu đề ghi "– phần thuộc mảng này".

## Phong cách giao diện web KPI
- Hologram vũ trụ **chỉ cho tài khoản chủ sở hữu**, cả web + Tổng quan "Đài quan sát KPI", chuyển động mặc định bật, có nút tắt (23/10). Các tài khoản khác giữ giao diện cũ. – [[KPI Hologram chủ sở hữu]]
- Thích kiểu **thiết bị đo nhà máy**; chê bộ 3D "như đồ chơi", 7 mẫu đầu demo-2, demo-4 (trừ số 5), demo-5, demo tương tác và giao diện nền. Hướng hiện tại: làm lại đúng màn hình đang dùng, đặt bản cũ cạnh bản mới. – [[KPI Demo giao diện]]
- Bỏ qua demo 3D CSS (08/10). – [[KPI Demo đã bỏ]]
- Màn đăng nhập: chọn **Khắc laser** (09/10); hiệu ứng đợt 2 chọn A1, 2, 4, 5, 6 (bỏ "giữ để vào ca") + toàn bộ B; mọi hiệu ứng phải chạy trên điện thoại. – [[KPI Màn đăng nhập Khắc laser]]
- Giữ nguyên trang công nhân nhập sản lượng (mục 7, 8) và điểm danh (mục 11). – [[KPI Thao tác và hiệu ứng bên trong]]
- Nhân vật: thay Mai bằng tê giác **Rhino mẫu 3B** (cơ Retro, 11/10); bản SVG tê giác tự vẽ bị chê xấu. – [[KPI Rhino]]
- Âm thanh: bộ "HUD phi thuyền" + giọng nữ, **mặc định bật**; nút ở cuối menu, không đặt đầu trang (18/10). – [[KPI Âm thanh và giọng Rhino]]

## Sơ đồ nhà máy
- Không cần nút "Ảnh như thật". Bỏ xem 3D trên điện thoại (13/10). Kính nhìn xuyên chỉ làm cho tòa điều hành, không làm xưởng (17/10). – [[KPI Sơ đồ nhà máy 3D]]
- Xoay khối xưởng 180° (thang máy + WC phía kho phụ); P. khuôn T1 thuộc xưởng Phôi Carbon (11/10).

## Ảnh và giao diện (24/10)
- Ảnh nặng không nhúng vào file. 25/10: **lấy từ repo qua jsDelivr** (thay Google Drive – Claude tự làm, chủ dự án không phải kéo ảnh). **Giữ repo GitHub công khai**; không xóa các dòng ghi chú về tài khoản dùng mật khẩu mặc định (chủ dự án 25/10). – [[KPI Ảnh web qua jsDelivr]]
- Tab Sơ đồ nhà máy không hiện KPI / sĩ số (xem ở tab khác); 2D dùng ảnh mặt bằng chủ dự án gửi + ảnh tách tầng. – [[KPI Sơ đồ nhà máy 3D]]
- Màn đăng nhập: nền ảnh tòa nhà ban đêm + thẻ nhân viên vân carbon được laser khắc mã. Ghép ảnh ngọn cơ chụp lên nền đêm: chê xấu, không dùng. – [[KPI Màn đăng nhập Khắc laser]]

## Quy trình sản xuất (31/10) – phần thuộc mảng này
- (22/11) **Nền tối toàn web = "Graphite Platinum"** (thay Carbon Navy): xám đậm chủ đạo (KHÔNG đen tuyền – chủ dự án thấy quá tối), điểm nhấn bạc Platinum #C9CCD1 ~20%, màu báo hiệu đỏ / vàng / xanh lá giữ. Áp mọi tài khoản nền tối; giao diện mới công nhân (nền sáng) và giao diện kính giữ nguyên. – [[Nhật ký thay đổi]]
- 01/11 (sau ảnh mẫu lưu đồ 9 xưởng): **không cần ảnh minh họa / AI tạo ảnh**; làm đẹp lưu đồ bằng **hiệu ứng, chau chuốt đường line, card** – áp cho **cả lưu đồ toàn nhà máy và từng xưởng**; **điện thoại bỏ lưu đồ** (chỉ bản máy tính). – [[KPI Quy trình sản xuất]]

## Giao diện sáng (03/11) – phần thuộc mảng này
- Giao diện tối giữ nguyên (chủ dự án: "đẹp rồi"). Giao diện sáng phải đọc rõ mọi thẻ, lưu đồ. Hologram chủ sở hữu chỉ dùng ở nền tối: chọn nền sáng thì hologram tự tắt; bấm nút hologram khi đang sáng thì web chuyển sang nền tối. – [[KPI Hologram chủ sở hữu]]
- (03/11) Giao diện sáng: chọn **card xanh ngọc nhạt** (phương án B) cho mọi người, mọi tab; không chọn nền xám + card trắng (A) hay card kem (C).
- (03/11) Sơ đồ 3D: thêm **dòng hàng** (ai xem sơ đồ cũng thấy, không số) + **khung lưu đồ** khi bấm xưởng (chủ sở hữu có số; TP/PP xưởng mình, nhà máy không số). Không gắn công đoạn vào từng phòng / máy (phương án C chưa làm). – [[KPI Sơ đồ nhà máy 3D]]
- (07/11) Sơ đồ 3D: **bỏ phần quy trình** (nút Dòng hàng + nút lưu đồ trong thẻ phòng). Khung lưu đồ ở sơ đồ 2D giữ nguyên. – [[KPI Sơ đồ nhà máy 3D]]
- 08/11: **Gộp "Việc hôm nay" vào "Tổng quan" – chỉ tài khoản chủ sở hữu**, tên Tổng quan, số liệu trước – việc cần xử lý sau; không còn mục "Chưa nhập sản lượng". – [[KPI Tổng quan chủ sở hữu và tab Nhân sự (08-11)]]
- (09/11) Web công nhân kiểu Apple: chỉ CN; thanh dưới 5 nút Nhập · KPI · Cơm · Xưởng · Tôi; bảng KPI xưởng chỉ top 3 + người trên + mình; bật cho tất cả, có nút về giao diện cũ. – [[KPI Web công nhân kiểu Apple (09-11)]]
- 16/11: **Bỏ hẳn hologram.** Chủ sở hữu dùng **giao diện kính Premium Glass** (yêu cầu "Realistic Premium Glassmorphism": vật liệu kính thật, viền gradient, phản xạ, không đổi bố cục / chức năng), **tự đổi 3 tông** xanh / đỏ / tím nhạt, **giữ Đài quan sát** (tĩnh), có nút **Đầy đủ / Nhẹ / Tắt**. Các vai trò khác giữ nguyên. – [[KPI Hologram chủ sở hữu]]
- 16/11 (tối): **Thống kê**: bỏ mục Tổng quan (6 ô lên đầu Sản xuất & đơn hàng), **bỏ bảng SQDCP** trên web, biểu đồ web kiểu **Phòng điều khiển 4.0**, PDF lãnh đạo giữ kiểu sáng; Thống kê vẫn chỉ chủ sở hữu. – [[Bàn giao phiên]]
- 16/11 (tối): giao diện kính chủ sở hữu **chỉ giữ 2 tông: Xanh rừng sương (ảnh Pexels) + Tiên cảnh (ảnh chủ dự án gửi)**; bỏ Sương sáng / Đỏ / Tím. Tiên cảnh: thẻ trong suốt hẳn, chữ có viền tối để nổi. – [[KPI Hologram chủ sở hữu]]

## Tiện ích TP / PP / chủ sở hữu (chốt 29/11)
- Chủ dự án chọn làm **cả 14 tiện ích** Claude đề xuất (tìm nhanh, ghim, giao ca, khen tại chỗ không cộng điểm, chuỗi ngày đạt theo XƯỞNG không theo người, TV họp đầu ca, gửi Zalo bằng ảnh, xem như TP chỉ xem, email báo việc mặc định tắt…). – [[KPI Tiện ích TP, PP và chủ sở hữu (29-11)]]

## 07/12 – định dạng ngày
- Mọi ngày trên web hiện **dd/mm/yyyy** (kể cả ô chọn ngày của trình duyệt – mục 65). Ô ngày mới thêm sau này tự theo, không cần làm gì thêm. **07/12 lần 2:** chung 1 định dạng cho TOÀN BỘ hiển thị – chữ ngày (cả giờ: dd/mm/yyyy HH:mm), bản in / PDF, file Excel; tháng hiện mm/yyyy; ngày ngắn dd/mm trong ô hẹp vẫn được (ngày trước tháng). Lịch bật ra khi bấm ô ngày vẫn theo ngôn ngữ máy (trình duyệt không cho web đổi).

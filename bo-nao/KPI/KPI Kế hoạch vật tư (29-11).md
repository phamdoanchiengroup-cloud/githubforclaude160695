# KPI Kế hoạch vật tư (29-11)

Liên quan: [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]] · [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] · [[KPI Nghiên cứu MES, BOM và chỉ số xưởng (14-11)]] · [[Nhật ký thay đổi]]

## Yêu cầu (chủ dự án 29/11)
Sau khi hỏi "có cấu hình chuôi ngọn phíp tip chính xác thì tính được gì": chủ dự án quan tâm **số lượng từng loại chuôi, ngọn, ren, tip, phíp; công việc từng xưởng; số dòng gậy cần làm; trung bình hằng tháng; thống kê hao hụt** để phục vụ sản xuất.

Chủ dự án chốt (hỏi gộp 1 lần):
- Nguồn: **cả 3** – đơn đang mở (còn thiếu), đơn đã hoàn tất (tab HT), đơn mới vào theo tháng.
- Hao hụt: **hỏng làm bù** (cột HỎNG Sheet đơn) – làm ngay; **vật tư xuất kho so định mức – làm sau** (chưa có số xuất kho, định mức vật tư).
- Vị trí: **tab riêng "Kế hoạch vật tư"**; xem: chủ sở hữu, GĐSX (ban điều hành = vai ADMIN), trưởng phòng các xưởng (vai TP).
- Tên loại theo đúng danh mục Cấu hình gậy. **Phíp mika là 1 khối nguyên (ferrule + tenon) → gọi "Mika 5/7" (trên 5 ly, dưới 7 ly); bỏ "Mika 7 ly".**
- Chia bộ phận theo đề xuất: Phôi → chuôi + ngọn · Taro → ren · Làm đầu / Tip → tip + phíp · Sơn, In UV, Hoàn thiện, Đóng gói → số cây theo dòng gậy.

## Đã làm (29/11)
- Máy chủ `tests/ke-hoach-vat-tu/khvt.gs` → `layMucDongGay(token)` (quyền như Đơn hàng: ADMIN + TP): 5 mục của bản Cấu hình gậy **hiệu lực** mỗi dòng, không kèm số đo.
- `layDonHoanThien` gửi thêm cột dòng / kiểu / mã chuôi, ngọn, tip, ren + `hong` ("PHOI:2;SON:1"); bộ nhớ đệm HT đổi `DH_HT_v3`.
- Giao diện `tests/ke-hoach-vat-tu/khvt-web.js` (ghép vào mảnh QuyTrinh.html trong `quy-trinh/va-quy-trinh-web.py`), tab `khvt` (mục vá 59, `va-khvt-web.py`). 4 mục:
  1. **Cần làm**: còn thiếu / trễ / chưa vào bộ phận đầu theo từng loại chuôi · ngọn (nhóm chất liệu, có tổng) · ren · phíp · tip + bảng theo dòng gậy (nhóm gậy đánh / nhảy / phá…).
  2. **Việc từng bộ phận**: 7 bộ phận (Phôi → Đóng gói), dùng `dhCon` như tab Đơn hàng.
  3. **Theo tháng**: 7 tháng, TB 6 tháng trọn, xu hướng 3 tháng gần vs 3 tháng trước; chọn "Đơn mới vào" (theo ngày đặt trong mã đơn) / "Đã hoàn tất" (tab HT theo tháng hạn) × chuôi / ngọn / ren / phíp / tip / dòng gậy.
  4. **Hao hụt**: hỏng theo bộ phận (đơn mở: hỏng ÷ (đã qua + hỏng); HT 6 tháng: hỏng ÷ cây đặt qua bộ phận), theo loại, theo tháng.
- Lấy 5 mục: bản Cấu hình gậy đã duyệt trước, mục trống lấy theo phân loại SKU (đánh dấu "· SKU"). Phíp mặc định: gậy phá / nhảy / phá nhảy Bakelite dark navy, còn lại Mika 5/7. Gậy nhảy / phá nhảy 3 khúc tính 2 bộ ren.
- `CG_PHIP0` = Mika 5/7 + 3 bakelite. Bản cấu hình cũ ghi "Mika 5 ly" vẫn hiện ở ô chọn (đã ẩn khỏi danh mục); tab Kế hoạch vật tư tự đọc là Mika 5/7.
- Kiểm thử: `tests/khvt-web.js` 17/17 (mới), cau-hinh-gay 63/63, cau-hinh-gay-web 60/60, don-hang 148/150 (2 lỗi có sẵn), quy-trinh-web 20 lỗi giống hệt bản trước khi sửa.

## Hạn chế / làm sau
- Tab HT-2026: cột "Hỏng cần làm bù" sau Tip có 1.622 ô ghi "1" (bản chụp dh.json) → hỏng Tip HT 6 tháng 2.791 = 15% – có thể là ô đánh dấu, chờ chủ dự án xác nhận; cột hỏng sau Sơn nhiều ô ghi ngày (web bỏ qua).
- Đã sửa theo code-reviewer (29/11): tạm dừng, hạn đơn lẻ, mẫu số tỷ lệ hỏng, số cây không xếp tháng, gộp nhóm chất liệu.
- Bản xem thử 29/11: 0% số cây có cấu hình 5 mục đã duyệt → toàn bộ đang theo SKU; khi nhân viên nhập 53 dòng sẽ đúng tên danh mục.
- Phôi hỏng của gậy 2 khúc chưa tách chuôi / ngọn (Sheet chỉ 1 cột hỏng Phôi) → ghi theo dòng gậy.
- Vật tư xuất kho so định mức: cần định mức vật tư từng loại + số xuất kho tháng.

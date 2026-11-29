# Từ điển nhà máy

Liên quan: [[00 Mục lục]] · [[KPI Quy trình sản xuất]] · [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] · [[Quyết định của chủ dự án]]

Tên gọi trong xưởng / trên web để phiên sau hiểu đúng câu chủ dự án hỏi. Thêm từ mới khi gặp.

## Người và quyền
- **Chủ dự án = `chienpham`, C056, Phó GĐ sản xuất** (chủ sở hữu web). Ban điều hành: **C019** Giám đốc · **C056**, **C077** Phó GĐ sản xuất · **C067** chị Kim Loan.
- **Người duyệt đơn / hủy / tạm dừng**: C019, C056, C067 (+ chủ sở hữu). **Chỉ chủ sở hữu**: ⚙ Cài đặt, chia làn, Báo cáo lãnh đạo, khóa cột Sheet.
- **Order-Flow** = tab web dành cho Bán hàng + ban điều hành (trước tên "Đơn bán hàng", đổi 22/11); khác với **app ORDER·FLOW** riêng chạy trong Sheet đơn (không sửa).
- **BH** = tài khoản Bán hàng (Kinh doanh / Marketing), tên đăng nhập = mã NV; chỉ thấy tab Đơn hàng của tôi.
- **TP / PP** = trưởng / phó phòng (xưởng), **CN** = công nhân, **TBP** = trưởng bộ phận ngoài SX.

## Đơn hàng
- **Sheet đơn / "Trạng thái đơn hàng"**: mỗi kênh một tab. **Kênh**: DEALER · KHO · OEM · A ĐÔNG · WEB LẺ ĐƠN THƯỜNG · WEB LẺ CUSTOM · POD-A.BÁCH · POD-ECOMSTONE.
- **ĐƠN ƯU TIÊN** = bản chép mã ưu tiên của tab KHO – KHÔNG cộng lần 2. **Hàng ưu tiên** chỉ là mã trong tab này.
- **TRỄ HẠN** = tab tên hàng đang trễ (dòng khớp tên → bậc 1). **HT-2026** = đơn đã hoàn thiện (đã giao đủ).
- **Đã trả khách** = cột HÀNG ĐI – ĐÃ TRẢ KHÁCH (khách đã lấy); **Tồn kho + ĐG** = cột Hàng còn lại trong kho và đóng gói (sẵn, đi được ngay); **Có thể giao** ≈ hai cột cộng lại.
- **Còn thiếu** = cột SX CÒN THIẾU – mọi ngày dự kiến tính trên số này.
- **Hạn mới** = deadline đặt lại khi đơn trễ; trễ > 30 ngày chưa có hạn mới thì không xếp lịch.
- **Hạn ngầm** đơn lẻ = ngày đặt (trong mã đơn) + 7 ngày làm (thường) / 10 (POD) / 15 (custom).
- **⏱ Hạn riêng** = mục tiêu nội bộ cho 1 mã trong đơn (sớm hơn deadline), lưu trên web, không đổi hạn khách; mã có hạn riêng lên nhóm ưu tiên trong làn.
- **★ ưu tiên** = gắn trên web (cả đơn); **đề nghị ưu tiên** = Bán hàng xin, ban điều hành duyệt.
- **Hủy / bớt / tạm dừng** = lớp trên web (Sheet "CSDL Đơn hàng (web)"), Sheet đơn không đổi.
- **5 làn**: Lẻ + POD · Dealer · Kho · OEM · A Đông (mặc định 10·20·50·5·15, chủ sở hữu chỉnh ở ⚙).
- **Kín lịch** = ngày nhà máy xong hết hàng hiện có + 6 ngày làm; **Hẹn khách an toàn** = xong khi xếp cuối làn + 6 ngày làm; **Dự kiến xong (Bán hàng)** = + 2 ngày làm.
- **Ngày làm** = thứ 2 – thứ 7, trừ chủ nhật và ngày lễ / nghỉ ở ⚙ (có "làm bù").

## Sản xuất
- **Bộ phận / công đoạn** (mã trên web): Phôi chuôi `PHOI_C` · Phôi ngọn `PHOI_N` · Sơn `SON` · Taro `TARO` · UV `UV` · Hoàn thiện `HT` · Làm đầu `TIP` · Đóng gói `DG`.
- **Luồng**: chuôi = Phôi chuôi → Sơn → UV → Hoàn thiện; ngọn = Phôi ngọn → Taro → Hoàn thiện → Làm đầu → Hoàn thiện; rồi Đóng gói. **Gậy 1 khúc**: Phôi → Sơn → UV → Hoàn thiện → Làm đầu.
- **BTP** = bán thành phẩm (hàng đã qua một số bộ phận). **Hàng nối** (`NOI`) và **phụ kiện** (`PK`) không tính vào công suất đơn.
- **Công suất** chung 300 sp/ngày (⚙); công suất từng bộ phận dùng cho **hạn chuẩn** (Phôi chuôi 250, Phôi ngọn 350, còn lại 310).
- Nhóm sản phẩm khi sắp bảng: gậy đánh / nhảy / phá; chuôi / chuôi nhảy / ngọn; full carbon → mix → glassfiber.

## Công cụ
- **2-CAP-NHAT.bat** = cập nhật web bằng clasp trên máy chủ dự án. **Qoder** = AI trên máy chủ dự án làm việc nhỏ.
- **Sheet cầu nối** = bản IMPORTRANGE chỉ đọc để Claude lấy số thật ([[Liên kết và công cụ]]).

## Mã bán thành phẩm chuôi / ngọn (chủ dự án giải thích 29/11)
- **Mã chuôi** `Vật liệu/Ø đáy/Ø đầu/dài/oz` – vd. `Mix carbon/30.8/20.9/736/14.0-14.2`: Ø đáy chuôi 30.8 (RHI dùng 30.8) hoặc 31.3; Ø đầu 20.9 (bọc da) / 21.3 (tay trơn); dài 736 (Glass 740 = 1480/2, 725 = 1450/2; nhảy 280-150, 330-130… = khúc trên – đuôi rời); **14.0-14.2 = khối lượng phôi chuôi (oz) khi xưởng Phôi thô giao sang Sơn**. "nối 4''/6''/8''" = tay nối.
- **Mã ngọn** `Vật liệu/kiểu côn/Ø tip/Ø cổ/dài[/đạn 17/collar]`: ngọn chia 2 đoạn – từ cổ Ø21.5 lên giữa là **côn**, từ giữa lên đỉnh là côn (**COCO = conical taper**) hoặc trụ (**CYCO = protaper**, "cylinder-conical"); **SJR1 / SJR2** = ngọn gậy nhảy; **G** = ngọn glassfiber 12.5; 1480-2 / 1450-2 = ngọn glass 740 / 725.
- **Đạn (cục nặng ngọn)**: ốc ren hoặc cục kim loại trong lõi ngọn để tăng khối lượng + chỉnh cân bằng. 3 kiểu: **ở 170 mm** tính từ cổ Ø21.5 lên ("đạn 17", chỉ 1 số mã bán thành phẩm) · **gắn vào cục POM ở cổ ngọn**, cách cổ 45–50 mm · **không có** – tăng khối lượng bằng foam tỷ trọng cao.
- **POM / Bakelite** ở cổ ngọn = vật liệu lắp vào cổ để taro ren cái. Đa số **POM**; **Bakelite** chỉ dòng gậy + ngọn **MUST** và vài dòng dealer / OEM đặc biệt.


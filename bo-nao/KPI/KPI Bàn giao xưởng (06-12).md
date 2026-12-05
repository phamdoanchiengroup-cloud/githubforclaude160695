# KPI Bàn giao xưởng (06-12)

Liên quan: [[00 Mục lục]] · [[KPI Hàng lẻ + POD – tem QR (05-12)]] · [[Quyết định – Đơn hàng]] · [[Nhật ký thay đổi]]

## Chủ dự án chốt 06/12
- Kênh Dealer / Kho / Nội địa / OEM: xưởng bàn giao theo **mã sản phẩm + số lượng**; luôn làm dư để bù hỏng / xếp đơn sau → bản bàn giao chỉ để nắm số lượng giữa các xưởng, **chưa nối trạng thái đơn**.
- Riêng **Dealer: Hoàn thiện giao Đóng gói ghi mã đơn** từng dòng (web bắt buộc).
- Hàng lẻ + POD vẫn dùng tem QR ([[KPI Hàng lẻ + POD – tem QR (05-12)]]).

## Đã làm (tab `bgx`, mục 64)
- Ai dùng: TP / PP của xưởng (phiếu liên quan xưởng mình, lập phiếu chỉ cho xưởng mình) + ban điều hành (mọi xưởng, có ô chọn xưởng). Công nhân không thấy.
- Loại phiếu: Giao xưởng sau (mặc định xưởng kế tiếp theo `DH_XUONG_TT`) · Trả lại xưởng trước · Hỏng / phế (ghi nhận ngay).
- Mã SP gợi ý từ đơn đang mở của kênh (SKU, không có thì tên hàng); gõ mã khác vẫn lưu nhưng gắn cờ ⚑ mã lạ. Nút "Chép phiếu gần nhất".
- Bên nhận sửa số thực nhận → Xác nhận, hoặc Từ chối (bắt lý do). Lệch tô đỏ; chờ > 24 giờ tô vàng. Người lập hủy được phiếu còn chờ.
- Ngày phiếu: hôm nay hoặc lùi tối đa 2 ngày; lưu giờ tạo + giờ nhận thật.
- 📋 Biên bản / tổng hợp: PDF + Excel theo cặp xưởng (Dealer có cột mã đơn, ô ký bên giao – bên nhận) + bảng chênh lệch trong kỳ từng xưởng (nhận vào − giao đi − hỏng; chưa có số đầu kỳ nên không phải tồn kho thật).
- Lưu sheet `BanGiaoXuong` (CSDL KPI), mỗi dòng hàng 1 dòng. Kiểm thử `tests/ban-giao-web.js` 27/27.

## Để sau (chuyên gia product-manager gợi ý)
- Nối số bàn giao với trạng thái đơn (trừ Dealer) · quét mã vạch theo lô · định mức / cảnh báo tỷ lệ hỏng · KPI năng suất từ bàn giao · báo Zalo phiếu chờ.

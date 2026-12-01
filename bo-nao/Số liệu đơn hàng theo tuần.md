# Số liệu đơn hàng theo tuần

Liên quan: [[Nhật ký thay đổi]] · [[Bài học của Claude]] · [[Liên kết và công cụ]] · [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]]

Mỗi lần Claude tải số thật (Sheet cầu nối, cách đọc ở [[Bài học của Claude]]) thì thêm **1 dòng tổng** vào bảng dưới, để thấy tồn tăng hay giảm (chỉ số "đơn về so với làm được" và "ngày kín lịch" trong slide họp Bán hàng). Chỉ ghi số tổng, không ghi tên khách / dữ liệu cá nhân. Số = cột SX CÒN THIẾU, chưa trừ hủy / bớt / tạm dừng làm trên web; không cộng ĐƠN ƯU TIÊN và HT-2026.

| Ngày đọc | Kho | A Đông | Dealer | OEM | Lẻ + POD | Tổng còn thiếu | Ghi chú |
|---|---:|---:|---:|---:|---:|---:|---|
| 16/11 (bản chụp 9h) | 8.768 | 3.312 | 1.653 | 834 | 384 | ≈ 14.950 | Kho gồm KHO#2, #3 |
| 18/11 (cầu nối, sáng) | 8.031 | 3.211 | 1.688 | 706 | 435 | ≈ 14.070 | chưa trừ tạm dừng; POD-ECOMSTONE chưa có đơn |
| 18/11 – đã trừ tạm dừng (CSDL web) | 8.031 | 1.978 | 1.688 | 22 | 435 | ≈ 12.150 | tạm dừng 17/11: OEM 684 sp (3 đơn X-BILLIARDS), A Đông 1.233 sp (đơn trả hàng tuần 09–14/11) |
| 23/11 (cầu nối, tab KHO – đối chiếu đi tàu) | – | – | – | – | – | – | chỉ đọc tab KHO: danh sách tàu biển OAKSEA19 "Sea 08-12" 104 mã / 4.341 sp; tồn kho + ĐG đi được 1.274 sp; đủ 23 mã, thiếu một phần 21, chưa có hàng 30, không có trong tab KHO 30 (găng, gift set, case, weight bolt…) |
| 28/11 chiều (cầu nối, sau khi xóa dòng trùng ở KHO) | 7.056 | 70 | 1.916 | 0 | 754 | ≈ 9.800 | **MỐC 28/11: Kho = tab KHO 4.739 + tab ĐƠN ƯU TIÊN 2.317 (từ nay là kênh riêng, cộng)**; chưa trừ hủy / bớt / tạm dừng làm trên web; Lẻ + POD = custom 127 + thường 441 + POD 186 |
| 01/12 21:03 (Sheet tóm tắt web – đã trừ hủy / bớt, tạm dừng 0) | 6.592 | 6.070 (NỘI ĐỊA – thay A Đông) | 2.587 | 0 | 660 (thường 358 + custom 121 + POD 181) | 15.909 | 661 đơn; kênh **NỘI ĐỊA** mới (4 đơn); OEM, A Đông không còn đơn mở; SL đặt các dòng còn thiếu 17.622 |

Ghi chú đọc số:
- Công suất mặc định 300 sp/ngày ≈ 7.800 sp/tháng (26 ngày làm). Đơn về ước ~11.800 sp/tháng (thống kê 16/11) → tồn lẽ ra tăng; 16 → 18/11 giảm ~900 sp nên cần theo dõi thêm vài tuần mới kết luận.
- Ngày "kín lịch" xem trên web (Bảng đơn nhà máy) – nên ghi kèm khi có.
- **Đơn mới / ngày (đọc 01/12 tối, Sheet cầu nối):** 25/11–01/12 (6 ngày làm) Web lẻ thường ≈ 276 đơn, custom ≈ 60, POD 109 → **≈ 74 đơn / ngày làm** (lẻ ≈ 56, POD ≈ 18). Chỉ đếm đơn còn mở (khối HT-2026 trong cầu nối đang #REF!); ~108 mã web lẻ không ghi ngày trong mã (vd #RHINO40134) – coi là đơn 29/11–01/12.

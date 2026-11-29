# KPI Tiện ích TP, PP và chủ sở hữu (29-11)

Liên quan: [[00 Mục lục]] · [[Quyết định – Giao diện]] · [[KPI Kiểm thử]] · [[Nhật ký thay đổi]] · [[Cách dùng AI hiệu quả – kinh nghiệm cộng đồng]]

Chủ dự án hỏi 29/11: "trên web còn gắn được tiện ích nào cho TP / PP / chủ sở hữu, tiện lợi + trải nghiệm thú vị, tham khảo mọi nguồn". Claude đề xuất 14 mục (nguồn: Siemens Mendix, Rockwell Plex Mobile, Superhuman / Linear / Retool về ô lệnh, Workjam / Vantage Circle về khen thưởng ca làm, connected-worker về giao ca, web.dev về push) → chủ dự án chọn **làm tất cả trong 1 lượt**.

## Đã làm (29/11)
Nguồn: máy chủ `kpi-app/tests/tien-ich/tien-ich.gs` (nối cuối Code.gs bởi `va-code.py`), web `tests/tien-ich/tien-ich-web.html` (chèn trước `</body>` cuối Index.html – mục vá 57 `va-tien-ich-web.py`).
1. **Tìm & đi nhanh** – Ctrl+K, phím `/`, nút 🔍 nổi (điện thoại): trang, lệnh, nhân viên (mở hồ sơ / khen), mã đơn (`tiMoDon` lọc bảng đơn), gõ không dấu được. `tiPal`, `tiPalDs`.
2. **Ghim** 📌 (đã có sẵn "Việc hôm nay" nên chỉ thêm ghim): tối đa 12 trang / mã đơn mỗi tài khoản, lưu Script Properties `TI_GHIM_<tk>` (`tiGhim`), chip ở đầu Việc hôm nay / Tổng quan.
3. **Duyệt hàng loạt có 5 giây Hoàn tác** – web ĐÃ CÓ vuốt từng người (phải = duyệt, trái = từ chối, 4 giây hoàn tác – mục `tt-keo`), nên chỉ thêm hoàn tác cho nút "Duyệt các dòng đã chọn" (bọc `duyetDaChonSL`). Phần vuốt tự viết đã gỡ vì trùng.
4. **Ghi chú giao ca** – sheet `GiaoCa` (TP ghi xưởng mình, ban điều hành chọn xưởng), 3 dòng: vấn đề / việc dở / cần ca sau; hiện ở Tổng quan + TV. `tiGhiGiaoCa`.
5. **📤 Gửi Zalo** – chụp khung đang xem bằng html2canvas (tải từ cdnjs khi bấm) → chia sẻ (điện thoại) hoặc tải ảnh. `tiChupGui`.
6. **🎤 Nói** – ở ô tìm nhanh và các ô giao ca / khen (Web Speech vi-VN). *Chưa đo* trong khung Apps Script (có thể bị chặn micro → báo gõ tay).
7. **Chuỗi ngày đạt + kỷ lục + huy hiệu + pháo giấy** – theo xưởng (không theo người): ngày đạt = sản lượng bước xuất ≥ TB 30 ngày làm trước đó của chính xưởng; kỷ lục 120 ngày; huy hiệu 5/10/20/30 ngày; pháo giấy 1 lần/ngày khi phá kỷ lục. `tiChuoi_` (lưu tạm 3 giờ).
8. **👏 Khen tại chỗ** – sheet `LoiKhen`; TP khen người xưởng mình, ban điều hành khen bất kỳ ai; CN thấy "Bạn được khen" ở trang đầu; không cộng điểm KPI. `tiKhen`.
9. **📺 TV họp đầu ca** – toàn màn hình, tự xoay 12 giây: Hôm qua nhà máy · sản lượng so TB 30 ngày · chuỗi / kỷ lục · lời khen · giao ca; tự tải lại 10 phút.
10. **☀️ Hôm qua nhà máy** (ban điều hành) – vài câu + 🔊 đọc to bằng giọng trình duyệt. `tiHomQua_`.
11. **📊 Tổng kết tuần** – mỗi xưởng: sản lượng tuần trước, % so tuần trước nữa, ngày cao nhất, chuỗi; TP tự mở 1 lần sáng thứ 2; có nút Gửi Zalo.
12. **🔔 Email báo việc cần quyết** (chủ sở hữu bật / tắt, mặc định TẮT): đơn Bán hàng chờ duyệt, đề nghị ưu tiên, đơn vừa thành trễ hạn – chỉ việc MỚI, gom mỗi giờ, 7h–21h. `tiBatBaoViec`, trigger `TI_BAO_VIEC_GIO`. Không dùng thông báo đẩy trình duyệt (Apps Script chạy trong khung → khó).
13. **💬 Hỏi bằng câu tự nhiên** (ADMIN + TP, không tốn AI): còn thiếu / trễ / sắp hạn theo kênh, một mã đơn, sản lượng / kỷ lục một xưởng. `layTraLoi`.
14. **👁 Xem như TP xưởng X** (chủ sở hữu): đổi menu + giao diện sang vai TP, chặn mọi lệnh ghi (bọc `call`); số máy chủ vẫn theo quyền chủ sở hữu.

## Thêm 29/11 khuya – TV thêm 6 màn từ Thống kê
- `tiTVTK_` (tien-ich.gs, gọi khi `layTienIch(token, true)`): 👥 đi làm hôm qua (người đang làm − công vắng ngày làm gần nhất), 📅 vắng tháng tới hôm qua, ⚙️ hiệu suất xưởng tháng + hôm qua, ⭐ điểm KPI 4 phần tháng chốt + xu hướng (▲▼ so tháng trước), 🏅 xếp loại + 📈 tiến bộ ≥ 2 bậc (tên người – chỉ tin tốt), ⚠️ vi phạm theo loại (chỉ đếm) + 🍚 cơm hôm nay. Cùng số trang Thống kê (`tkTinh_`).

## Kiểm thử
`tests/tien-ich-web.js` (F=bản xem thử dựng với DATA + DH): chủ sở hữu (máy tính), TP Đóng gói (điện thoại 390px), CN c191.
- Kết quả 29/11: chủ sở hữu 23 mục (ô tìm, ghim, hỏi "Kho còn thiếu…" → "Kho: còn thiếu 7.056 sp ở 21 đơn", giao ca, khen, chặn công thức, tổng kết tuần, TV, xem như TP chặn lưu, email báo việc bật / tắt) · TP Đóng gói (điện thoại) 7 · công nhân c040 4 – **đạt hết**. Chạy nhanh phần TP + CN: `BO_CHU=1`. Máy chủ giả mới cho mỗi trang (ghi ở trang này không thấy ở trang khác).
- Chuyên gia `code-reviewer` (2 lượt): đã sửa – TV chỉ cho quản lý (`tv = !!tv && ql`), CN chỉ thấy lời khen của mình, TP hỏi sản lượng xưởng khác bị chặn, đọc ngày từ Sheet kiểu Date, kiểm mã xưởng khi ghi giao ca, thoát chữ ngày giờ.
- Chưa đo: micro (🎤) và chia sẻ ảnh (📤) trong khung Apps Script thật; email báo việc gửi thật.
- 29/11 (sau): **hỏi đơn cụ thể** – chủ dự án hỏi "đơn Seybert còn thiếu những sản phẩm nào?" (trước đó web không nhận ra, trả nhầm số toàn nhà máy). Nay: gõ 1 phần mã đơn / tên người đặt (bỏ chữ thường gặp + tên kênh), có "sản phẩm nào / những / mã hàng / chi tiết" thì liệt kê từng mã còn thiếu (≤ 25 mã/đơn, ≤ 3 đơn), không thì báo tổng (≤ 8 đơn); không khớp đơn nào và không có kênh → báo "Không thấy đơn…" thay vì số toàn nhà máy. Thử số thật: Seybert → #CB26-SEYBERTS08 -19/10 còn thiếu 56/246 sp, 27 mã.
- 5 loại câu hỏi được: còn thiếu (theo kênh / toàn nhà máy) · đơn trễ · sắp đến hạn 10 ngày · 1 đơn cụ thể (cả liệt kê sản phẩm) · sản lượng / kỷ lục / chuỗi 1 xưởng. Danh sách chỉ ở mã `layTraLoi` + 5 câu gợi ý khi không hiểu.


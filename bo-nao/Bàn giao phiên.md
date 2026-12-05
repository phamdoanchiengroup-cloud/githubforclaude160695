# Bàn giao phiên

Nhóm: Chung · Cập nhật 29/11/2026
Liên quan: [[00 Mục lục]] · [[Liên kết và công cụ]] · [[Việc chờ chủ dự án]] · [[Lần dán lên Apps Script]] · [[Quyết định của chủ dự án]] · [[KPI Kiểm thử]]

## BÀN GIAO SANG PHIÊN MỚI (07/12 – Đợt 2 + 3 sau rà soát đơn hàng)
- Báo cáo rà soát (3 chuyên gia): https://claude.ai/artifact/EVFgCWyuDsQhLJxhWrV4eP. Commit cuối: Đợt 1 sửa lỗi (xem [[Nhật ký thay đổi]] 07/12).
- **Chủ dự án đã chốt:**
  - Công suất: deadline VẪN tính theo số pcs nhập ở ⚙, nhưng **hiện thêm số đo thực tế** (TB pcs xưởng thực làm 20 ngày làm gần nhất, tính cả ngày 0) để so sánh + cảnh báo khi lệch nhiều (chỉ trang Công suất / ⚙, KHÔNG hiện ở Order-Flow).
  - **Đơn lẻ trễ (446 đơn) tính vào chỉ số trễ chính** (bảng, báo cáo, email, KPI).
  - Thời gian tối thiểu mỗi đơn: **bỏ qua** (chủ dự án không thấy cần); giữ đệm +2/+6.
  - Làm cả Đợt 3 giao diện: thống nhất số liệu (1 bộ máy tính, các số công suất / ngày xong / tổng sp không mâu thuẫn), sắp lại trang Công suất (ô số → biểu đồ → đơn nguy cơ; "thử nếu" vào ngăn kéo; ⚙ sang Cài đặt), giao diện điện thoại (thẻ đơn, nút ≥ 44px, bảng kênh không tràn), gộp 2 kiểu "thử nếu".
- Còn lỗi vừa / nhẹ chưa sửa (danh sách trong báo cáo, mục 1): DH_HC_TRUOC > 9KB, dbGhiSheet_ getLastRow, hlId_ trùng, tháng 1 lấy HT năm trước, huỷ rồi khôi phục phình "Vào", mã đơn ngày tương lai, thiếu khóa luuCongSuat / dthRa_.

Chỉ giữ khoảng 2 tuần gần nhất (từ 16/11). Phần cũ hơn (15/11 trở về trước), nguyên văn: [[Bàn giao phiên – lưu trữ đến 15-11]].



## 29/11 cuối phiên – TV 6 MÀN · MÔ HÌNH 3D (demo) · TAB KẾ HOẠCH VẬT TƯ (đã push ffc3582)
- TV họp đầu ca thêm 6 màn từ Thống kê (đã push 7ebeb37).
- Mô hình 3D tương tác Rhino Retro Radial / Uniloc (demo, chưa lên web) – nguồn `kpi-app/tests/cau-hinh-gay/mo-hinh-3d/`, chi tiết [[KPI Ảnh tham chiếu cấu tạo gậy (29-11)]]. Chờ chủ dự án duyệt / muốn gắn "Xem 3D".
- Tab **Kế hoạch vật tư** (6b45306 + sửa theo code-reviewer ffc3582): [[KPI Kế hoạch vật tư (29-11)]]. Phíp "Mika 5 ly" → **Mika 5/7**, bỏ Mika 7 ly.
- Chờ chủ dự án: 2-CAP-NHAT.bat (Code.gs, Index.html, QuyTrinh.html, CauHinhGay.html); xác nhận ô "1" ở cột hỏng sau Tip tab HT-2026; file nhân viên điền 5 mục 53 dòng; số xuất kho + định mức vật tư (phần hao hụt vật tư làm sau).
- Việc tiếp theo gợi ý: nạp 5 mục 53 dòng khi có file → tab Kế hoạch vật tư hiện đúng tên danh mục; sau đó phần vật tư xuất kho so định mức.

## 29/11 khuya – ĐÃ LÀM LẠI TAB CẤU HÌNH GẬY THEO 5 MỤC (làm ngay trong phiên, chủ dự án không muốn chuyển phiên)
- Bản vẽ sửa 5 lượt theo 14 ảnh nhà máy, chủ dự án duyệt ("rất tốt") → đã đẩy. Chi tiết: [[KPI Ảnh tham chiếu cấu tạo gậy (29-11)]].
- Xong mục 1–3 + phần "747 = dài ngọn" của mục 4 (chi tiết, tên hàm, kiểm thử: [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]] mục 29/11). Thêm theo yêu cầu mới: 21 loại joint pin theo ảnh chủ dự án gửi, vẽ **ren cái kim loại** ở cổ ngọn cho loại pin cần.
- Đã push nhánh `claude/beautiful-ptolemy-f2j7za`. Chủ dự án CHƯA chạy 2-CAP-NHAT.bat (Code.gs, Index.html, QuyTrinh.html, CauHinhGay.html) cho: email 7h30, 14 tiện ích, hỏi đơn cụ thể, cấu hình gậy 5 mục.
- Còn chờ: file nhân viên điền `Cau-hinh-dong-san-pham-can-dien.xlsx` (30/11 – 01/12) → nạp 5 mục cho 53 dòng (lưu bản chờ duyệt bằng `luuCauHinhGay` hoặc hướng dẫn nhân viên chọn trên web) + tạo dòng cho 11 nhóm SKU chưa có dòng (Cấu hình sản phẩm) + gom phíp thành danh mục. EVO4: chủ dự án kiểm lại sau.

## 29/11 – VIỆC 4 XONG: EMAIL 7h30 KÈM BÁO CÁO GĐSX (đã push, chờ 2-CAP-NHAT.bat)
- Làm ngay trong phiên (chủ dự án không muốn chuyển phiên). Chi tiết + tên hàm: [[KPI Báo cáo tháng]] mục "Email buổi sáng 7h30". Quyết định: [[Quyết định – Đơn hàng]].
- Chờ chủ dự án: 2-CAP-NHAT.bat → Gửi thử ngay → xem PDF có đẹp không (chưa đo được ở máy ảo), số có khớp web không.

## 29/11 – ĐÃ LÀM VIỆC 1, 2, 3
- Việc 1 + 2: ghi vào CLAUDE.md (chuyển phiên trước khi bị tóm tắt; việc sửa được thì làm luôn, chỉ hỏi khi đổi dữ liệu thật / gửi ra ngoài / quyền – lương – điểm / 2 nghĩa) + [[Quyết định của chủ dự án]] mục Cách làm việc.
- Việc 3: Quyết định chia 4 file trong `bo-nao/Quyết định/` (file gốc chỉ còn Cách làm việc + mục lục); Bàn giao phần 15/11 trở về trước → [[Bàn giao phiên – lưu trữ đến 15-11]]; Nhật ký chưa có mục nào cũ hơn 2 tuần (mục cũ nhất 17/11) nên giữ nguyên. Đã kiểm: không mất dòng nào, không liên kết hỏng, bản đồ đăng lại.

## 29/11 – BÀN GIAO SANG PHIÊN MỚI (phiên cũ quá dài: bị tóm tắt ≥ 8 lần, chạm giới hạn không đặt lịch / tạo phiên được)
Trạng thái: mọi việc web đã commit + push (af5d0eb: ưu tiên gộp kênh Kho + cột SKU ▾ tên; trước đó 2ddbec4: ẩn cột xưởng, bỏ Kỹ năng). Chủ dự án CHƯA báo đã chạy 2-CAP-NHAT.bat cho 2 lần dán 28/11 (7) và (8).
Việc phiên mới làm (chủ dự án đồng ý "làm đề xuất" 29/11, xem [[Cách dùng AI hiệu quả – kinh nghiệm cộng đồng]]):
1. Từ nay phiên dài thì Claude chủ động ghi bàn giao + báo mở phiên mới TRƯỚC khi bị tóm tắt.
2. Nới quy tắc "luôn hỏi trước" trong CLAUDE.md: việc có đường lùi (sửa code, giao diện, tài liệu) thì làm luôn rồi báo gọn; chỉ hỏi khi đổi dữ liệu thật / gửi ra ngoài / đụng quyền – lương – điểm / yêu cầu có 2 nghĩa (hỏi gộp 1 lần). Ghi vào Quyết định + Nhật ký.
3. Gọn bộ não: Nhật ký (54 KB) và Bàn giao (34 KB) chỉ giữ ~2 tuần gần nhất, phần cũ chuyển sang file lưu trữ (vd. "Nhật ký thay đổi – lưu trữ đến 15-11"); Quyết định (48 KB) chia theo mảng (Đơn hàng / KPI / Giao diện / Chung) – giữ nguyên nội dung, sửa liên kết, chạy tao-ban-do.py không còn liên kết hỏng, đăng lại bản đồ.
4. Sau đó đề xuất: tin báo buổi sáng về đơn hàng (lịch hẹn đọc Sheet "Tóm tắt đơn hàng cho trợ lý", báo đơn trễ / sắp hạn / tình hình làn) – hỏi chủ dự án giờ gửi + nơi nhận trước khi tạo.
Còn chờ chủ dự án: chọn phương án màu (H/I/J…), cột I file SKU còn thiếu (97 tên), báo tổ Đóng gói / Kho về tab ĐƠN ƯU TIÊN.

## 28/11 tối – ĐÃ XONG (cùng phiên): 2 việc dưới đây đã làm, commit cùng ngày
VIỆC 1 – Tính đơn tab ĐƠN ƯU TIÊN vào KÊNH KHO trong MỌI số liệu / hiển thị (không là kênh riêng). GIỮ nút lọc "★ Đơn ưu tiên" (chủ dự án chọn). Giữ o.tab='ĐƠN ƯU TIÊN' để ghi đúng tab, chỉ gộp khi thống kê:
- Máy chủ: module tests/uu-kho/va-uu-kho.py, exec cuối tests/va-code.py (sau le-ngay). DH_NHAN_TAB['ĐƠN ƯU TIÊN']='Kho'; dhTabK_(t); kenhDs bỏ ĐƠN ƯU TIÊN; bảng email theo DH_TABS bỏ ĐƠN ƯU TIÊN; tabNhan / vòng dhDocHoanThien_ không để 'Kho' trỏ sang ĐƠN ƯU TIÊN; theo[o.tab]/theo[g.tab] (thống kê theo kênh, dbt, Sheet tóm tắt) dùng dhTabK_; DH_DON_KHOA v19.
- Web quy-trinh-web.html: dhTabK(t) ở theoK/THU, báo cáo kds/kenh/tuoi, dhVeKenh, lọc kênh bảng đơn, theoCount, DHTD.thay; bỏ ghi chú cũ "ĐƠN ƯU TIÊN không cộng / bản chép". don-ban-web.html: đếm + lọc kênh gộp KHO.
VIỆC 2 – Cột Mã sản phẩm (bảng trạng thái đơn + thẻ Order-Flow): chỉ hiện SKU, tên sản phẩm ẩn sau nút ▾; chưa có SKU thì hiện thẳng tên (chủ dự án chọn, cả 2 bảng).
Sau đó: dựng lại, kiểm thử (uu-tab, don-hang, du-kien, uu-tien-web, hai-lan-web, sku-web, bo-cuc-web, don-xong), ghi bo-nao, commit + push, đăng lại bản đồ, báo chủ dự án.

## 21–22/11 – KPI MỚI + ĐƠN HÀNG / ORDER-FLOW: XONG + đã push (chờ 2-CAP-NHAT.bat)
- **KPI:** cách mới áp từ T9 (bỏ học việc, chấm công, ngày công ≥80% / 50–80% hạ bậc / <50% Thiếu công, trần 150/130, vận hành TP/PP ×5 + quên điểm danh −10). Chủ dự án cần **Chốt tháng lại T9, T10** sau khi cập nhật. Bản trình bày https://claude.ai/artifact/6MFU4zcWD3frTzXbV3KFWh; PDF KPI T9–T10 (scratchpad, có tên NV).
- **Đơn hàng:** Lẻ / POD đã xong (3 ngày làm); Công suất & deadline chia theo kênh + card theo ngày + card Lẻ/POD; hạn riêng từng mã; xếp theo deadline; **tab Đơn hàng mỗi đơn 1 thẻ** (giữ cột Sheet); chữ Note / Chú thích rõ; cảnh báo trả + tồn > đặt.
- **Order-Flow** (tên mới của tab Đơn bán hàng): thẻ đơn kiểu ORDER·FLOW (Đặt · Thiếu · Đã trả khách · Tồn kho+ĐG), Tất cả trộn kênh theo deadline, tìm mã SP chỉ hiện dòng khớp, thông báo đổi deadline, kính bản nhẹ cho Bán hàng, rộng 1280px.
- Còn mở: lỗi ghi trùng DonHangHoanThien (19 & 20/11) – chờ chủ dự án quyết; deadline Sheet tăng năm (KHO-16/10, KHO-26/09) – chủ dự án sửa trong Sheet; 47 dòng Sheet lệch "có thể giao / còn thiếu"; gợi ý chưa làm: cảnh báo deadline > 1 năm, cảnh báo hạn riêng > 20% công suất làn.
- Chi tiết từng việc: [[Nhật ký thay đổi]] ngày 21/11 và 22/11.

## 17/11 KHUYA – Thử trước khi đặt + đề nghị ưu tiên cho Bán hàng + bộ slide họp: XONG + đã push (chờ 2-CAP-NHAT.bat)
- Chi tiết: ghi chú thiết kế Đơn hàng mục "17/11 KHUYA". Slide họp: https://claude.ai/artifact/UqiDkrJZfvUo7zSYyaaKhB (chủ dự án điền [ngày], [dd/mm] kín lịch, người phụ trách).

## 17/11 – 4 VIỆC TIẾP THEO ĐƠN HÀNG: XONG + đã push (chờ 2-CAP-NHAT.bat)
- Làm: (1) ngày dự kiến xong cho Bán hàng (+2 ngày làm việc), (2) báo "đang xem đơn này", (3) thanh Hoàn tác 10 giây sau hủy / bớt, (4) giai đoạn 2 khóa cột Sheet đơn (cảnh báo trước, khóa sau), + bảng đơn nhà máy 4 cột trong tab Đơn bán hàng. Bỏ qua việc 5 (CN thai sản C454, C451) theo chủ dự án.
- Chi tiết: [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] mục "17/11 – ĐÃ LÀM". Kiểm thử: du-kien.js 44, huy-don.js 93, don-ban.js 65, don-ban-web.js 26, don-hang.js 142, tab10.js 19.
- Thêm sau: thống kê theo kênh + "nhà máy kín lịch đến …" (+6 ngày làm việc) ở đầu Bảng đơn nhà máy.
- Thêm sau nữa: **TẠM DỪNG SẢN XUẤT** (mã / cả đơn, chạy lại, nhắc, Sheet vàng nhạt) – mục "TẠM DỪNG SẢN XUẤT (17/11)" trong ghi chú thiết kế.
- 17/11 tối: Sheet đơn giữ nguyên khi hủy / bớt / tạm dừng; tab ĐẾN HẠN 10 NGÀY sang file riêng "Đơn đến hạn 10 ngày (web)".
- 17/11 tối: đổi sang **5 làn** (Lẻ + POD 10 · Dealer 10 · Kho 55 · OEM 5 · A Đông 20, dư chia theo tỷ lệ). Chủ dự án chỉnh lại 10 · 20 · 50 · 5 · 15.
- Kế tiếp (chưa được yêu cầu): chủ dự án bật cảnh báo → 14 ngày → khóa hẳn; giai đoạn 3 (chuyển đơn cũ vào CSDL mới).

## 16/11 KHUYA (3) – GIAI ĐOẠN 1 TRANG BÁN HÀNG NHẬP ĐƠN: XONG + đã push (chờ 2-CAP-NHAT.bat)
- Chi tiết: [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] mục "GIAI ĐOẠN 1 – ĐÃ LÀM". Kế tiếp (nếu chủ dự án muốn): ngày dự kiến xong cho Bán hàng, giai đoạn 2 (hủy / bớt / đổi hạn chỉ qua web).

## 16/11 KHUYA (2) → PHIÊN MỚI: LÀM GIAI ĐOẠN 1 – TRANG BÁN HÀNG NHẬP ĐƠN (ĐÃ XONG)
- Chủ dự án đã chốt 4 điểm (tài khoản, cách nhập, duyệt, Bán hàng xem gì) – đọc [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] mục "GIAI ĐOẠN 1 – Chủ dự án chốt". Không hỏi lại.
- Giai đoạn 0 đã push (commit 581ce27 + sửa "3/5" vào ô Mã đơn, không cột STT). Chủ dự án chưa bấm 2-CAP-NHAT.bat.
- Dữ liệu thử: tải lại Sheet CSDL KPI (xlsx) qua Drive → `csdl-tu-drive.py` (scratchpad mất khi đổi phiên). Kiểm thử mẫu: `tests/huy-don.js` (máy chủ giả + Chromium).

## 16/11 khuya – GIAI ĐOẠN 0 HỦY / BỚT MÃ: XONG + đã push (chờ chủ dự án bấm 2-CAP-NHAT.bat)
- Chi tiết + tên hàm: [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] mục "GIAI ĐOẠN 0 – ĐÃ LÀM". Kiểm thử `tests/huy-don.js` 89/89.
- Kế tiếp (khi chủ dự án gửi danh sách): giai đoạn 1 – vai trò Bán hàng + trang tạo đơn. Còn treo: 2 CN thai sản C454, C451.

## 16/11 KHUYA → PHIÊN MỚI: LÀM GIAI ĐOẠN 0 HỦY / BỚT MÃ (ĐÃ XONG 16/11 khuya)
- Chủ dự án đã chốt mọi câu hỏi – đặc tả đầy đủ ở [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]] (mục "Chủ dự án trả lời" + "Đặc tả giai đoạn 0"). Không hỏi lại.
- Tóm tắt: web tự tạo Sheet CSDL riêng (lớp phủ hủy/bớt + sổ sự kiện + thông báo), Sheet cũ chỉ bị tô xám dòng hủy; quyền C019/C056/C067; chỉ ghi lý do; mục "Đơn đã hủy" + thông báo cho mọi người xem bảng đơn; chuyển "mã 5/11" sang cột STT đầu bảng; không làm bảng rối hơn.
- Còn treo: 2 CN thai sản C454, C451 (chủ dự án chưa trả lời có cho nghỉ không). Danh sách tài khoản Bán hàng: chủ dự án gửi sau (giai đoạn 1).

## 16/11 – RÀ SOÁT TOÀN BỘ XONG (đã push) – đọc [[KPI Rà soát toàn bộ (16-11)]]
- Hỏi 3 chuyên gia + dùng kết quả vận hành; chủ dự án cho "sửa theo ý bạn", góp ý sau khi dán. Đã sửa bảo mật, năm 12→1, tab 10 chép nhầm dòng, chữ lỗi thời, code chết, CSS điện thoại.
- Chủ dự án cần chạy `2-CAP-NHAT.bat` (gồm cả đợt 15–16/11). Tab ĐẾN HẠN 10 NGÀY có thêm cột MÃ DÒNG WEB sau lần làm mới 7h kế tiếp (hoặc bấm Làm mới).
- Dữ liệu thử lấy lại: Drive CSDL KPI (xlsx) + Sheet cầu nối (CSV, khối 61 cột bắt đầu ở ô `#TAB`, data bắt đầu ngay cột đó).
- Chờ chủ dự án: có muốn đổi cách xếp để đơn gần xong (vd. Seybert còn 30/177) được ưu tiên không.

## 16/11 rạng sáng – làm thêm trước khi chuyển phiên (đã push)
- **Sửa thẳng trong bảng đơn, 1 nút "Lưu vào Sheet"** (thanh dưới đáy, ô đã sửa tô vàng): SL đặt + deadline (4 tài khoản C019 / C056 / C077 / C067 + chủ sở hữu); Hỏng làm bù của Đóng gói (cột riêng "Hỏng làm bù" dưới Đóng gói) + Có thể giao + Trong kho + ĐG + Đã trả khách (TP/PP Đóng gói + 4 tài khoản). Đổi deadline 1 dòng → các dòng cùng đơn cùng hạn cũ đổi theo. Máy chủ `luuBangDon` (1 khóa, bỏ qua ô công thức, hỏi ghi đè khi Sheet vừa đổi). Hỏng của BP khác vẫn nhập ở bảng nổi (chủ dự án chốt). Bỏ form deadline trong bảng nổi (`dhDlForm`/`dhDlLuu` đã xóa). `luuCotPhuDon` nới quyền ĐG cho 4 tài khoản.
- **Bỏ nút "Tất cả kênh"**: mặc định tab kênh đầu (`dhBTabMD`); đang tìm mã / ngày thì tìm mọi kênh (chip "Kết quả tìm ở mọi kênh").
- **Bỏ dính đầu trang ở tab Đơn hàng** (menu chính + thanh Bảng đơn/Thống kê), chỉ dính tiêu đề cột; khung bảng cao gần hết màn hình; tiêu đề cột 2 dòng, cột Mã SP 210px, chú thích 140–190px; cột trái dính nền đặc.
- **Lỗi "Đang tải…" mãi ở Nhân sự › Bộ phận ngoài SX**: cờ `NSNTai` kẹt khi kết quả về lúc đã sang tab khác / lỗi máy chủ → callback `__luonGoi` + tự thử lại sau 60 giây; máy chủ bọc try/catch (`nsNgoaiDs_`). Máy chủ + file Drive vẫn đúng (86 người).
- Kiểm thử: cot-phu 21 (thêm 11 cho luuBangDon), don-hang 141, uu-tien-web 28, tab10 14, nhan-su-ngoai 10, quy-trinh 76, ho-so 28 – đạt. Giao diện kính (`html.rs`) ép nền ô trong suốt → thêm luật nền đặc cho cột trái dính + tiêu đề cột.

## 16/11 (tối) – XONG: làm lại tab Thống kê (commit 18b7a97)
- Chủ dự án chọn **phong cách 1 "Phòng điều khiển 4.0"** (demo https://claude.ai/artifact/6Hd1jtUMd8tnEqM86Vtjd2) và cho đẩy lên luôn. Thống kê vẫn **chỉ chủ sở hữu** thấy.
- Đã làm trong `kpi-app/tests/quy-trinh/quy-trinh-web.html`: bỏ mục `tq` khỏi `TK_TAB` (mặc định `TKV='sx'`), `tkVe` nhánh `sx` tải số liệu tháng rồi chèn `tkVeTQ(D)` (6 ô) lên đầu; bỏ `dhVeSQDCP()` khỏi `dhVeThongKe` (PDF lãnh đạo vẫn có SQDCP); `dhMau()` nền tối → `dhMau4()` (nét sáng, lưới trắng mờ, màu nhấn lấy `--g-accent/--g-warn/--g-bad` của tông kính); khối CSS "Biểu đồ 4.0" (ánh sáng nhẹ cho SVG, số JetBrains Mono, ô kính, cột gradient). Nền sáng + PDF (`dhMau(true)`) giữ màu cũ.
- Kiểm thử: tong-quan-web 26/26, cn-apple-web 30/30, tang-toc-3-web 24/24, bo-hom-nay-web 14/14, holo-web đạt; quy-trinh-web / ho-so / don-hang / luu-tru có lỗi **giống hệt bản trước khi sửa** (dữ liệu mẫu cũ, không do lần này).
- Chưa làm (để sau nếu chủ dự án muốn): cột trong biểu đồ SVG xưởng vẫn tô đặc (chưa gradient từng cột).

## 16/11 – ĐANG LÀM: 3 phần học từ ERPNext (đọc [[KPI Học hỏi ERPNext (16-11)]] trước)
- Đã xong bước 0 (lưu hỏng hằng ngày vào bản chụp → DonHangHong). Kế tiếp: phần 2 hạn chuẩn (chờ chủ dự án duyệt bảng số ngày chuẩn + đệm), rồi phần 1, phần 3. BOM chờ dữ liệu vật tư.

## 16/11 – Phôi 2 nhánh có 2 ô "Giao tiếp cho bộ phận" (đã push, chờ 2-CAP-NHAT.bat)
- Chủ dự án trả lời: C019/C056/C067 đã có vai trò; Sheet không có công thức cộng cột Phôi. Plugin Manufacturing + Design: ListPlugins vẫn trống (chưa bật) – nhắc bật trong Customize rồi mở phiên mới. Sheet thật quá lớn để tải qua Drive (cần cách khác nếu muốn thử số thật). – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]

## Mẹo môi trường
- Bản xem thử:
  - Dựng: `DATA=$S/dl4/csdl.json OUT=$S/xt-v.html GIO=2026-10-22T17:00:00+07:00 BO_HO_SO=1 TZ=Asia/Ho_Chi_Minh node tests/tao-ban-xem-thu.js`.
  - `$S` là scratchpad. Phiên mới tự lấy lại `csdl.json` từ Sheet CSDL KPI qua kết nối Google Drive (cách làm ở [[Liên kết và công cụ]]). Dữ liệu này **không commit**.
- Chromium trong sandbox không tin CA của proxy nên ảnh ngoài (jsDelivr) không hiện khi chụp thử: thay link bằng ảnh nhúng nếu cần chụp.
- Đừng chạy `pkill -f <tên>` trong cùng lệnh có chứa tên đó: nó tự giết chính shell của lệnh.

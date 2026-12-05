# Quyết định – Đơn hàng

Liên quan: [[Quyết định của chủ dự án]] · [[Quyết định – KPI và sản xuất]] · [[Quyết định – Giao diện]] · [[Quyết định – Chung]]

Phần "Đơn hàng" tách từ [[Quyết định của chủ dự án]] ngày 29/11/2026 (giữ nguyên chữ, chỉ chuyển chỗ). Mảng này: Đơn hàng, Order-Flow, kênh / làn / hạn / ưu tiên, Thống kê đơn. Mục cũ có nhiều mảng thì mỗi file giữ phần thuộc mảng mình, tiêu đề ghi "– phần thuộc mảng này".


## Công suất theo pcs + dành trước cho Lẻ + POD (07/12/2026)
- Ngày dự kiến xong (web + Bán hàng) tính theo **pcs/ngày** (mặc định 600; gậy 2 khúc = 2 pcs, 1 khúc / ngọn / chuôi = 1, COMBOMAX = 3). Ô sp/ngày cũ chỉ còn là mục tiêu Đóng gói cho báo cáo.
- Mỗi ngày **dành trước** pcs cho đơn Lẻ + POD sẽ nhận thêm = tổng pcs Lẻ + POD đặt trong **10 ngày làm gần nhất** (đơn đặt chủ nhật vẫn cộng) ÷ 10; **không cho ghi đè tay** (chủ dự án chọn). Phần còn lại chia 5 làn như cũ.
- **Order-Flow (Bán hàng) chỉ hiện ngày dự kiến**, không hiện công suất / pcs / làn, không giải thích "vì sao ngày này" (chủ dự án 07/12). Tính pcs là việc của sản xuất.

## Quyền xem theo người (07/12/2026)
- **Phó GĐ Lê Công Hiếu (C077): tab Đơn hàng chỉ xem** – không sửa, không ghi Note, không gắn ★ / hạn riêng; không dùng Nhật ký, Kế hoạch vật tư, Bàn giao xưởng, Duyệt định mức, Nhân sự. Danh sách ở `CHAN_NV` (tests/chan-nv/chan-nv.gs) + `CHAN_NV_WEB`.
- **Tài khoản Bán hàng: tab Hàng lẻ + POD chỉ xem** (cả 3 kênh lẻ), tra cứu theo mã đơn, không thấy tên người quét.
- **Dự kiến Đóng gói nhận = ngày Hoàn thiện nhận + 2 ngày** (chủ dự án 07/12).

## Kênh Kho chỉ theo đơn AIR / SEA (chốt với Bán hàng 05/12/2026)
- Mọi đơn kênh Kho phục vụ đi air / sea. **Sau khi OAKSEA19 đi xong (08/12): kiểm kho 1 lượt, xóa hết đơn Kho cũ, từ đó chỉ nhận đơn Kho theo từng chuyến AIR / SEA.**
- Đơn tháng 12 theo "Lệnh sản xuất đơn Kho tháng 12/2026" (tổng hợp 03/12): AIR Amazon 09/12 (80) · AIR Houston 10/12 (156) · AIR Houston 25/12 (226) · OAKSEA20 tàu 18/12 (1.682 = GĐ1 EVO 532 · GĐ2 Z Wave + Cuebots 414 · GĐ3 còn lại 736) – tổng 2.144 sp ≈ 4.366 pcs. Người ký: Giám đốc sản xuất.
- PDF "Lệnh sản xuất": **làm trên web (cách A, chốt 05/12)** – tab Đơn hàng → ⋯ → Lệnh sản xuất; tiêu đề theo kênh, chọn đơn muốn in. Kênh hiển thị: **bỏ A ĐÔNG, NỘI ĐỊA vào chỗ đó, OEM xuống cuối** (05/12).

## Tab theo dõi hàng lẻ + POD (chốt + làm 05/12/2026) – [[KPI Hàng lẻ + POD – tem QR (05-12)]]
- Làn lẻ + POD có người phụ trách riêng: **Lâm (PP In UV) → Thắng (PP Hoàn thiện) → Linh (PP Đóng gói)** → giao khách. Vấn đề: đơn tăng đột biến, thiếu nguyên liệu gây trễ, mỗi đơn 1 cây 1 mã, hỏng làm lại khó kiểm soát; hàng lên Đóng gói còn chờ lâu mới xuất. Số liệu 05/12: ~360/381 dòng lẻ đang mở không có số nào sau UV trên Sheet.
- Chủ dự án chốt: tab riêng theo dõi **từ UV → HT → ĐG → Đã gửi khách**; **web tự ghi ngược vào Sheet đơn, không nhập tay cột UV / HT / ĐG của hàng lẻ nữa**; quyền xem / thao tác **chỉ Linh, Thắng, Lâm + chủ dự án** (ổn rồi mới mở cho ban điều hành).
- Phương án (chuyên gia product-manager): C = bấm chọn theo từng đơn (nhật ký riêng, tìm theo số cuối mã đơn, nhận nhiều cây một lần, Hỏng → làm lại, Đã gửi), QR để sau. Hiện các bạn dán băng dính ghi tay mã đơn lên gậy + chuôi từ lúc ra khỏi phòng In UV – chủ dự án chưa rõ QR có lợi hay thêm việc → **chốt làm QR trước** (quét tự ghi web + Sheet); 1 tem / cây dùng suốt các công đoạn – ai quét = bộ phận đó nhận; quét hiện mã đơn + SKU + yêu cầu custom; 3 tab kênh card theo ngày đặt (đơn đã sang công đoạn thì không hiện ở tab kênh), tab trạng thái card theo ngày nhận.

## Công suất tính theo PCS (ban lãnh đạo, 01/12/2026)
- **Công suất nhà máy 16.000 pcs/tháng** (thay cách tính 8.000 sp/tháng). **1 pc = 1 ngọn hoặc 1 chuôi hoặc 1 tay nối; 1 gậy (chuôi + ngọn) = 2 pcs; 1 COMBOMAX (gậy + nối) = 3 pcs**; phụ kiện (găng, bao, ốc tăng trọng) = 0. Gậy 1 khúc (One Piece 1450) tạm tính 1 pc – chờ chốt. Quy đổi bằng bộ phân loại web `plPhanLoai_` (GAY 2 · GAY1K 1 · NGON / CHUOI / NOI 1 · PK 0) + COMBOMAX 3.

## Kênh NỘI ĐỊA (chốt 01/12/2026)
- **Tab NỘI ĐỊA là kênh mới THAY tab A ĐÔNG** – KHÔNG phải đơn kho. Web xếp NỘI ĐỊA vào **làn 5 (A Đông · Nội địa)** như A ĐÔNG (trước đó tab mới mặc định vào làn Kho). Khi cộng số theo kênh: NỘI ĐỊA tính riêng, không gộp vào Kho.

## Quy trình sản xuất (31/10) – phần thuộc mảng này
- (23/11) **Order-Flow mở cho mọi TP / PP – chỉ xem**: Bảng đơn nhà máy + Lẻ / POD đã xong + thông báo đổi deadline, toàn bộ nhà máy; KHÔNG thấy danh sách đơn Bán hàng gửi, không tạo / duyệt / đề nghị ưu tiên / thử trước khi đặt. – [[Nhật ký thay đổi]]
- (14/11) **Đơn hàng giao nhận**: BĐH + TP/PP vào tab Đơn hàng, TP/PP xem tất cả, ghi bộ phận mình; **ghi thẳng vào Sheet đơn** (thay "chỉ đọc" 31/10), không đè ô công thức; bộ phận sau xác nhận ngày hẹn; màu Carbon Navy toàn web nền tối, bảng đơn tương phản rõ. – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]
- 01/11: **Luôn rà logic để sắp xếp theo cách dễ nhìn, dễ theo dõi, dễ tổng hợp nhất.** Đơn hàng: nhóm chuôi / chuôi nhảy / ngọn; gậy đánh / nhảy / phá (ngọn lẻ cũng vậy), trong nhóm xếp full carbon → mix carbon+glassfiber → glassfiber. Đơn hàng ra tab riêng dưới tab Quy trình. Có nhánh POM Ngọn Taro → Phôi Thô. – [[KPI Quy trình sản xuất]]
- 01/11 (trả lời 4 câu hỏi): tab Đơn hàng **chỉ chủ sở hữu**, **có** "Thay đổi hôm nay" (web KPI tự lưu bản chụp đơn mỗi ngày vào sheet riêng, Sheet đơn vẫn chỉ đọc); cân bằng tải theo **số sản phẩm/tháng sửa được** (mặc định 9.000, 26 ngày); gộp công đoạn **chỉ để xem + tư vấn** (không đổi danh mục KPI); **Phá nhảy là nhóm riêng** (Đánh / Nhảy / Phá / Phá nhảy), GF vỏ carbon tính là Mix. – [[KPI Gộp công đoạn và tiến độ BTP]]
- 02/11 (phiên mới, 4 câu hỏi): đơn quá hạn > 30 ngày hiện ở **thẻ riêng mở sẵn**; nhãn chất liệu **2 chip "Chuôi:" / "Ngọn:"**; Thống kê lấy **tất cả** đề xuất Lean + giữ phần có giá trị, **mỗi thẻ có chú thích dễ hiểu để trình bày cho người khác**; Sửa quy trình làm **cả A (kéo thả trên lưu đồ) và B (danh sách ↑↓)**, điện thoại không hiện lưu đồ. – [[KPI Quy trình sản xuất]]
- 02/11 (tiếp): Sheet đơn **thường không có cấu hình** sản phẩm → **báo sản phẩm mới ở Việc hôm nay**; cấu hình sửa trên web (dòng gậy mới = tên + chữ nhận diện + cấu hình; loại chuôi / ngọn / tip: chất liệu, kiểu, thêm mới, chỉ ẩn khi đã dùng); **tự đọc tab kênh mới** có cột chuẩn. Yêu cầu **PDF hướng dẫn chi tiết** 2 tab (tổng quan, thông tin, chức năng, diễn giải, thao tác, phân tích thống kê). – [[KPI Quy trình sản xuất]]

## Đơn hàng – ưu tiên, gậy 1 khúc (15/11 chiều)
- Bậc 1 chỉ đơn lẻ thường, lẻ custom, POD (Dealer ra khỏi bậc 1); Kho = kho Amazon / bán lẻ nước ngoài, **kênh chủ chốt**, không xếp sau.
- Thực tế dành **10–13%** công suất (310 sp/ngày) cho đơn lẻ + POD. Đơn lẻ hẹn **10 ngày từ ngày đặt** trong mã đơn, quá thì cảnh báo.
- Gắn "ưu tiên": Giám đốc (C019), 2 Phó GĐ sản xuất (**C056 = chính chủ dự án** – đừng hỏi lại, + C077), Đinh Kim Loan (C067). 4 tài khoản này sửa được **deadline đơn** (mọi tab, lưu ngược vào Sheet) và **Note**.
- Gậy 1 khúc: bản **1480 dài hơn 30 mm ở đầu**, côn giữ nguyên → đầu Ø12.2; bản 1450 → Ø12.5. Không cần nút "Lưu tất cả".
- Tab "Đến hạn 10 ngày" trong Sheet đơn: làm mới **7h sáng**, cho nhập ở đó rồi chép về tab kênh; quyền như tab Đơn hàng (TP: SL + hẹn xưởng mình; 4 tài khoản: deadline + Note) – chốt 15/11 khuya: **chỉ giới hạn quyền trên web, Sheet để mở** (TP vẫn gõ thẳng Sheet); sau này chủ dự án sẽ đề xuất khóa Sheet khi mọi người quen web. Web gợi ý ngày hẹn, deadline sớm hơn **chỉ cảnh báo** (không chặn).
- Lưu đồ nhà máy: **mọi ngọn đều qua Hoàn thiện** (không có đường ngọn lẻ Ngọn Tip → Đóng gói). Bảng đơn: "Đến hạn 10 ngày tới" là 1 mục trong bảng; ô đầu trang là "Lẻ / POD quá 10 ngày".
- TP chỉ nhập số của xưởng mình; **deadline đơn do ban điều hành ghi**.
- Gậy 1 khúc: tên "1 KHÚC" / "ONE PIECE" / "GMK", glassfiber nguyên cây 1450 / 1480, không ren, tip 12.5 / 12.2, nhóm thống kê riêng, có bản vẽ.

## Order-Flow + bảng đơn (chốt 22/11)
- Tab "Đơn bán hàng" đổi tên **Order-Flow**. Bảng đơn nhà máy: mỗi đơn 1 thẻ kiểu ORDER·FLOW (Đặt · Thiếu · **Đã trả khách** · **Tồn kho + ĐG**), Bán hàng xem đủ; "Tất cả" trộn mọi kênh theo deadline; tìm mã SP chỉ hiện dòng khớp; Bán hàng có kính bản Nhẹ. Mọi người xem đơn bằng **máy tính** → thiết kế / demo bản máy tính trước.
- Tab Đơn hàng › Tất cả đơn: **mỗi đơn 1 thẻ** nhưng giữ phong cách / cột như Google Sheet; đơn xếp theo deadline gần nhất.
- Đổi deadline bất kỳ đơn nào → **thông báo rõ ở Order-Flow** cho Bán hàng (cả sửa trên web và sửa thẳng Sheet).
- Có cảnh báo khi Đã trả khách + Tồn kho/ĐG > Số đặt. Không đụng app ORDER·FLOW riêng.
- Công suất & deadline: bảng theo kênh (Dealer → Kho → OEM → A Đông, hạn sớm trước), card theo ngày đến hạn (quá hạn + 30 ngày), card riêng Lẻ + POD. Đơn lẻ / POD đã xong: chỉ 3 ngày làm việc gần nhất.

## Hạn riêng từng mã (chốt 21/11)
- Ưu tiên 1 mã đi sớm hơn deadline cả đơn = **hạn riêng lưu trên web**, không đổi deadline Sheet (hạn khách). Quyền như gắn ★. Web tính lại ngày dự kiến mọi đơn; Bán hàng thấy "nhà máy ưu tiên mã … (mục tiêu nội bộ)".

## Giao diện sáng (03/11) – phần thuộc mảng này
- (03/11) Mã "ƯU TIÊN": mục mới trong tab Đơn hàng (chỉ chủ sở hữu), chỉ đơn đang làm (bỏ "Đơn hàng HT"), chỉ tính chữ "ưu tiên" (không tính nền vàng), chữ ở ô mã đơn = cả đơn ưu tiên.
- (07/11) Tab Đơn hàng: **làm lại toàn bộ** (3 ô trả lời, 3 nhóm xem, ⚙ Cài đặt, ⋯); tab Sheet **"ĐƠN ƯU TIÊN" là nguồn mục Ưu tiên**, không cộng vào tổng đơn; ở tab Đơn hàng thu gọn cơm trưa + Tết, Rhino không che số liệu. – [[KPI Quy trình sản xuất]]
- (07/11) Đơn hàng: thanh % **2 màu** ở mọi danh sách đơn; **POD-ECOMSTONE** là kênh chuẩn; sản lượng nhập ngày = thiếu hôm trước − thiếu hôm nay cùng đơn; công suất **350 sp/ngày cho mọi hàng sản xuất**, thứ 2 – thứ 7, ngày lễ điền sẵn + sửa trên web; báo cáo lãnh đạo PDF + Excel có **theo kênh · người đặt** và **đơn deadline trong tháng kèm %**. – [[KPI Quy trình sản xuất]]
- (07/11) Tab **HT-<năm>** (đơn đã hoàn thiện, chép cả đơn, có khi còn thiếu) dùng để tính sản lượng + báo cáo "đã hoàn thiện" (OTIF, fill rate); không bao giờ là kênh. – [[KPI Quy trình sản xuất]]
- (07/11) **Không sửa app ORDER·FLOW**, chỉ sửa web KPI. Web KPI là nguồn số cho lãnh đạo; **không lạm dụng bản chụp**: đơn hoàn thiện đọc thẳng tab HT-<năm> (không có ngày xong → tháng theo hạn), sản lượng = Đóng gói theo nhật ký KPI, báo cáo 3 tháng. Email báo cáo **chỉ gửi chủ sở hữu**, 8h thứ 2 – thứ 7. Lấy từ ORDER·FLOW: sửa đọc Sheet + gộp dòng trùng, lễ âm lịch + ưu tiên khi trùng hạn, công đoạn + hẹn trả + phân bố thời hạn, báo cáo có quyết định cần duyệt + ô ký + 8 đơn trọng điểm. – [[KPI Quy trình sản xuất]]
- 07/11 tối: **giữ tháng 8** trong so sánh 3 tháng (không bỏ); tab HT: suy kênh theo tiền tố mã đơn; dòng chuyển HT còn thiếu cả đơn = **đơn hủy / dừng sản xuất** (không tính fill rate); **giữ** sheet cầu nối. – [[KPI Quy trình sản xuất]]
- 07/11 tối: **không cần** khai kênh cho các tiền tố mã đơn lạ (ORDER, RESTOCK, SEYBERT…) – ghi "Chưa xác định". Đừng hỏi lại. – [[KPI Quy trình sản xuất]]
- 07/11 khuya: **Thống kê thành tab chính** dưới Đơn hàng, **chỉ chủ sở hữu**; giữ thống kê cũ ở từng tab + tổng hợp ở Thống kê; báo cơm phải có **số người không báo**; làm hết một lần. KPI tháng đang chạy (tạm tính) không đem so – dùng tháng đã chốt. – [[KPI Quy trình sản xuất]]
- 15/11: **Bậc ưu tiên đơn hàng 3 bậc** (thay 5 bậc 13/11): 1 = Web lẻ thường + Web lẻ custom + mọi tab POD; 2 = đơn trễ hạn (quá deadline hoặc có trong tab TRỄ HẠN) + đơn ưu tiên; 3 = còn lại; trong bậc deadline sớm trước. – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]
- 15/11: **Note mã hàng** = cột LOẠI PHÔI của Sheet đơn; mọi người xem tab Đơn hàng đều thấy; chỉ C019, C056, C067 tạo / sửa / xóa; một Note mỗi mã. – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]
- 15/11: **Phôi gậy 2 khúc tách 2 nhánh** (chuôi → Sơn, ngọn → Ngọn Taro), ghi chung 1 ô 2 dòng trong Sheet; số cũ tính cho cả 2; mỗi nhánh do bộ phận nhận xác nhận hẹn. – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]
- 15/11 (sau): **DEALER lên bậc ưu tiên 1** cùng Web lẻ thường, Web lẻ custom, POD. – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]
- 16/11: **Công suất tính hạn chuẩn: trung bình 310 SP/ngày mỗi bộ phận; riêng Phôi thô 350 ngọn/ngày và 250 chuôi/ngày.** Đệm chung trước Đóng gói **2 ngày** (đồng ý đề xuất chuyên gia). – [[KPI Học hỏi ERPNext (16-11)]]
- 14/11 (phiên mới): **Hạn chuẩn bộ phận** – số ngày theo SL từng dòng (A); Hoàn thiện 1 hạn (giao Đóng gói), lùi đủ 2 lượt ngọn; TP/PP chỉ thấy bộ phận mình, ban điều hành thấy hết; bỏ dòng trễ > 30 ngày; công suất mỗi bộ phận 1 số, Phôi tách chuôi / ngọn. – [[KPI Học hỏi ERPNext (16-11)]]
- 14/11 (sau): **Ngày dự kiến xong theo 2 làn** – 30% công suất cho Dealer / Web lẻ / POD, 70% đơn khác (thay 3 bậc khi tính ngày); đơn lẻ không ghi deadline vì luôn xong trong 7–10 ngày → hạn ngầm ngày đặt + 10; đơn trễ > 30 ngày chờ kênh đặt hạn mới (xác nhận = đặt Hạn mới); hiện cả 2 ngày dự kiến (công suất ⚙ và thực đo). – [[KPI Học hỏi ERPNext (16-11)]]
- 16/11: Phôi gậy 2 khúc có 2 ô "Giao tiếp cho bộ phận" (chuôi → Sơn, ngọn → Ngọn Taro). – [[KPI Đơn hàng giao nhận theo bộ phận (14-11)]]

## Đơn hàng – bậc ưu tiên, làn lẻ, hạn đơn lẻ (chốt 16/11)
- (ĐÃ THAY 28/11 – nay là kênh riêng) **Tab ĐƠN ƯU TIÊN = bản chép mã ưu tiên từ tab KHO** cho dễ nhìn – không đếm 2 lần; web khớp dòng Kho theo mã đơn + tên.
- **4 bậc** (16/11 tối gộp 4 + 5): 1 = Web lẻ thường + Web lẻ custom + POD (làn riêng **cố định 10%** công suất, **hạn 5 ngày** từ ngày đặt); 2 = trễ hạn (quá deadline / tên trong tab TRỄ HẠN) + ★ ban điều hành gắn; 3 = **Dealer + hàng ưu tiên ngang nhau**; 4 = A Đông + Kho + OEM + tab mới ngang nhau. Trong bậc: deadline sớm trước.
- **Ngày dự kiến xong chỉ tính theo công suất 300 sp/ngày** (⚙ Công suất) – KHÔNG mô phỏng hàng đi qua từng xưởng.
- **Bỏ hạn chuẩn trên bảng đơn** (không cần thiết); hạn chuẩn chỉ còn ở Công đoạn / email 8h.
- Ngày dự kiến xong: **giữ cách tính hiện tại** (không tự đẩy đơn gần xong lên – chọn B).
- Phôi 2 nhánh: chuôi bán lẻ chỉ cần nhánh chuôi (ngọn bán lẻ chỉ nhánh ngọn) là đủ.
- (16/11 tối) **Hàng ưu tiên CHỈ là mã có trong tab ĐƠN ƯU TIÊN** – chữ "ưu tiên" ghi trong Sheet KHÔNG tính. **Làn lẻ giữ 10%**, chấp nhận đợt trễ khi đang tồn đơn lẻ (không tạm nâng làn).
- (16/11 tối) **Hạn đơn lẻ theo kênh, tính NGÀY LÀM VIỆC (trừ CN + ngày lễ)** từ ngày đặt: Web lẻ thường 5–7, POD 7–10, Web lẻ custom 12–15. **Hạn cuối (7/10/15) để tính trễ + xếp lịch**, mốc sớm (5/7/12) chỉ cảnh báo vàng "sắp hết hạn". Thay cho hạn 5 ngày chung.
- (16/11 tối) **Giao diện kính dùng chung cho C019 (Giám đốc) và C067 (chị Kim Loan)** – `holoKinh()` trong `tests/holo/holo-web.js`; Đài quan sát vẫn chỉ chủ sở hữu.
- (16/11 tối) **Tab Thống kê mở cho Giám đốc C019 – chỉ xem** (máy chủ `tkQuyen_` cho layThongKe / layThayDoiDon; web mục vá 47 `tests/thong-ke-c019/`). Mục "Tốc độ web" vẫn chỉ chủ sở hữu.
- (16/11 tối) Mục **★ Đơn ưu tiên** trên bảng đơn hiện **dòng gốc ở tab KHO** (khớp mã đơn + tên) để nhập số được, ghi vào tab Kho; dòng tab ĐƠN ƯU TIÊN không thấy ở Kho chỉ xem.
- (16/11 tối) Sau cắt giảm: **trưởng / phó phòng / quản lý xưởng tính là người sản xuất** (lưu đồ toàn nhà máy: người làm + có mặt theo điểm danh; giám đốc không tính) – `qtTinh` trong `tests/quy-trinh/quy-trinh-web.html`.
- (16/11 tối) **Nút ☰ mở menu trên máy tính = nút kính trong thanh tiêu đề, cạnh logo KPI** (bản 1 nút nổi bị chê xấu) (menu vẫn ẩn, rê chuột mép trái vẫn hiện) – mục vá 49 `tests/menu-nut/`.

## Đơn hàng – hủy / bớt + Bán hàng (16/11 khuya)
- (22/11, thay quyết định 17/11) **Bán hàng xem bảng đơn nhà máy dạng thẻ kiểu ORDER·FLOW, thấy Đặt / Thiếu / Giao từng mã** (vẫn không thấy tiến độ bộ phận, ghi chú, người đặt); tài khoản Bán hàng dùng giao diện kính bản Nhẹ.
- (17/11 – đã thay 22/11) **Bán hàng xem bảng đơn nhà máy: TẤT CẢ đơn đang làm, chỉ 4 cột** Mã đơn · Mã sản phẩm · Số đặt · Deadline (không thấy tiến độ bộ phận, còn thiếu, ghi chú).
- (17/11 tối) **Thử nhận đơn: chọn kênh; "Hẹn khách an toàn" = xếp cuối làn + 6 ngày làm** (thay + 20%).
- (17/11 tối, thay mục ngay dưới) **5 LÀN công suất: 1 Lẻ + POD 10% · 2 Dealer 20% · 3 Kho 50% · 4 OEM 5% · 5 A Đông 15%** (chủ dự án nâng Dealer 10 → 20% sau khi xem mô phỏng). Làn hết việc trong ngày → phần dư **DỒN HẾT theo thứ tự Dealer → Kho → OEM → A Đông** (rồi Lẻ + POD) – chủ dự án đổi 17/11 tối, thay chia theo tỷ lệ. Trong mỗi làn: trễ hạn + ★ + hàng ưu tiên + tên trong tab TRỄ HẠN trước, rồi deadline sớm trước, bằng hạn thì gần xong trước. Tab kênh mới: tạm vào làn Kho – chọn làn cho tab mới làm sau.
- (17/11 tối, ĐÃ THAY bằng 5 làn) **Thứ tự bậc làn chính ĐỔI: 2 = DEALER (kể cả khi trễ – chỉ xếp theo deadline nên Dealer trễ tự lên đầu) → 3 = trễ hạn + ★ + hàng ưu tiên (tab ĐƠN ƯU TIÊN) ngang nhau → 4 = còn lại.** Thay quyết định 16/11 "hàng ưu tiên ngang Dealer". Làn lẻ / POD 10% (bậc 1) giữ nguyên.
- (17/11 tối) **Hủy / bớt / tạm dừng không thay đổi gì trên Sheet đơn** (không tô màu) – chỉ trên web. **Tab ĐẾN HẠN 10 NGÀY chuyển ra file riêng "Đơn đến hạn 10 ngày (web)"**, xóa khỏi Sheet đơn.
- (17/11) **TẠM DỪNG SẢN XUẤT:** C019 / C056 / C067 dừng mã hoặc cả đơn (lý do bắt buộc); chạy lại bằng tay (ngày hẹn chỉ để nhắc); deadline giữ nguyên, lúc chạy lại cho đặt deadline mới; đơn dừng vẫn hiện (nhãn vàng, bộ phận vẫn nhập số), không tính vào công suất / ngày dự kiến / kín lịch / trễ hạn / tab 10 ngày; Sheet tô vàng nhạt.
- (17/11) **Bảng đơn nhà máy có thống kê theo kênh (đơn · SL đặt · còn làm · xong ~) + "nhà máy kín lịch đến ngày …"; các ngày này cộng dư ~1 tuần = 6 ngày làm việc** (khác ngày dự kiến từng đơn: +2).
- (17/11) **Ngày dự kiến xong cho Bán hàng = ngày bảng đơn mô phỏng + 2 NGÀY LÀM VIỆC** (trừ chủ nhật + ngày lễ) cho chắc.
- (17/11) **Giai đoạn 2: cảnh báo trước ~14 ngày (Google hiện hộp cảnh báo + web ghi nhật ký sửa tay), rồi chủ sở hữu bấm khóa hẳn.** Bỏ qua việc 2 CN thai sản C454 / C451 (không làm).
- Thứ tự mã trong đơn (3/5) nằm ngay ô Mã đơn, **không** thêm cột STT.
- Giai đoạn 1: Claude tự tạo tài khoản Bán hàng (chủ sở hữu toàn quyền xử lý); nhập từng dòng + dán Excel; C019/C056/C067 duyệt rồi web chép vào tab kênh; Bán hàng chỉ xem đơn của mình + tiến độ. – [[KPI Thiết kế trang Đơn hàng và chuyển từ Sheet sang web (16-11)]]

## Đơn hàng – trả lời các câu còn mở (18/11)
- **Giới hạn số đề nghị ưu tiên / tuần: KHÔNG CẦN** – đừng đề xuất lại.
- **Xử lý deadline đơn Kho (hạn mới thực tế / tăng % Kho / ★): CHƯA CẦN** – không nhắc lại trừ khi chủ dự án hỏi.
- **Làm phần "Vì sao đơn này xong ngày này": CÓ** (chờ làm rõ cách hiện trước khi code).
- **Điều chốt sau họp Bán hàng: chủ dự án bàn với Giám đốc rồi chốt sau** – không hỏi dồn.
- **Tab POD-ECOMSTONE**: chưa có đơn nào nên cầu nối trống – không phải lỗi, không cần sửa.

## Báo cáo buổi sáng qua Gmail (chốt 29/11)
- Nâng cấp email đơn hàng tự gửi sẵn có (đang về đúng Gmail chủ dự án): gửi **7h30, thứ 2 – thứ 7**; nội dung **như báo cáo đầy đủ gửi Giám đốc sản xuất**; dạng **thân email tóm tắt + PDF đính kèm đầy đủ**, số chốt đến hết hôm qua. Không dùng Zalo / thông báo điện thoại cho việc này. – [[Bàn giao phiên]]

## 06/12 – người quét thay + sổ Đóng gói + bàn giao kênh khác
- Người quét thay hàng lẻ: **3 trưởng phòng (In UV C083, Hoàn thiện C043, Đóng gói C069) + ban điều hành tự thêm người trên web**.
- Sổ sản lượng Đóng gói: **sổ riêng Tuyết Anh tự nhập** (ngọn, chuôi, nối, gậy, combo), KHÔNG tính theo Sheet đơn (số trên Sheet chưa sát thực tế). Định mức tháng = số ngày làm việc × **620 pcs/ngày**.
- Bàn giao kênh khác (Dealer, Kho, Nội địa, OEM): các xưởng bàn giao theo **mã sản phẩm + số lượng**, luôn làm dư để bù hỏng / xếp đơn sau → chỉ là bản bàn giao nắm số lượng giữa xưởng, **chưa nối trạng thái đơn**. Riêng **Dealers: Hoàn thiện giao Đóng gói ghi rõ thuộc đơn nào**.


- **07/12 (chủ dự án, sau rà soát):** deadline vẫn tính theo công suất pcs ở ⚙, trang Công suất hiện thêm công suất thực đo + cảnh báo; **đơn lẻ / POD quá hạn ngầm tính vào Trễ hạn chính** (bảng, báo cáo, email); **không** đặt thời gian tối thiểu mỗi đơn (giữ đệm +2/+6).

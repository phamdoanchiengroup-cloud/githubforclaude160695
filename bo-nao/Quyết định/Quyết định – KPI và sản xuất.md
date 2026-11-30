# Quyết định – KPI và sản xuất

Liên quan: [[Quyết định của chủ dự án]] · [[Quyết định – Đơn hàng]] · [[Quyết định – Giao diện]] · [[Quyết định – Chung]]

Phần "KPI và sản xuất" tách từ [[Quyết định của chủ dự án]] ngày 29/11/2026 (giữ nguyên chữ, chỉ chuyển chỗ). Mảng này: KPI, định mức, xếp loại, hồ sơ, kỹ năng, quy trình + lưu đồ xưởng, cấu hình gậy, nhân sự. Mục cũ có nhiều mảng thì mỗi file giữ phần thuộc mảng mình, tiêu đề ghi "– phần thuộc mảng này".

## Định mức (21/10)
- **Đổi định mức là áp cho cả tháng đang làm**: toàn bộ sản lượng tháng đó tính theo định mức mới (thay cách áp theo ngày của bản 18/10). **Kể cả tháng đã chốt**. (22/10: Bảng KPI tháng đang làm luôn tính trực tiếp nên không cần Chốt bù.) – [[KPI Phân tích định mức]]
- **Mốc định mức (22/10 tối): người khá (top 25%) đạt 90%**, gộp 3 tháng gần nhất, bỏ người đột biến (> 1,5 × người khá) và người mới (tài khoản / vào làm trong 2 tháng). Công đoạn 2–3 người vẫn gợi ý (không dùng ngưỡng 5 người). Không thêm mã "giờ không sản xuất". Trước đó: trung vị 85%, không tính người học việc (22/10). Không phân công đoạn "chính / phụ" – công đoạn nào cũng là chính (22/10). – [[KPI Phân tích định mức]]
- Phân tích định mức chỉ gợi ý **nâng** định mức lỏng về mốc 85%. **Không gợi ý hạ** định mức chặt – có thể đang đào tạo nhân viên mới (chủ dự án đã nói từ trước, nhắc lại 21/10). – [[KPI Phân tích định mức]]

## Xếp loại (22/10)
- ~~Thang 22/10: S ≥ 95, A+ ≥ 90, A ≥ 85, B ≥ 80, C ≥ 70, D < 70~~ – **thay 23/11**.
- **28/11: Tab ĐƠN ƯU TIÊN là KÊNH RIÊNG** (THAY quy tắc 16/11 "bản chép, không cộng"): đơn ưu tiên CHỈ ghi ở tab ĐƠN ƯU TIÊN (đã xóa dòng trùng ở tab KHO); tính vào làn Kho, xếp đầu làn; mọi cột đọc / ghi ở tab đó; web có nút lọc riêng "ĐƠN ƯU TIÊN". Bảng trạng thái đơn: mã đơn chỉ ở đầu thẻ đơn (bỏ ô mã đơn từng dòng). – [[Nhật ký thay đổi]]
- **28/11 tối: Đơn ở tab ĐƠN ƯU TIÊN tính vào KÊNH KHO trong MỌI số liệu và hiển thị – không phải kênh riêng** (vẫn đọc / ghi tab đó, giữ nút lọc ★ Đơn ưu tiên). **Cột Mã sản phẩm chỉ hiện SKU, bấm ▾ xem tên** (bảng trạng thái đơn + Order-Flow; chưa có SKU thì hiện tên). – [[Nhật ký thay đổi]]
- **28/11: Bỏ mục Kỹ năng khỏi web** (ẩn với mọi vai trò, dữ liệu giữ). **Bảng trạng thái đơn mặc định ẩn cột các xưởng** (TP / PP thấy cột bộ phận mình; nút Hiện cột các xưởng). Bố cục: Order-Flow 12 thẻ / lần, Nề nếp 1 xưởng, form quản trị thu gọn, Tổng quan đơn hàng lên đầu, băng Tết / Rhino chỉ ở trang chính. – [[Nhật ký thay đổi]]
- **28/11: Danh mục SKU chuẩn = file `SKU.xlsx` (sheet DATA (SKU))** – khác file SEA thì theo SKU.xlsx. – [[Nhật ký thay đổi]]
- **28/11: Order-Flow + tab Đơn hàng hiện SKU chữ to, tên sản phẩm chữ nhỏ** (tên chưa có SKU thì hiện tên như cũ); bảng tên → SKU giữ trong code, chủ dự án gửi file bổ sung để Claude cập nhật. Đơn **Web lẻ (thường + custom): cột Loại phôi = ghi chú đơn**, hiện chữ nhỏ dưới tên ở Order-Flow. – [[Nhật ký thay đổi]]
- **28/11: Màu giao diện = phương án 1 Raven Teal · Seagrass Grey · Apricot Flare** (thay Graphite Platinum 22/11) cho mọi tài khoản nền tối; công nhân giao diện mới giữ nền sáng, chỉ đổi màu nhấn cam; nền sáng (nút mặt trời) đổi màu nhấn cam; giao diện kính (ban điều hành, Bán hàng) giữ nguyên. Đã xem và bỏ: Navy / Fog / Aqua, Butterscotch Gold / Graphite / Cobalt. – [[Nhật ký thay đổi]]
- **28/11: XẾP LOẠI CÔNG NHÂN THEO THỨ HẠNG TRONG XƯỞNG A+ / A / B / C** – thay thang 4 bậc: KPI < 70 → C; trong số ≥ 70, N người đầu A+, N người cuối B, còn lại A (N = 1 / 2 / 3 khi xưởng < 10 / 10–15 / > 15 công nhân, đếm tổng công nhân có KPI); ít người ≥ 70 ưu tiên A+; bằng điểm xét Chất lượng → Sản lượng → An toàn → Tuân thủ; Thiếu công không xếp; 50–80% công hạ 1 bậc sau khi xếp; đúng 70% vẫn xếp. TP / PP: ngưỡng A+ ≥ 90, A 80–89, B 70–79, C < 70. Áp T11 + ngược T9, T10. – [[Nhật ký thay đổi]]
- (28/11) **3 cột Đóng gói của hàng ưu tiên đọc từ tab ĐƠN ƯU TIÊN** (thay số tab KHO, không cộng); tiến độ bộ phận vẫn đọc tab KHO. Báo cáo tháng PDF có bảng KPI đầy đủ từng xưởng. – [[Nhật ký thay đổi]]
- (30/11) **Cấu hình gậy**: thêm phíp Mika 3/7, cổ ngọn Epoxy AB, mục "Cục nặng chuôi" có / không, tip Time 1 / 2 / 4 Crystal, Time 9 xanh **2** đen. **Tip tên có crystal / clear = chỉ phần pad, thường 2 lớp: pad đen 1 mm + pad trong suốt 1 mm.** – [[Nhật ký thay đổi]]
- (30/11) **Báo cáo tháng có nút Tải Excel, chỉ 3 trang**: KPI quản lý · KPI công nhân theo xưởng · Thống kê nghỉ (PDF giữ đủ mục). – [[KPI Báo cáo tháng]]
- ~~**23/11: thang 4 bậc A ≥ 90 · B 80–89 · C 70–79 · D < 70** (+ Thiếu công; 50–80% ngày công hạ 1 bậc). Bỏ hẳn S / A+, áp ngược mọi tháng đã lưu (kể cả T9, T10). HC – Kế toán làm lại bảng thưởng theo 4 bậc (chủ dự án tự báo). Đừng đề xuất lại 3 bậc ABC. – [[KPI Thang xếp loại]]

- **Không dùng trần hiệu suất sản lượng** để ép người giỏi về 90–95% (22/10: "người ta làm được nhiều thật thì phải được ghi nhận"). Giữ `TranKPI` = 500; muốn người giỏi nhất quanh 90–95% thì chỉnh bằng định mức. – [[KPI Phân tích định mức]]

## Hồ sơ nhân viên (22/10)
- Đăng nhập mà hồ sơ thiếu thì phải điền đủ mới dùng tiếp. **Không bắt buộc: chủ sở hữu, ban điều hành, tài khoản nhóm báo cơm tổng (dùng chung), bếp; mọi tài khoản còn lại đều bắt buộc.** – [[KPI Hồ sơ bắt buộc]]
- Danh sách ban điều hành & hành chính nhân sự ở tab Nhân sự: **chỉ chủ sở hữu xem**. – [[KPI Hồ sơ bắt buộc]]

## Kỹ năng (22/10)
- Chủ dự án giao: "cứ làm thứ tốt nhất, tham khảo chuyên gia". Đã chốt theo 2 chuyên gia: 4 cấp ILUO, trọng số A/B/C do BĐH đặt, cấp 3–4 BĐH xác nhận, hạn 24 tháng, điểm chỉ mô phỏng – chưa gắn lương. – [[KPI Kỹ năng]]
- Quy tắc làm việc mới: sau mỗi lần sửa phải rà lại toàn bộ logic code, logic hiển thị và công thức (đã ghi vào CLAUDE.md).

## Quy trình sản xuất (31/10) – phần thuộc mảng này
- Tab "Quy trình sản xuất" (gộp Kỹ năng): làm theo **phương án C**. Giai đoạn 1 cân bằng 9 xưởng; Claude soạn quy trình nháp, TP/PP chỉ sửa. **Tab chỉ mở cho tài khoản chủ sở hữu** cho tới khi chỉnh xong. Kiến trúc **B**: mảnh tải sau `QuyTrinh.html` trong web hiện tại (không làm web riêng). Câu hỏi giờ ca / số máy / ai sửa: chủ dự án thấy khó → Claude tự lấy (giờ = ô chỉnh trên màn hình, máy từ sheet MayMoc, quyền = chỉ chủ sở hữu). – [[KPI Quy trình sản xuất]]

- 01/11 (khuya): **KHÔNG gộp công đoạn tính KPI** (định mức khác nhau, chủ dự án sẽ họp từng trưởng phòng) – gộp nhóm **chỉ để vẽ lưu đồ xưởng**, lưu đồ xưởng phải **vẽ theo kiểu lưu đồ toàn nhà máy** (thẻ + đường nối). Nhịp ~368 sp/ngày "khá sát". Tiến độ BTP: chọn **cách A** (từ nhật ký KPI), Claude chọn sẵn bước xuất mỗi xưởng, chủ dự án sửa trên web. Thêm nhánh **CNC cấp "đầu gậy lết" cho Sơn**. Cần bảng **đầy đủ cấu hình gậy** đã tổng hợp. – [[KPI Quy trình sản xuất]]
- 02/11: CNC còn cấp **tip bán lẻ thẳng cho Đóng gói** (đã thêm luồng). **Sơn và In UV không làm ngọn**; Sơn **ghi mỗi lớp sơn thành 1 lần riêng**; câu hỏi tip (1 phôi ra 2 tip hay bán riêng) chủ dự án chưa rõ. Chủ dự án yêu cầu chuyển phiên mới (phiên quá dài). – [[KPI Quy trình sản xuất]]
- 03/11: **mở tab Quy trình cho trưởng / phó phòng** – chỉ xưởng mình; xem Từng xưởng + Con người + Sửa + lưu đồ nhà máy không số; sửa = **gửi đề xuất, chủ sở hữu duyệt**; được sửa luồng giao đi từ xưởng mình; **tab Đơn hàng giữ chỉ chủ sở hữu**. – [[KPI Quy trình sản xuất]]

## KPI mới – áp từ tháng 9/2026 (chốt 21/11; tối 21/11: chốt lại T9, T10 trên web; vận hành ×5 + quên điểm danh −10/lần)
- **Bỏ học việc**: người mới tính sản lượng + xếp loại ngay từ ngày vào làm. Tháng 9–10 giữ cách cũ.
- **Kho** do Kế toán tự tính, không nằm trong KPI sản xuất. **Tiền thưởng** do HC – Kế toán làm từ loại / hạng; web KHÔNG tính tiền.
- Chuyên cần theo chấm công (HC-NS đề xuất): Nkp −15, không lương từ ngày 3 −5, đi muộn −2. Ngày công tối thiểu (chủ dự án giao Claude quyết): ≥80% bình thường, 50–80% hạ 1 bậc, <50% "Thiếu công".
- Trần CN 150%, xưởng 130%; không thêm giờ dừng máy (để CN có ý thức bảo trì); sau khi TP/PP duyệt chỉ chủ sở hữu sửa sản lượng.
- Chủ dự án cho rằng nhiều S / A+ là do **định mức chưa chuẩn** → hướng xử lý là chuẩn hóa định mức, không đổi thang loại.

## KPI và định mức (25/10)
- Bỏ khoản "Không nhắc CN nhập" của TP/PP với lượt phạt trễ không có vi phạm NHAPTRE (phạt trước 15/09): chỉ trừ khi công nhân thật sự bị trừ. – [[KPI Sửa lỗi 21-10 và dữ liệu sheet]]
- Cân Phôi – Phân Loại Phôi trả về 180 (chủ dự án tự sửa trên web). **Không giới hạn** mức nâng định mức mỗi lần (bỏ đề xuất 10%/lần). – [[KPI Phân tích định mức]]
- Người SL 0 cả tháng (Bùi Hoàng Anh, Trần Thị Thuỳ Dung, Tống Thị Mỹ Duyên, Nguyễn Thị Mai Nga) là nhân viên mới; **giữ trọng số** SL 70 / CL 20 / TT 5 / AT 5. – [[KPI Soát đổi định mức 22-10]]
- Video giới thiệu từ tư liệu Rhino: **tự dựng** (ffmpeg + hoạt ảnh), không dùng video AI tốn credit. – [[KPI Màn đăng nhập demo chờ duyệt]]

## Giao diện sáng (03/11) – phần thuộc mảng này
- (03/11) Lưu đồ từng xưởng (cả xem và Sửa quy trình) chạy **dọc từ trên xuống**: hàng = bước, cột = nhánh. Không quay lại kiểu ngang.
- (03/11) Phần đề xuất quy trình của trưởng / phó phòng ghi "Ban điều hành" duyệt, không dùng chữ "chủ sở hữu" (quyền duyệt hiện vẫn là tài khoản chủ sở hữu – đang hỏi có mở cho tài khoản Ban điều hành không).
- (03/11) Lưu đồ / bảng cân bằng: ghi đủ chức danh "1 TP · 2 PP · 2 TT · 18 CN = 23", tổng phải khớp danh sách đang làm / chấm công; tải tính theo **công nhân + tổ trưởng có mặt theo điểm danh** (không theo ngày có ghi KPI). Duyệt đề xuất quy trình: giữ chỉ owner.
- (03/11) Giai đoạn 2 (hạn từng xưởng): chủ dự án mang PDF đề xuất đi họp với GĐ sản xuất + trưởng phòng rồi mới chốt.
- (03/11) Bộ phận ngoài sản xuất (Kho, Bếp + tạp vụ, Ban điều hành, Xưởng May): **chỉ danh sách, không tính KPI**, tạm thời **chỉ chủ sở hữu thấy** (cuối tab Nhân sự). Ban điều hành = chủ dự án + tài khoản admin + trợ lý BĐH. Sửa theo chấm công chỉ: ngày vào làm, tên, mã, người thiếu; trạng thái / xưởng / chức danh bỏ qua. Đổi mã thì tên đăng nhập đổi theo, giữ mật khẩu. – [[KPI Nhân sự theo chấm công]]
- (07/11) Lưu đồ toàn nhà máy: ngọn lẻ → Đóng gói vẽ bằng **đường** (nét đứt cam) như POM / lết, không ghi chữ.
- 08/11: TB đi làm / ngày đặt ở **cả Nhân sự và Điểm danh**; nửa ngày = 0,5, đi muộn = 1. Tỷ lệ quản lý: **tổ trưởng tính vào CN**, không tính vào quản lý. Biểu đồ thâm niên / tuổi: nới rộng, ghi số người trên từng đoạn. – [[KPI Quy trình sản xuất]]
- 08/11: 33 người Marketing / Kinh doanh: tách 2 bộ phận; **chưa tạo tài khoản / chưa cấp mật khẩu**, chỉ danh sách + thống kê; cơm vẫn báo theo nhóm. Bộ phận ngoài SX chỉ cần **hồ sơ** (ngày onboard, chính thức, thử việc / chính thức, thâm niên, phép còn lại), không cần chấm công trên web. File Drive chung + nút "Cập nhật từ file". – [[KPI Quy trình sản xuất]]
- 08/11: **không hiện phép năm còn lại** ở Nhân sự ngoài sản xuất – "không cần bây giờ" (đừng đề xuất lại khi chưa được hỏi). – [[KPI Quy trình sản xuất]]
- 08/11: **giữ chức danh đúng như tài liệu gửi lên** – không tự sửa chữ (kể cả lỗi gõ như "Giám đóc", chữ hoa "Cửa hàng Trưởng"); chỉ bỏ dấu cách thừa. Áp dụng cho mọi dữ liệu chủ dự án gửi. – [[KPI Quy trình sản xuất]]
- 08/11: thêm nghỉ lễ **24/11 (Ngày Văn hóa Việt Nam)** hằng năm; **không sửa** chức danh Phạm Kiều Oanh (giữ "Trưởng bộ phận" Kho). – [[KPI Chính sách lương và cẩm nang]]
- 08/11: Cơ cấu lương do kế toán thiết kế – chủ dự án chỉ nhận thông tin, **không nhận xét / đề xuất về lương nữa**. Từ cẩm nang + bảng lương **chưa cần** đưa gì lên web: không nhắc hết thử việc / hợp đồng, không mốc thâm niên – phúc lợi, không DS xét tăng lương, không đề cử khen thưởng, không trang quy định cho công nhân, không cảnh báo đi muộn. Đừng đề xuất lại khi chưa được hỏi. **Thâm niên trên web giữ tính từ ngày vào thật, KHÔNG áp mốc 28/12/2022** (chủ dự án chốt 08/11: "Thâm niên của C110 giữ nguyên như trước, hơn 7 năm, đừng sửa"). – [[KPI Chính sách lương và cẩm nang]]
- 08/11: Điều phối sản xuất – làm việc **1, 2, 3** của `quan-ly-van-hanh` (cách đếm do Claude đề xuất, chủ dự án duyệt; việc xưởng cho TP + PP xưởng mình, chủ thấy tất cả, **hiện cả kênh / khách**, **chỉ xếp theo hạn đơn**; sức khỏe dữ liệu + tồn / nút cổ chai cho **chủ + Ban điều hành**). Việc 4 điều người: **chưa chắc, để sau**. Việc 5 sổ việc sau họp: không chọn. – [[KPI Điều phối sản xuất (08-11)]]
- 08/11: **"Tester" ở Ngọn Taro là joint tester thử ren chuôi cho khách** (phụ kiện), không phải ngọn → không tính vào chuỗi / dòng chảy ngọn. – [[KPI Điều phối sản xuất (08-11)]]
- 08/11: **Số Ngọn Taro (~450/ngày) là đúng; ngọn Glassfiber có đi qua Phôi Thô nhưng Phôi Thô ghi thiếu** bước Taro Ngọn Glassfiber → web cảnh báo "có thể ghi thiếu", không đổi cách tính. – [[KPI Điều phối sản xuất (08-11)]]
- 08/11: **Bỏ hẳn "Đón người mới"** (tab Nhân sự, web + máy chủ). Tab Nhân sự: Thêm NV đầu, Tìm + bộ lọc (xưởng, trạng thái, chức danh, thâm niên, độ tuổi), bảng bỏ Xưởng + KPI, thêm Thâm niên – mọi vai trò. **Tổng quan chủ sở hữu: bỏ "chưa khai báo sản lượng" + "cá nhân dưới 80%"**, dùng phương án Vừa của quan-ly-van-hanh **không có tỷ lệ lỗi** (chưa có số liệu); Đài quan sát làm lại đẹp hơn có hiệu ứng. – [[KPI Tổng quan chủ sở hữu và tab Nhân sự (08-11)]]
- 08/11: **Nhật ký sản lượng: sheet chính chỉ giữ tháng này + tháng trước, cũ hơn chuyển sang trang lưu trữ (không xóa). Nhật ký thao tác: giữ 2 tháng, cũ hơn xóa. Sao lưu tháng giữ 24 bản** (bản hằng ngày vẫn 30 ngày). Tăng tốc đăng nhập: chọn A (Sheets API + giữ nóng). – [[KPI Dọn dẹp hằng tháng và sao lưu (08-11)]]
- 08/11: **Cấu hình gậy** – tab riêng, bản vẽ tự vẽ theo thông số (phương án B); C077 đo + nhập, **Giám đốc SX C019 duyệt**; chỉ C019, C056, C077, C067 xem (tài liệu mật); PDF có dấu chìm + logo Rhino mờ; danh sách dòng gậy dùng chung Cấu hình sản phẩm; bản vẽ **ngọn / chuôi riêng, dựng đứng, cạnh nhau**, ghi Ø, chiều dài, cấu tạo trong, ren + vật liệu. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]
- 09/11: Cấu hình gậy – **cả 4 mã sửa được, C019 hoặc C056 duyệt, được tự duyệt**. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]
- 09/11: **Mọi thống kê / KPI / biểu đồ / lưu đồ tính tới hết hôm qua** (không tính ngày đang làm); vận hành trong ngày giữ nguyên. Sản lượng từng xưởng: bấm biểu đồ → cửa sổ nổi to. – [[KPI Thống kê không tính hôm nay (09-11)]]
- (09/11) Joint pin trên bản vẽ cấu hình gậy dùng **ảnh cắt từ bản vẽ gốc** (bỏ số kích thước), **ghép thẳng vào file** dù repo đang công khai – chủ dự án chấp nhận. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]
- (09/11) Cấu hình gậy: thêm gậy nhảy / phá nhảy **3 khúc** (ô Số khúc), ngọn của gậy 3 khúc C077 đo riêng, khối giữa lõi chuôi là **khối đối trọng**; bảng Ø ngọn mỗi 50 mm **chưa cần**. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]
- (09/11) Cấu hình gậy: **chiều dài + đường kính ngọn và chuôi bằng mm**; **giữ nguyên tên ren, ghi chú ren (ren/inch) và oz** – không tự đổi các đơn vị khác. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]
- (09/11) File SKU dùng cho Cấu hình gậy theo **cách A** (điền sẵn mẫu + kiểm tra chéo); **không vẽ Nối**; chiều rộng file in = chu vi chuôi. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]

- 16/11: Học từ ERPNext – **làm cả 3 phần**: báo cáo hàng hỏng + giờ công làm lại (TP/PP chỉ thấy bộ phận mình, ban điều hành thấy hết, có trong báo cáo tháng + PDF lãnh đạo); hạn chuẩn từng bộ phận lùi từ deadline (chỉ cảnh báo, không chặn; **có email 8h**); dự báo đơn theo kênh. – [[KPI Học hỏi ERPNext (16-11)]]

## Cấu hình gậy theo 5 mục + bán thành phẩm (chốt 29/11)
- **Kiểm soát cấu hình gậy theo 5 mục chính: loại chuôi · loại ngọn · loại ren · loại phíp · loại tip.** Mỗi dòng sản phẩm (EVO 1, Retro 2, EVO 3, EVO 4, Z-Pure, Z-Nitro…) dùng chung **1 cấu hình**. Thiết kế lại form + bản vẽ tab Cấu hình gậy cho phù hợp. – [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]]
- Loại chuôi / ngọn = mã bán thành phẩm trong 2 file chủ dự án gửi 29/11 (18 chuôi, 41 ngọn). Nhân viên điền cấu hình từng dòng vào `Cau-hinh-dong-san-pham-can-dien.xlsx` (gửi lại 30/11 – 01/12).
- Mọi dòng Rhino có ký hiệu **RHI** trong SKU dùng chuôi **Ø đáy 30.8**; dòng khác tùy chọn. Số "747" trong mô tả SKU gậy = **dài ngọn**. EVO 4: chủ dự án kiểm lại sau.
- (29/11, trả lời tiếp) Form: **5 mục lên đầu, ô đo chi tiết thu gọn** vào "Chi tiết kỹ thuật (không bắt buộc)" – không bỏ. Danh mục loại chuôi / ngọn / phíp / tip: **4 tài khoản sửa như cấu hình gậy (C019, C056, C077, C067), C019 hoặc C056 duyệt**. Bản vẽ ngọn **giữ như bản vẽ nhà máy đã gửi**; thêm **cục nặng ngọn 3 kiểu**: ở 170 mm tính từ cổ Ø21.5 · gắn vào cục POM cổ ngọn (cách cổ 45–50 mm) · không có (foam tỷ trọng cao). Phíp: lấy danh sách từ file nhân viên điền (đang gõ tay).

## Kế hoạch vật tư + phíp Mika 5/7 (chốt 29/11)
- **Phíp mika = 1 khối nguyên (ferrule + tenon)**: phần trên 5 ly, tenon dưới 7 ly → gọi **"Mika 5/7"**, không gọi "Mika 5 ly" / "Mika 7 ly"; **bỏ "Mika 7 ly"**. Danh mục phíp mặc định: Mika 5/7 + Bakelite trắng ngà / nâu / dark navy. Gậy phá, nhảy, phá nhảy: tip + phíp bakelite (mặc định phíp dark navy, tip trắng ngà).
- Chủ dự án quan tâm thống kê **số lượng từng loại chuôi / ngọn / ren / tip / phíp, việc từng xưởng, số dòng gậy cần làm, trung bình tháng, hao hụt** (hơn là trọng lượng / điểm cân bằng / giá vốn).
- Tab riêng **"Kế hoạch vật tư"**; xem: chủ sở hữu, ban điều hành (GĐSX), trưởng phòng các xưởng (không công nhân).
- Nguồn số: cả đơn đang mở (còn thiếu), đơn đã hoàn tất (tab HT), đơn mới vào theo tháng.
- Chia bộ phận: Phôi → chuôi + ngọn · Taro → ren · Làm đầu / Tip → tip + phíp · Sơn, In UV, Hoàn thiện, Đóng gói → số cây theo dòng gậy.
- Hao hụt: làm trước theo **hỏng cần làm bù** (cột Sheet đơn); **vật tư xuất kho so định mức làm sau** (khi có định mức vật tư + số xuất kho tháng).
- Tên loại theo đúng danh mục Cấu hình gậy (bản đã duyệt); chưa có thì theo phân loại SKU. – [[KPI Kế hoạch vật tư (29-11)]]


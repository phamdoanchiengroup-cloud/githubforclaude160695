# KPI Báo cáo tháng

Nhóm: KPI · Tách từ CLAUDE.md ngày 21/10/2026
Liên quan: [[KPI Cơm trưa]] · [[KPI Bảo mật và vận hành]] · [[00 Mục lục]]

- **Báo cáo tháng (05/10):** `tests/bao-cao.gs` (nối vào Code.gs bởi va-code.py) tạo PDF toàn nhà máy + từng xưởng, tự gửi sau chốt tháng (Drive + email theo sheet `NguoiNhanBaoCao`); web: khung "Báo cáo tháng" trên trang Bảng KPI (`khoiBaoCaoThang`, `taiBaoCaoUI` trong va-index.py; `call()` tự thêm TOKEN, đừng truyền lại). Kiểm thử `tests/bao-cao.js`. HTML báo cáo chỉ dùng bảng/màu nền (Apps Script đổi PDF không hỗ trợ flex/grid/SVG). Chủ dự án cần chạy `TAO_SHEET_NGUOI_NHAN_BAO_CAO` rồi `GUI_BAO_CAO_THANG_TRUOC` một lần để cấp quyền Drive/Gmail (HUONG-DAN Phần F).

## Báo cáo Phó Tổng Giám đốc – bản rút gọn (09/11)
- **05/12 tối:** email 7h30 đính kèm bản này (thay bản GĐSX) + thân mail có mục **So với hôm trước** (tab `LichSuNgay` trong Sheet tóm tắt cho trợ lý, hàm `bcsSoSanhHtml_`). Lần gửi đầu sau khi cập nhật chưa có số hôm trước – từ lần sau mới so. Claude đọc lịch sử tồn đơn theo ngày ở tab LichSuNgay (cột Ngay, Luc, SoDon, ConThieu, DonTre, SpTre).
- Chủ dự án: báo cáo lãnh đạo (PDF) đang dùng gửi **Giám đốc sản xuất**; cần thêm bản ngắn gửi **Phó Tổng Giám đốc** gồm các mục như file `bao-cao-2026-11.pdf` (7 mục + Định nghĩa) nhưng: (1) bỏ "Quyết định cần lãnh đạo duyệt", (2) thêm Nhân sự như bảng Thống kê › Nhân sự, (3) bỏ "Hàng đang chờ theo công đoạn". Chốt: nút riêng, giữ báo cáo cũ; ô ký đưa xuống cuối; Nhân sự ngay sau Tóm tắt điều hành.
- Làm (tests/quy-trinh/quy-trinh-web.html → QuyTrinh.html): nút **"📄 Báo cáo Phó TGĐ (rút gọn)"** cạnh "Mở bản PDF" (Đơn hàng › Báo cáo lãnh đạo). `dhBCPDF(1)` chốt số như cũ + gọi `layThongKe(tháng báo cáo)` → `dhBCPDFVe(w,{ptgd:1,ns})`. Số mục đánh tự động (`muc()`); bản PTGĐ: dòng "BẢN GỬI PHÓ TỔNG GIÁM ĐỐC", mục 2 **Nhân sự sản xuất** (`dhBCNhanSu`: Xưởng · Đang làm · TB đi làm / ngày (tháng) · Công nhân · Tổ trưởng · TP + PP · (CN + tổ trưởng) / quản lý · Tạm nghỉ + dòng Tổng), bỏ quyết định, bỏ sản lượng từng xưởng + Thống kê sản xuất + hàng chờ theo công đoạn, ô ký ở cuối. Bản cũ (Giám đốc sản xuất) không đổi.
- Thử trên bản xem thử: bản PTGĐ 5 trang (8 mục + Định nghĩa), bản cũ 11 trang. quy-trinh-web.js: 5 lỗi có sẵn từ trước, không lỗi mới.

## Sửa số đơn trễ sai vì trùng mã "#31/10" (09/11)
- Chủ dự án: báo cáo Phó TGĐ sai số sp trong đơn trễ vì đọc sai deadline đơn #31/10, trên web hiện đúng.
- Nguyên nhân 1 (web, QuyTrinh): `dhGomDon` gom **chỉ theo mã đơn** → "#31/10" ở **KHO** (hạn 10/12, thiếu 1.552) và ở **A ĐÔNG** (hạn 07/11, thiếu 119) gộp thành 1 đơn, lấy hạn sớm nhất 07/11 → cả 1.552 sp Kho thành trễ. Sửa: gom theo **mã + tab kênh** (vẫn hiện mã gốc). Ảnh hưởng mọi chỗ dùng dhGomDon (báo cáo GĐSX + PTGĐ, Cần chú ý, công suất, SQDCP, thống kê).
- Nguyên nhân 2 (máy chủ, tests/quy-trinh/don-hang.gs `dhLaMa_`): ô mã "#ĐƠN TRẢ HÀNG TUẦN (09/11-14/11)" quá 4 chữ → không nhận là mã → 3 dòng sau (RHI88 150, Gậy thuê 150, Phá nhảy 50) gán nhầm vào "#31/10" A ĐÔNG (thiếu 469 thay vì 119). Sửa: ô bắt đầu "#" luôn là mã đơn (≤ 60 ký tự, trừ dòng ghi chú).
- Kiểm trên dữ liệu thật 09/11: đơn trễ 20 đơn, sp trễ 5.948 → 4.046; #31/10 KHO đang làm (hạn 10/12), #31/10 A ĐÔNG trễ 2 ngày, thiếu 119 (khớp "TỔNG CÒN THIẾU" trên Sheet). So 829 dòng mọi tab trước / sau: chỉ 3 dòng đổi mã. don-hang.js 12 lỗi giống hệt trước khi sửa (có sẵn do dữ liệu thay đổi); quy-trinh-web 5 lỗi có sẵn.

## Email buổi sáng 7h30 kèm báo cáo GĐSX (29/11)
- Chủ dự án chốt: email đơn hàng sẵn có đổi 8h → **7h30, thứ 2 – thứ 7** (trừ lễ), thân email giữ bản tóm tắt, **đính kèm báo cáo đầy đủ như bản gửi Giám đốc sản xuất** (PDF + HTML), số chốt tới hết hôm qua. – [[Quyết định – Đơn hàng]]
- Cách làm (`tests/bao-cao-sang/bao-cao-sang.gs` + `va-bao-cao-sang.py`, exec cuối `va-code.py`): máy chủ tạo phiên chủ sở hữu tạm (`bcsPhienChu_`, hạn 10 phút, xóa ngay), gọi đúng các hàm web gọi (`layDonHangXuong`, `layDonHoanThien`, `layDongGoiNgay`, `layThayDoiDon` → `bcsDuLieu_`), rồi **chạy lại nguyên mã báo cáo của web** trong QuyTrinh.html bằng `new Function` với đồ giả trình duyệt (`bcsVeBaoCao_` → `dhBCPDFVe`) – không viết lại công thức nên số khớp web. `bcsDinhKem_`: PDF (`getAs`, thêm CSS dự phòng `BCS_CSS_PDF` vì trình chuyển PDF không hiểu grid / flex) + file .html; báo cáo lỗi thì email vẫn gửi kèm dòng báo lỗi.
- Lịch: `dhCaiEmail_` cờ `DH_EMAIL_CAI='730'` → xóa lịch 8h cũ, cài `atHour(7).nearMinute(30)` (có khóa, không cài 2 lần); lần chạy theo lịch giữ chỗ `DH_EMAIL_GIU` = hôm nay (lỡ 2 lịch cũng 1 email). Chuyển lịch tự xảy ra khi chủ sở hữu mở tab Đơn hàng / bấm Gửi thử / lần chạy 8h kế tiếp.
- Kiểm thử: `tests/bao-cao-sang-web.js` 3/3 (báo cáo máy chủ **giống hệt từng ký tự** bản web trên số thật 30/11 7h30; đối chứng bớt 1 dòng → khác; gửi thử chạy hết), chạy thêm trong môi trường trống (Node vm) cũng giống hệt; `don-hang.js` 148/150 (2 lỗi SKU có sẵn từ trước, bản trước khi sửa cũng lỗi). Chuyên gia `code-reviewer`: sửa theo góp ý (khóa cài lịch, giữ chỗ gửi, phiên 10 phút, ghi số giây tạo báo cáo). **Chưa đo:** PDF thật trên Google (chỉ Apps Script làm được) và thời gian chạy thật.

## Tải Excel (30/11)
- **Chủ dự án chốt (30/11, lần 2): Excel chỉ 3 trang** – KPI quản lý · KPI công nhân theo xưởng · Thống kê nghỉ (vắng theo xưởng + người vắng nhiều nhất + chuyên cần). `bcxLoc` / `BCX_TRANG` lọc theo tiêu đề mục. PDF giữ đủ mục.
- Chủ dự án: "tạo nút tải excel cho bảng báo cáo KPI tháng". Nút **Tải Excel** (`#bc_excel`) cạnh Tải PDF / Xem & in.
- Web gọi `layBaoCaoThang(ky, mx, 'html')` (máy chủ không đổi, cùng quyền ADMIN / TP – TP chỉ xưởng mình), đọc HTML bằng DOMParser: mỗi `<h2>` → 1 trang tính (tên ≤ 31 ký tự), `<h3>` → dòng tiêu đề, bảng lồng (ô tóm tắt) → nhãn / số / so sánh thành cột, thanh màu bỏ (giữ đúng cột), `<br>` trong ô → 2 dòng. Số kiểu VN → số Excel (`bcxSo`, mã bắt đầu bằng 0 giữ chữ). SheetJS 0.18.5 từ cdnjs (`napThuVien`).
- File: `tests/bao-cao-excel/bc-excel-web.js`, `va-bc-excel-web.py` (mục vá 60). Kiểm thử `tests/bc-excel-web.js` 9/9 (`XLSX_JS=` file thư viện tải sẵn khi chạy không mạng).

## Email 7h30 đính kèm bản Phó TGĐ (05/12)
- Chủ dự án chốt: email 7h30 (chỉ gửi chủ dự án) đính kèm **bản Phó Tổng Giám đốc** thay bản GĐSX; thân email giữ nguyên. Máy chủ gọi `layThongKe` tháng báo cáo để có bảng nhân sự (`bcsThangBC_`). Bản GĐSX vẫn mở được bằng nút trên web.

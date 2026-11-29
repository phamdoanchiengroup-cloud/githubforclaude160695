# KPI Kiểm thử

Nhóm: KPI · Cập nhật 21/10/2026
Liên quan: [[KPI Tổng quan và cách dựng]] · [[00 Mục lục]]

## Dựng lại và chạy thử (từ `kpi-app/README.md`)
```bash
python3 kpi-app/tests/va-code.py && python3 kpi-app/tests/va-index.py      # tạo lại bản vá từ goc/
TZ=Asia/Ho_Chi_Minh DATA=/đường/dẫn/csdl.json node kpi-app/tests/kiem-tra.js
DATA=/đường/dẫn/csdl.json node kpi-app/tests/xem-truoc.js                  # http://localhost:8787
DATA=/đường/dẫn/csdl.json OUT=/tmp/xem-thu-kpi.html node kpi-app/tests/tao-ban-xem-thu.js   # bản xem thử 1 file
```
- Dữ liệu JSON xuất từ Sheet có thông tin cá nhân: để ở scratchpad, **không commit**.
- Giả lập Apps Script: `kpi-app/tests/gia-lap-kpi.js`. Kiểm thử web chạy trên bản xem thử (`F=<bản xem thử>`).

## Số kiểm tra hiện có (theo các ghi chú)
- Máy chủ: `ho-so.js` 28 · `ky-nang.js` 49 · `xep-hang.js` 24 (28/11, thay `xep-loai.js`) · `bo-cuc-web.js` 19 (28/11, F=bản xem thử – bố cục, bỏ Kỹ năng, ẩn cột xưởng, ưu tiên gộp Kho, SKU + ▾ tên; ANH=thư mục để chụp ảnh; thay `ky-nang-web.js`) · `ghi-sheet.js` 6 (28/11, duyệt đơn ghi Sheet như tab) · `uu-tab.js` 14 (28/11, tab ĐƠN ƯU TIÊN kênh riêng – thay `ton-uu-tien.js`) · `sku-web.js` 12 (28/11, SKU + danh mục chuẩn + ghi chú Web lẻ) · `dinh-muc.js` 32 · `tang-toc-2.js` 31 · `com-trua.js` 81 · `com-mon-doi.js` 35 · `bao-mat.js` 52 · `van-hanh.js` 26 · `sua-loi-21-10.js` 31 · `khong-nhac.js` 6 · `quy-trinh.js` 76 · `don-hang.js` 87 (4 lỗi "bản chụp" có từ trước) · `bong-da.js` 19 · `bao-cao.js`
`kpi-tat-ca-web.js` 17 · `holo-web.js` 20 (bản xem thử GIO 22/10) · `ho-so-web.js` 12 · `ky-nang-web.js` 19 · `kpi-may-web.js` 6 · `dinh-muc-web.js` 15 · `chia-doi-web.js` 27 · `com-trua-web.js` 41 · `so-do-web.js` 37 · `mai-web.js` 32 · `thao-tac-web.js` 32 · `van-hanh-web.js` 29 · `lottie-web.js` 53 · `hieu-ung.js` 29 · `cho-chot-ngay.js` 16 · `dang-nhap-web.js` 15 · `am-thanh-web.js` 15 · `sua-loi-21-10-web.js` 9 · `manh-web.js` 8 · `quy-trinh-web.js` 104 · `nhan-su-cham-cong.js` 19
- Demo: `demo-dang-nhap-khac.js` 60 · `demo-thao-tac.js` 60 · `demo-dang-nhap-rhino.js` 42 · `demo-so-do.js` 23 · `demo-dang-nhap-hieu-ung.js` 22 · `demo-dang-nhap-hieu-ung-2.js` 20
- Rà 21/10 (dữ liệu thật mới): `sua-loi-21-10.js` 12/31, `sua-loi-21-10-web.js` 1/9, `bao-mat.js` 2/50 lỗi, `van-hanh.js` (A4 trở đi), `com-trua.js`, `kiem-tra.js` dừng giữa chừng – `bao-cao.js` (tài khoản giamdoc không còn là chủ sở hữu) – **bản trước đó (commit 1f03051) cũng y hệt**, do kiểm thử viết cho bộ dữ liệu cũ, không phải lỗi mới.
- `dinh-muc.js` (22/10): kiểm tra `AP_DINH_MUC_CA_THANG` nay so với số công đoạn cần cắt tính từ chính dữ liệu (bộ dữ liệu từ 22/10 đã được cắt sẵn trên sheet thật → 0 là đúng). Đạt 32/32 trên cả 3 bộ dữ liệu.
- Lỗi đã biết: `hieu-ung.js` còn 1 lỗi "khung chờ tải bảng KPI" có từ trước (bản xem thử trả kết quả quá nhanh). – [[KPI Bảo mật và vận hành]]

## 15/11 – kiểm thử mới + dữ liệu thật
- 29/11 tiện ích: `F=<bản xem thử DATA + DH> [BO_CHU=1] node kpi-app/tests/tien-ich-web.js` (chủ sở hữu 23 + TP 7 + CN 4).
- 29/11 email 7h30 + báo cáo GĐSX: `F=<bản xem thử dựng với DATA + DH, GIO=…T07:30> node kpi-app/tests/bao-cao-sang-web.js` (3) · `don-hang.js` mục 4i (+3). DH lấy từ Sheet cầu nối: tách khối 61 cột theo ô `#TAB <tên>` dòng 1, dữ liệu từ dòng 2.
- Mới: `du-bao-web.js` 18, `mot-khuc.js` 20 (DATA), `uu-tien-web.js` 20 (DATA). Đạt lại hết: `don-hang.js` 141, `quy-trinh.js` 76, `ho-so.js` 28, `luu-tru.js` 15, `cau-hinh-gay.js` 50.
- Sheet thật nay có số do web tự ghi (DonHangChup, PhanLoaiSKU, CauHinhSP, QuyTrinh, CauHinhGay…) → các bộ kiểm thử **xóa trống các sheet đó trong bộ nhớ** trước khi chạy; ô "=..." ở sheet có sẵn được Sheets ẩn dấu ' (vẫn là chữ) nên kiểm "không thành #CONG_THUC".

## Mẹo sandbox
- Kiểm thử cũ đăng nhập bằng tài khoản còn thiếu hồ sơ: tạo bản xem thử với `BO_HO_SO=1` (tắt bảng hồ sơ bắt buộc). – [[KPI Hồ sơ bắt buộc]]
- 3D cần gói `three@0.160.0` (lấy bằng `npm pack`, đặt `THREE=`); WebGL chạy bằng `--use-gl=swiftshader`. – [[KPI Sơ đồ nhà máy 3D]]
- Lottie: sandbox chặn cdnjs nên nhúng lottie-web lấy từ npm (`LOTTIE=`). – [[KPI Lottie]]
- Chromium không tin CA của proxy → tải trang ngoài bằng `page.route` + Node `fetch` (NODE_USE_ENV_PROXY=1); ffmpeg đủ codec lấy từ pip `imageio-ffmpeg`. – [[KPI Màn đăng nhập Khắc laser]]
- 24/10: `manh-web.js` nâng ngân sách Index từ 900 lên 1000 KB. Index 954 KB sau Kỹ năng (+35 KB) và hologram (+24 KB). Bộ clasp chỉ đẩy 5 file cố định nên chưa tách thêm file được.
- 08/11 Điều phối: `DATA=<số thật> DH=<dh-that.json> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/dieu-phoi.js` (25) và `F=<bản thử số thật + DH, GIO 08/11> node kpi-app/tests/dieu-phoi-web.js` (13; CN mặc định c040, TP tpson). – [[KPI Điều phối sản xuất (08-11)]]
- 08/11 Nhân sự + Tổng quan chủ: `F=<bản thử số thật GIO ngày thường 9h> node kpi-app/tests/nhan-su-loc-web.js` (13) + `tong-quan-web.js` (19); holo-web.js chờ 1,6 giây cho số chạy.
- 08/11 Tăng tốc đăng nhập: `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/tang-toc-4.js` (14).
- 08/11 Dọn dẹp hằng tháng: `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/luu-tru.js` (15).
- 16/11 Rà soát toàn bộ: `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/ra-soat-1611.js` (11) · tab10.js (19) · uu-tien-web.js (25).
- 16/11 khuya Hủy / bớt mã (giai đoạn 0): `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/huy-don.js` (89, gồm web Chromium). Chạy lại đạt: don-hang 142, cot-phu 21, tab10 19, uu-tien-web 25, quy-trinh 76, luu-tru 15, cau-hinh-gay 50, mot-khuc 20, du-bao-web 18, hai-lan-web 11, han-chuan 28, nhan-su-ngoai 10. `ho-so.js` lỗi sẵn với dữ liệu tải 16/11 khuya (giống trước khi sửa).
- 21/11 Chốt KPI quản lý + trần 150/130: `DATA=<CSDL KPI thật> [SO=<ql2.json>] TZ=Asia/Ho_Chi_Minh node kpi-app/tests/kpi-ql.js` (16). Lưu ý: giả lập trên số thật phải đặt prop `KPI_MOC_LUU_TRU` (test tự đặt).
- 21/11 KPI mới từ T11 (bỏ học việc, chấm công, ngày công tối thiểu, vận hành tỷ lệ, giữ loại khi chốt): `DATA=<CSDL KPI thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/kpi-moi.js` (25). Lỗi sẵn với dữ liệu 21/11: don-ban 1 (C163 đã có tài khoản), kpi-may-web 3/6 (bản trước cũng vậy).
- 21/11 Đơn lẻ / POD đã xong + % từng đơn: `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/don-xong.js` (9).
- 22/11 Đơn hàng / Order-Flow: `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/du-kien.js` (96 – mục 9 hạn riêng, mục 10 thông báo đổi deadline; bảng nhà máy 10 cột) · don-xong.js (10) · hai-lan-web.js (11, card theo kênh / ngày / Lẻ+POD). Ảnh demo: bản xem thử dựng bằng `DH=<dh-that.json từ Sheet cầu nối>` (tab DEALER/KHO/OEM/A ĐÔNG) để có đơn thật.
- 17/11 khuya Thử trước khi đặt + đề nghị ưu tiên: `DATA=<số thật> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/thu-don.js` (44) · `don-ban-web.js` lên 41.
- 17/11 Đơn hàng (dự kiến, bảng đơn, đang xem, khóa Sheet): `DATA=<số thật> node kpi-app/tests/du-kien.js` (72 – so mô phỏng máy chủ với hàm web nguyên văn; + kín lịch, tạm dừng) · `huy-don.js` (99, + thanh hoàn tác 10 giây, giao diện tạm dừng) · `don-ban-web.js` (27; bản xem thử dựng với GIO=2026-11-17T09:00:00+07:00, DH=<OEM/KHO giả>).
- 16/11 khuya Bán hàng nhập đơn: `DATA=<số thật> node kpi-app/tests/don-ban.js` (65) · `F=<bản xem thử có tài khoản BH c163 + Sheet đơn OEM/KHO> node kpi-app/tests/don-ban-web.js` (18). bao-mat.js (3 lỗi + TypeError) và van-hanh.js (3) lỗi sẵn với dữ liệu 16/11, giống trước khi sửa.

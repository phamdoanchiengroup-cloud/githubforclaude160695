# KPI Ảnh tham chiếu cấu tạo gậy (29-11)

Nhóm: KPI · Cập nhật 29/11/2026
Liên quan: [[KPI Cấu hình gậy – bản vẽ kỹ thuật (08-11)]] · [[Từ điển nhà máy]] · [[Quyết định – KPI và sản xuất]]

Chủ dự án gửi 29/11 khuya (14 ảnh, lưu ở `kpi-app/anh/tham-chieu-gay/`) để sửa bản vẽ tab Cấu hình gậy. Bản vẽ marketing "vẽ đúng cấu trúc thật nhà máy dùng". Dùng làm chuẩn khi vẽ.

## Góp ý của chủ dự án (nguyên ý)
- Ảnh 01 (bản vẽ joint Uniloc web vẽ 29/11) **sai**: phần ren Uniloc phải **chìm bên trong đầu chuôi** như ảnh 02.
- **Không có collar chuôi**: chuôi là **phôi composite nguyên khúc**, collar chỉ là **họa tiết in**.
- **Collar ngọn = chính khối POM / Bakelite**, chỉ **lộ dài thêm 3 mm** tính từ cổ ngọn Ø21.5 (phần còn lại chôn sâu trong ngọn để taro ren cái).
- Ren cái kim loại: loại **cắt phẳng** ngang mặt collar ngọn; loại có **pilot lồi 2,5–3 mm** (vd. Uniloc, 5/16-14) như ảnh 03, 04 (Raven).
- Đầu tip phải **bo cong** (ảnh 14), không vẽ khối vuông.

## Phân tích từng ảnh
- **02 Uni-loc QR**: pin trơn dẫn hướng đầu tròn, gốc pin nằm trong khối trụ kim loại lớn (≈ Ø joint).
- **03, 04 Raven**: ngọn có **ren cái đồng** lồi khỏi mặt cổ (pilot ≈ 3 mm, Ø nhỏ hơn cổ), quanh là vòng đen (POM). Chuôi: mặt đầu có **lỗ bậc (counterbore)** đón pilot; pin (QR trơn / ren radial) thò ra từ đáy lỗ bậc.
- **05, 06 mặt cắt chuôi (3D)**: vỏ carbon mỏng; đầu chuôi khối POM đen giữ pin (ren pin chôn trong POM); foam xanh nhạt đoạn trên, foam xanh đậm đoạn dưới; bản 05 có **cục nặng trụ kim loại ở ranh 2 lớp foam**, bản 06 không có (foam tỷ trọng cao); đuôi: **ống POM ren trong** chứa 2 quả cân đồng ren + bumper. Vòng kem nhỏ = vạch in họa tiết.
- **07 Cue butt (marketing)**: vỏ carbon · foam · "aggravating system" = các cục tạ dạng ren trong ống POM ở đuôi · rubber bumper vặn vào ống.
- **08 Radial joint pin**: pin ren tròn bước lớn, đầu có đoạn trơn + mũi vát; gốc pin chôn trong ống lót ở đầu chuôi; ngọn tarô thẳng (không ren cái kim loại).
- **09 Omega shaft**: tip xanh · pad đen mỏng · ferrule trắng; cổ ngọn có **Uni-loc female insert** đồng lồi nhẹ trong vòng đen; "straight pro taper", độ côn 6% ở bản 12.5.
- **10 Uni-loc joint pin**: pin trơn dài, ren ở gốc nằm **chìm trong lỗ đầu chuôi** (mặt đầu chuôi có các vòng bậc).
- **11 2D chuôi nhảy**: "Nhảy 350-150 – ren radial ngắn, foam nặng, lõi carbon mix"; "Phá nhảy lùn 380-250 – ren radial dài, POM dài, foam nặng, lõi carbon mix". Khớp giữa: khối POM ren cái ở đáy khúc trên + pin ở đuôi rời; đuôi rời phá nhảy có ống cân 2 quả ren + khối gạch chéo giữa.
- **12 2D chuôi mix carbon 736** (dùng nhiều nhất): pin trong khối POM ở đầu; **cục nặng dài 70, tâm cách đuôi 300**; đuôi ống cân 2 quả ren + khối giữa; "trọng lượng trước khi sơn 14.6 oz".
- **13 2D mặt cắt ngọn 735**: đo trên ảnh (735 mm = 3300 px): **khối POM đen ≈ 59 mm** từ cổ, **lỗ ren ≈ 29 mm**, **cục nặng gạch chéo ≈ 70 mm, từ ≈ 263 đến ≈ 333 mm tính từ cổ** (tâm ≈ 300). Khác "đạn 17" (170 mm) → đã hỏi chủ dự án.
- **14 Tip hardness**: đầu tip là chỏm cầu (vòm thấp), không vuông.

## Chủ dự án chốt (29/11 khuya, sau khi hỏi) → đã sửa bộ vẽ, đã gửi demo, CHƯA đẩy lên web
- **Đạn 17** = mép gần cổ cách cổ 170 mm (ảnh 13 là loại ngọn khác, đạn ≈ 263–333 mm). Mặc định đạn dài 70 mm.
- **Uniloc ở chuôi**: mặt đầu chuôi có **lỗ bậc** khoét vào khối POM, pilot ren cái của ngọn cắm vào; vai pin ở đáy lỗ bậc (`cgLoBac` = pilot + 0,5).
- **Pilot ren cái lồi 3 mm**: Uniloc, 5/16-14 và mọi loại tháo nhanh; **5/16-18 cắt phẳng** (CG_REN cột [13], ô `ngon.insert.pilot`).
- **Tip**: vòm thấp như ảnh 14 – chỏm cầu bán kính ~9 mm (`CG_TIP_R`, `cgTipVom`).
- Mặc định mới: không collar chuôi (`chuoi.collar.h` = 0, chỉ in họa tiết); collar ngọn = khối cổ POM / Bakelite lộ 3 mm; khối cổ chôn 59 mm (đo ảnh 13; chọn "gắn POM" thì 45); không thanh nối thép trong chuôi (2D 736).
- Demo: `scratchpad/demo-ban-ve-gay.html` (Radial tarô thẳng + Uniloc ren cái đồng pilot 3 mm), dựng bằng `scratchpad/cg-demo.js` từ bản xem thử.
- **Còn hỏi**: trên ảnh pin Uniloc của bản vẽ Rhino, đoạn ren nằm khoảng 21–27 mm phía trên vai pin, tức là lộ ra ngoài lỗ bậc 3,5 mm. Chủ dự án nói "ren Uniloc chìm trong đầu chuôi". Cần chốt: ren pin nằm trong lỗ bậc sâu hơn, hay ren nằm trong ren cái của ngọn.

## Phân tích lại đầu chuôi + Uniloc (29/11 khuya, chủ dự án: "vẽ chưa đúng" – ảnh 05 + ảnh 03)
- Đo trên ảnh 05 (Ø chuôi 21,5 = 107 px): đầu chuôi là **khối POM chiếm hết lòng vỏ**, dài ≈ 50 mm; mặt đầu có **lỗ bậc Ø ≈ 13,7, sâu ≈ 16 mm**; vai pin ở đáy lỗ. Ren tròn của pin chạy từ mặt chuôi xuống trong lỗ (≈ 16 mm chìm + ≈ 21 mm lộ = 37 ≈ "thò 35,85" bản vẽ Rhino); thân ren nhỏ phía dưới ≈ 29 mm chôn trong POM. Không veneer ở đầu.
- Ảnh 03 (Raven Uniloc): mặt chuôi có vòng ngoài đen + lỗ bậc, chỉ thấy **pin trơn**; ren Uniloc nằm trong lỗ. Theo ảnh pin Rhino (ren cách vai 21–27 mm) → lỗ bậc **sâu 24**, ren pin ngang mặt chuôi, ăn vào pilot 3 mm của ren cái đồng ngọn.
- Đuôi (ảnh 05): **ống POM thành dày** gần sát vỏ, ren trong suốt, 2 quả cân đồng (1 ngắn, 1 dài), bumper cao su tròn vặn vào; không veneer cap. Cục nặng giữa: thanh tròn nhỏ (~Ø8) dài ~70 ở ranh 2 lớp foam.
- Web: CG_REN cột [14] lỗ bậc (Radial 16, Uniloc 24, loại có pilot = pilot + 0,5), ô `chuoi.loBac.sau / d`, `chuoi.khoiCan.d`; mặc định veneer đầu 0, khối pin Ø18 × (lỗ bậc + chôn + 5, ≥ 50), cap 0, bumper Ø = Ø đáy − 0,5, ống cân Ø24.

## Góp ý lần 3 (29/11 khuya) – đã sửa, demo lần 3
- Uniloc: vẽ ren đúng; **lỗ bậc chỉ sâu 10 mm**. Radial: **không lỗ bậc**, ren cao ~32 mm trên mặt chuôi (ảnh pin Radial: pin trên khối đen).
- Cục nặng chuôi: theo ảnh mặt cắt – thanh tròn Ø9 (thép), **tâm ở ranh foam nhạt / đậm** (cách mặt đầu chuôi ≈ 320 mm, đo trên ảnh) – `cgCanGiua`; dài giữ 70 (bản 2D).
- Bumper cao **5**; tip cao **7**; ferrule **5**; tenon ferrule dài **7**, Ø = lòng ống đầu ngọn (khít, không hở).
- **Pro taper là hình trụ** Ø cố định; chỉ đoạn cổ → đầu pro taper là côn; chỗ nối có **đoạn chuyển tiếp mượt** (parabol, dài T = min(90, 40% mỗi đoạn)) – `cgDoan` đoạn 'ongT', vẽ liền `cgOngLien`.
- Mẫu chuôi: không collar / cap, bumper 5 → 3 đoạn = 736 − 5.

## Góp ý lần 4 (29/11 khuya) – đã sửa, demo lần 4
- Radial: **đúng, không sửa nữa**.
- Uniloc: đoạn ren trên của pin phải **chìm trong chuôi** → vai pin chìm **29 mm** dưới mặt chuôi (đo ảnh pin Rhino: ren ở 22–27 mm trên vai), lỗ bậc vẫn 10 mm, dưới đó lỗ thẳng Ø pin + 0,4 tới vai. Ô `chuoi.pin.chim` (CG_CHIM: Uniloc 29, loại khác = đáy lỗ bậc).
- Ống quả cân POM đen dài **80** (gậy 2 khúc). Khối giữ pin bằng **epoxy AB đen** (không phải POM).

## Góp ý lần 5 (29/11 khuya) – đã sửa, demo lần 5
- Ren cái kim loại dài **30–35** (Uniloc 33; công thức: max(30, bảng, phần pin lộ + 2), tối đa 35).
- Ống quả cân POM đen: ren **5/8-11** (quả cân Ø15,9), **khít lòng vỏ chuôi** – `cgLongOngCan` / `cgOngKhit` (Ø = lòng vỏ tại đầu ống); kiểm tra dùng cùng công thức.
- Uniloc: **bước ren đầu tiên ngang mặt chuôi**, các bước còn lại chìm → vai pin chìm **25** (CG_CHIM). Kiểm tra "pin lộ khỏi mặt chuôi" = thò − chìm.
- Đạn ngọn = **bulong lục giác chìm** (vẽ lỗ lục giác + vạch ren); cục nặng gắn POM cổ ngọn = **bulong M16**. Cục nặng chuôi = **sắt Ø12**.

## Chốt cuối (29/11 khuya) – chủ dự án: "các thông tin khác đều đúng rồi, rất tốt", đẩy thẳng lên web
- Vách ngọn **1 mm**; vách chuôi **2–2,5 mm** (mặc định 2,2). Khối giữ pin epoxy tự lấy Ø = lòng vỏ đầu chuôi (`cgOngKhit`).
- **Bỏ vòng inlay be** trên chuôi (nhà máy không có) – `chuoi.vien.h` mặc định 0.
- Sửa lỗi bắt được khi kiểm thử: gậy 3 khúc không vẽ được (nhãn rỗng trong danh sách nhãn khi dời khúc) – lọc nhãn rỗng.

## Mô hình 3D tương tác (29/11, demo – chưa lên web)
- Chủ dự án gửi file 3D của AI khác (Qwen, three.js, số đo đoán) → nhờ "dùng công cụ tốt nhất làm lại bản chuẩn và đẹp theo thông số của chúng ta".
- Làm: three.js 0.160 (unpkg, importmap) + OrbitControls + CSS2DRenderer + RoomEnvironment; mọi chi tiết dựng bằng **LatheGeometry** (hình xoay) từ đúng số đo `cgDoan` / `cgMau` của tab Cấu hình gậy (dòng Rhino Retro, ngọn 755,2 + chuôi 736 = 1491,2 mm, tỉ lệ 1:1 mm).
- 2 bản: **Radial** (tarô thẳng POM, đạn bulong cách cổ 170) và **Uniloc** (ren cái đồng 12,7 × 33, pin chìm 25 trong lỗ bậc 10).
- Chế độ: mặt cắt 1/4 (lathe phiStart π/2, phiLength 1,5π + 2 mặt cắt ShapeGeometry, phần cắt quay về người xem) · hình ngoài · tách ngọn–chuôi. Góc nhìn: cả cây (phóng bề ngang ×4, tắt được) · đầu ngọn · cổ ngọn · joint · cục nặng chuôi · đuôi (cận cảnh luôn 1:1). Nhãn CSS2D chỉ hiện trong cửa sổ đang xem (`o.visible`, vì CSS2DRenderer tự đặt display). Bảng chi tiết tự sinh từ số đo.
- Vật liệu: carbon twill (canvas), foam chấm theo màu ảnh marketing (ngọn kem, chuôi xanh nhạt / xanh đậm), POM xám, epoxy đen bóng, thép / sắt / đồng PBR, cao su.
- Nguồn trong repo `kpi-app/tests/cau-hinh-gay/mo-hinh-3d/`: `xuat-3d.js` (đăng nhập bản xem thử, chọn 5 mục, xuất `so-do-3d.json`), `gay-3d.tpl.html` (khuôn), `dung-3d.js` (ghép JSON → `mo-hinh-3d.html` + chụp kiểm tra; Chromium cần `--use-angle=swiftshader`). Chạy: `S=<thư mục có xt.html> node xuat-3d.js` rồi `node dung-3d.js` (`CHI_DUNG=1` chỉ ghép).
- Hạn chế: góc "cả cây" vài nhãn còn sát nhau / lấn bảng phải; cần mạng để tải three.js.
- Bước sau (nếu chủ dự án duyệt): nút "Xem 3D" trong tab Cấu hình gậy cho mọi dòng (dùng `cgMau` + bản đã duyệt), thêm gậy phá / nhảy / phá nhảy (3 khúc, khớp giữa).


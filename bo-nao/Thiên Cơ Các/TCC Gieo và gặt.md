# TCC Gieo và gặt

Liên quan: [[TCC Tứ Hóa Phi Tinh]] · [[Quyết định của chủ dự án]] · [[00 Mục lục]]

## Nghiên cứu (24/11)
- Báo cáo: `nghien-cuu/tu-vi-nhan-qua/00-nghien-cuu.md`. Sách cổ không luận nhân quả; khung "Lộc là nhân, Kỵ là quả" của Phi Tinh Đài Loan hiện đại (Lương Nhược Du, Khâm Thiên). Tiền kiếp/nghiệp chỉ có nguồn blog – độ tin thấp.
- 12 trục: 1 Lai Nhân, 2 Lộc gốc, 3 Lộc chuyển Kỵ (truy Lộc/truy Kỵ – MỚI), 4 Kỵ gốc, 5 Kỵ chuyển Kỵ (có `chuyenKy`), 6 lục thân (bảng 6 người – MỚI), 7 tự hóa buông/giữ, 8 ba tầng sinh niên–phi–tự hóa, 9 đại vận gieo/gặt/bài cũ quay lại (nhãn – MỚI); 10–11 chỉ nghĩa cổ; 12 Tật Ách bỏ.
- Pháp lý VN: NĐ 38/2021 Đ14, BLHS Đ320, Luật Quảng cáo Đ8 (mới đọc đoạn trích).

## Kế hoạch (chủ dự án duyệt 24/11)
- Hàm mới trong bộ sinh `nghien-cuu/phi-tinh/gen/`: `ptLocChuyenKy_`, `ptLucThanNhanQua_`, `ptNhanDv_`; văn ~100 mục theo quy tắc hai mặt (Thuận / Nghịch dài ngang nhau); "Hai hệ cùng nói" ở `HoiTu.gs`; PDF; giá Gốc miễn phí · 9 xu nguyên cục · 19 xu 12 đại vận. Làm sau đợt viết lại văn.

## Đợt 2 – mở bán + giao diện (5/12, đã đẩy: máy chủ 76b2764, PDF f794665, giao diện 6021b2f mã `2026.12.05.2`)
- Chủ dự án chốt: "Bài cũ quay lại" hiếm hơn (chỉ khi Kỵ vận chạm Kỵ gốc/Lai Nhân, không ở chặng đầu – còn 19,4%); chỉ hiện chặng tới ~95 tuổi (`PT_GG_TUOI_TOI_DA`); bỏ "Hai hệ cùng nói"; đổi tên "Các chặng mười năm"; Trọn đời KHÔNG gồm Gieo và gặt; mở tab cho khách.
- Máy chủ: `phiTinhLuan` cần đăng nhập (`tkCan_`), giới hạn `ptGioiHan_`; `ptKhoaTheoQuyen_`, `ptGgTheoQuyen_`; gói `phi_tinh` 19, `gg_nguyen` 9, `gg_dai_van` 19 trong ThanhToan.gs.
- Giao diện (frontend-developer): `vePt` (khách → khung mời đăng nhập), `ptKhoaHtml` (1 thẻ mời 19 xu), `ptGgHtml`/`ggMucHtml`/`ggDayHtml`/`ptVeChuoi` (mũi tên đánh số + nhãn Gieo/Gặt), `ptTaiLai` sau mua; PDF `ptPdfHtml` chỉ khi đã mua ít nhất 1 phần (`ptCoMua`).
- code-reviewer: không lỗi chặn; đã sửa 3 lỗi nhỏ (bộ đệm PT khi đổi tài khoản lúc xuất PDF, PDF không dùng dữ liệu "Năm xem" đã đổi – cờ `namDoi`, ẩn câu "lời luận từng mẫu…" khi chưa mua).
- Mặc định (chủ dự án có thể đổi): khách phải đăng nhập mới xem Tổng quan; lá số vẽ mũi tên phi hóa miễn phí; người chỉ có phần miễn phí không có chương Phi Tinh trong PDF.

## Đợt 1 – bộ máy + văn (29/11–5/12, đã đẩy; tab ✶ Phi Tinh chỉ chủ sở hữu thấy)
- Nguồn: `nghien-cuu/phi-tinh/gen/gieo-gat.js` (`ptLocChuyenKy_`, `ptLucThanNhanQua_`, `ptNhanDv_`, `ptGieoGat_`, `ptGgPhan_`), văn `nghien-cuu/phi-tinh/gieo-gat.json` (~130 cặp Thuận/Nghịch); `ptBai_` chèn mục `gg` "🌱 Gieo và gặt" ngay sau Tổng quan; sinh lại `TuViPhiTinh.gs`. Mỗi mục có `tang` goc / nguyen_cuc / dai_van (để bán sau).
- Test `tests/gieo-gat.js` 1.257.532 kiểm (250 lá số + lá số giả định mục 4.2 tính tay khớp); `phi-tinh.js` thêm `'gg'` vào thứ tự mục.
- reality-checker rà 4 lá số: thêm nhãn lĩnh vực ngắn `lvNgan`, câu thay thế khi lặp mắt xích, gộp "Chỗ nên buông", sửa câu dự phòng mâu thuẫn ở 6 người, "bài cũ" lần đầu dùng câu "chỗ yếu gốc".
- Chờ chủ dự án: nhãn "Bài cũ quay lại" ~31% số chặng (3 điều kiện: Kỵ gốc, Lai Nhân, cuối chuỗi) – có bớt không; 12 chặng kéo tới ~124 tuổi – có cắt không.
- Đợt sau: giao diện (Thuận/Nghịch 2 cột, dải 12 chặng tô màu, mũi tên chuỗi trên lá số), bán theo `tang` (9/19 xu), "Hai hệ cùng nói", PDF.

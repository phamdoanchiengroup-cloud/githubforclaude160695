# TCC Văn hai mặt

Liên quan: [[Quyết định của chủ dự án]] · [[TCC Gieo và gặt]] · [[00 Mục lục]]

## Viết lại toàn bộ văn (24–29/11, mã `2026.11.28.1`)
- Quy tắc: `nghien-cuu/van-phong/quy-tac-van-hai-mat.md` (mặt tốt + mặt xấu song song, mặt xấu thẳng, gợi ý 1 câu đặt sau; bổ sung 24/11: sức khỏe nêu thẳng bệnh + nhắc bác sĩ; bỏ tiền kiếp/nghiệp lực).
- 7 nhóm chuyên gia viết lại ~2.500 đoạn trên 30+ file: Script.html/TaiKhoan/NghiemChung; Phi Tinh (catalog.json 606 ý, van.json, sinh lại TuViPhiTinh.gs); TuViHeThong (~420 đoạn + bỏ tên sao đầu câu ~240, loiKhuyen 180); DeHieu/TuViChuyenSau/TuViTrinhTu/TuViTamPhap/TuVi; Bát Tự + Hà Lạc; ChiemTinh/ThanSoHoc/HumanDesign/KyMonVan/ThaiAtVan/TienIch; HoiTu/TongHop/LuanGiai/VanSau/DuDoan/PhoiNgau/GiaDinh/CapDoi.
- Tên mục đổi thẳng: "Sức khỏe dễ sa sút", "Giai đoạn dễ hao tiền", "Gia đình – nhà cửa dễ căng"; mũi tên trống Thần số "Dễ thất vọng", "Thụ động", "Trì hoãn"…; nhãn mức "Cần chăm chút" → "Yếu"; "Nợ nghiệp" → "Món nợ công sức".
- Sức khỏe: bảng bệnh theo ngũ hành `HSN_HANH_TANG` (HoiTu), `thBenhCoHoc_` (TongHop), `CT_BENH_CUNG` (ChiemTinh), `HD_CENTER_BENH` (HumanDesign). Test `ho-so-nam.js` nay chỉ cấm khẳng định chắc / đoán chết, và bắt buộc nhắc bác sĩ khi có chữ "bệnh".
- Bộ lọc "Điều nên lưu ý" (`th6LuuY_`, `tlLuuY`) nhận cả câu "Mặt xấu:".
- Rà: reality-checker lập 6 lá số mẫu, quét ~24.000 chuỗi (script ở scratchpad/doc-soat/), sửa 22 lỗi (ghép chuỗi hỏng, mâu thuẫn Hà Lạc/Bát Tự/Chiêm tinh, thuật ngữ trong văn dễ hiểu, thiếu nhắc bác sĩ). Toàn bộ test đạt.
- Còn yếu: xem [[Bàn giao phiên]] mục 29/11.

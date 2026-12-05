/* =====================================================================
   ĐƠN HÀNG → XƯỞNG (31/10, chủ dự án duyệt): đọc Sheet "Trạng thái đơn hàng" (CHỈ ĐỌC), phân loại từng SKU theo
   4 thông số chủ dự án chốt – LOẠI CHUÔI, LOẠI NGỌN, LOẠI TIP, LOẠI REN – rồi tách việc còn lại về từng xưởng:
     chuôi: Phôi Carbon → Phôi Thô → Sơn → In UV (nhận theo mã bán thành phẩm, giao Hoàn thiện theo SKU)
     ngọn : Phôi Carbon → Phôi Thô → Ngọn Taro → Hoàn thiện → Ngọn Tip (CNC cấp típ / phíp) → trả Hoàn thiện → Đóng gói (14/11)
     gậy  : Hoàn thiện → Đóng gói;  ngọn bán lẻ: Ngọn Tip → thẳng Đóng gói.
   Phân loại 3 lớp (chuyên gia vận hành 31/10):
     1. loại hàng (gậy / ngọn lẻ / chuôi lẻ / nối / phụ kiện)
     2. dòng gậy theo BẢNG TÊN GỌI – tên gọi dài (cụ thể) nhất thắng, hòa giữa 2 dòng -> chờ duyệt (đỏ)
     3. 4 thông số = mặc định của dòng (file THÔNG SỐ GẬY) + đọc từ tên / ghi chú đơn (ren, tip, đầu, tay)
   Độ tin cậy: xanh (chắc), vàng (dùng mặc định / dòng chung), đỏ (không xác định). Chủ sở hữu sửa tay -> sheet PhanLoaiSKU,
   lần sau gặp đúng tên đó dùng luôn. Giai đoạn đầu chỉ tài khoản chủ sở hữu (qtQuyen_).
   ===================================================================== */
var DH_SHEET_ID = '1FKrF_wyQcl0SpDhvoRBg7VoaBzgzhSJ7zZ5U2A5ReMU';   // Sheet "Trạng thái đơn hàng" (chia sẻ cho tài khoản chạy web)
var DH_TABS = ['DEALER', 'KHO', 'WEB LẺ CUSTOM', 'WEB LẺ ĐƠN THƯỜNG', 'NỘI ĐỊA', 'POD-A.BÁCH', 'POD-ECOMSTONE', 'OEM'];   /* 05/12 (chủ dự án): bỏ kênh A ĐÔNG, NỘI ĐỊA vào chỗ đó, OEM xuống cuối */   // 07/11: thêm kênh POD-ECOMSTONE (chưa có đơn vẫn là kênh)
var DH_NHAN_TAB = { 'DEALER': 'Dealer', 'KHO': 'Kho', 'WEB LẺ CUSTOM': 'Web lẻ – Custom', 'WEB LẺ ĐƠN THƯỜNG': 'Web lẻ – Thường', 'OEM': 'OEM', 'NỘI ĐỊA': 'Nội địa', 'A ĐÔNG': 'A Đông', 'POD-A.BÁCH': 'POD – A.Bách', 'POD-ECOMSTONE': 'POD – Ecomstone' };
var DH_CACHE_GIAY = 300;   // Sheet đơn thay đổi liên tục: nhớ tạm 5 phút, có nút "Làm mới"
var PL_SHEET = 'PhanLoaiSKU';
var PL_COT = ['TenChuan', 'TenHang', 'LoaiHang', 'Dong', 'Chuoi', 'Ngon', 'Tip', 'Ren', 'GhiChu', 'NguoiSua', 'ThoiDiem'];
/* Cột bộ phận trong Sheet đơn (dò theo tiêu đề) -> chặng */
var DH_CHANG = [['PHOI', /^PHÔI CỦA/], ['SON', /^SƠN CỦA/], ['TARO', /^TARO CỦA/], ['TIP', /LÀM ĐẦU/], ['UV', /^UV CỦA/], ['HT', /^HOÀN THIỆN CỦA/], ['DG', /TỔNG CỘNG HÀNG ĐG|ĐÓNG GÓI CỦA/]];
/* 14/11 (chủ dự án chốt): nhập giao/nhận ngay trên dòng đơn như Sheet. 10 cột phụ ở cuối dòng (sau vùng ngày):
   ĐANG Ở BP, BP KẾ TIẾP + 7 cột "XN NHẬN <bộ phận>" (bộ phận sau bấm nhận, ghi SL · tài khoản · lúc) + XN HẸN (bộ phận sau đồng ý / không kịp với ngày hẹn). */
var DH_BP = [['PHOI', 'Phôi'], ['SON', 'Sơn'], ['TARO', 'Taro'], ['UV', 'UV'], ['HT', 'Hoàn thiện'], ['TIP', 'Làm đầu'], ['DG', 'Đóng gói']];   // 14/11: thứ tự theo luồng mới – ngọn Taro → Hoàn thiện → Làm đầu → trả Hoàn thiện → Đóng gói
var DH_BP_TEN = { PHOI: 'Phôi', SON: 'Sơn', TARO: 'Taro', TIP: 'Làm đầu', UV: 'UV', HT: 'Hoàn thiện', DG: 'Đóng gói' };
var DH_P2 = [['PHOI_C', 'Phôi chuôi', 'c', 'SON'], ['PHOI_N', 'Phôi ngọn', 'n', 'TARO']];   // 15/11: Phôi 2 nhánh – chuôi giao Sơn, ngọn giao Ngọn Taro
var DH_TD_COT = ['ĐANG Ở BP', 'BP KẾ TIẾP'].concat(DH_BP.map(function(b) { return 'XN NHẬN ' + b[1].toUpperCase(); })).concat(['XN HẸN']);   // 14/11 (Claude): XN HẸN = bộ phận sau đồng ý / không kịp với ngày hẹn của bộ phận trước
/* 14/11 (chủ dự án chốt): mỗi DÒNG Sheet = một MÃ SẢN PHẨM, cấu hình bán thành phẩm khác nhau nên SL / hẹn nhập theo mã đó,
   không nhập theo tổng đơn. Mặc định lấy từ luồng xưởng đã duyệt 31/10 (xem chú thích đầu mục ĐƠN HÀNG → XƯỞNG):
     chuôi: Phôi → Sơn → UV → Hoàn thiện → Đóng gói
     ngọn : Phôi → Taro → Hoàn thiện → Làm đầu → (trả Hoàn thiện) → Đóng gói   (14/11)
     gậy  : cả 2 nhánh nên đủ 7 bộ phận;  nối / phụ kiện: không qua xưởng
   Chủ dự án sửa riêng cho từng mã ở sheet BTPTheoSKU (màn Đơn hàng → dòng → Cấu hình bán thành phẩm). */
var DH_BTP_CD = { GAY1K: ['PHOI', 'SON', 'UV', 'HT', 'TIP', 'DG'], GAY: ['PHOI', 'SON', 'TARO', 'UV', 'HT', 'TIP', 'DG'], CHUOI: ['PHOI', 'SON', 'UV', 'HT', 'DG'], NGON: ['PHOI', 'TARO', 'HT', 'TIP', 'DG'], NOI: [], PK: [] };   // 14/11: ngọn qua Hoàn thiện trước và sau Làm đầu
var DH_BTP_SHEET = 'BTPTheoSKU', DH_BTP_COT = ['TenChuan', 'TenHang', 'BTP', 'NguoiSua', 'ThoiDiem'];

var PL_LOAI = { GAY: 'Gậy (ngọn + chuôi)', GAY1K: 'Gậy 1 khúc (glassfiber nguyên cây)', NGON: 'Ngọn bán lẻ', CHUOI: 'Chuôi bán lẻ', NOI: 'Tay nối', PK: 'Phụ kiện / không sản xuất' };
var PL_CHUOI = {
  GF736DP: 'GF 736 đánh phá', GF736HK: 'GF 736 hạ khấc (chỉ foam, có đạn)', GF740: 'GF 740 (1480/2) lót trắng – 5/16-18',
  GF1480: 'GF 1450/1480 chặt đôi', GF1K: 'GF 1450/1480 nguyên cây (gậy 1 khúc)', GFFOAM: 'GF 100% foam lót trắng (Cuebots CG)', GFCBFOAM: 'GF vỏ carbon 736 chỉ foam',
  GFCB313: 'GF vỏ carbon 31.3 (Cuebots Z)', MIXCB: 'Mix vỏ carbon 21.3/30.8 vách 2mm', MIXCB25: 'Mix vỏ carbon 21.3/30.8 vách 2.5mm (tay da)',
  MIXCBPHA: 'Mix vỏ carbon 21.3/31.3 (phá)', NHAY33013: 'Nhảy 330-130', NHAY28015: 'Nhảy 280-150', NHAY390: 'Nhảy 390', PHANHAY: 'Phá nhảy 350-385',
  NHAY305: 'Nhảy 305-205', VUTRU: 'Vũ trụ (Raptor)', ECL: 'Chuôi Eclipse lót bạc', CAROM: 'Carom 720', KHONG: '—'
};
var PL_NGON = {
  FC: 'Full carbon T700 747 (30")', FCPHA: 'Full carbon phá 13.0–13.2', FCNHAY: 'Full carbon nhảy 13.9', MIX: 'Mix carbon 29" 12.5 (EVO 1/2)',
  MIXFOAM: 'Mix chỉ foam T700 747', MIXPHA: 'Mix 29" phá 13.0–13.2', NHAY139: 'Nhảy 13.9 GF lõi / vỏ carbon', GF29: 'Glassfiber 29"',
  GF1480: 'GF 1480/2 – 1450/2', GFCB: 'GF vỏ carbon 736 12.5', G750CB: 'G750 bọc carbon (Z-Wave)', ZLUK: 'Mix carbon full foam (Z-Luk)',
  CAROM: 'Carom 710 12.0', KHONG: '—'
};
var PL_TIP = {
  TIME1C: 'Time 1 Crystal', TIME2C: 'Time 2 Crystal', TIME3: 'Time 3 (Crystal)', TIME4C: 'Time 4 Crystal', TIMEK: 'Time 9 xanh 2 đen',   /* 30/11 (chủ dự án): thêm Time 1 / 2 / 4 Crystal; Time 9 xanh 1 đen → 2 đen */
   DEN7: 'Đen 7 lớp / microfiber', BAK: 'Bakelite (phá / nhảy)', NISHIKI: 'Nishiki',
  ZAN: 'Zan', KAMUI: 'Kamui', CB8: 'Cuebots 8 lớp da lợn', DALON: 'Da lợn', TIME4: 'Time 4 (carom)', KHONG: '—'
};
var PL_REN = { R388: '3/8-8', R3810: '3/8-10', R3811: '3/8-11', R3814: '3/8-14', R51614: '5/16-14', R51618: '5/16-18', UNI: 'Uniloc / UNI-QR',
  QLOC: 'Q-loc', RADIAL: 'Radial', VQR: 'Quick release (VQR)', PSJ: 'Speed joint (PSJ)', WAVY: 'Wavy', VP2: 'VP2', KHONG: '—' };

/* Bảng dòng gậy: [mã, tên, loại hàng, [tên gọi], chuôi, ngọn, tip, ren, chắc chắn?, chuôi khi tay da sport]
   Lấy từ file THÔNG SỐ GẬY (Rhino 2024/2025, EVO, Omega, Raptor, Cuebots, X-Billiards, A Ánh, Aplus) + tên hàng trong đơn 31/10. */
var PL_DONG = [
  ['EVO1', 'EVO 1 (Beast / Freedom / Rebel / Warrior)', 'GAY', ['EVO1', 'EVO 1', 'EVO BEAST', 'EVO FREEDOM', 'EVO REBEL', 'EVO WARRIOR'], 'GF736HK', 'MIX', 'TIMEK', 'R388', 1],
  ['EVO2', 'EVO 2 (Crown / Crystal / Recon)', 'GAY', ['EVO2', 'EVO 2', 'EVO CROWN', 'EVO RECON', 'EVO CRYSTAL'], 'GF736HK', 'MIX', 'TIMEK', 'R388', 1],
  ['EVO4', 'EVO 4 (Luna / Royale / Punisher / Camo)', 'GAY', ['EVO4', 'EVO 4', 'EVO LUNA', 'EVO ROYALE', 'EVO PUNISHER'], 'GF736HK', 'GF29', 'TIMEK', 'R3810', 1],
  ['EVO5', 'EVO 5 (Meg / Gemstone / Pirate)', 'GAY', ['EVO5', 'EVO 5', 'EVO MEG', 'EVO GEMSTONE', 'EVO PIRATE'], 'GF740', 'GF1480', 'DEN7', 'R51618', 1],
  ['EVOX', 'EVO phá X-1 / X-2 / X-Force', 'GAY', ['EVO/BREAK/X', 'X-FORCE', 'EVO X', 'GAY PHA TK'], 'GF736DP', 'MIXPHA', 'BAK', 'R388', 1],
  ['EVOVAL', 'EVO phá nhảy Valkyrie (VAL)', 'GAY', ['EVO/BREAK&JUMP/VAL', 'VALKYRIE', 'PHA NHAY EVO VAL', 'EVO VAL'], 'PHANHAY', 'MIXPHA', 'BAK', 'R388', 1],
  ['EVOPEG', 'EVO nhảy Pegasus (PEG, 3 khúc)', 'GAY', ['EVO/JUMP/PEG', 'PEGASUS', 'EVO PEG'], 'NHAY28015', 'NHAY139', 'BAK', 'R388', 1],
  ['EVOIG', 'EVO nhảy IG (2 khúc)', 'GAY', ['EVO/JUMP/IG', 'EVO IG'], 'NHAY390', 'NHAY139', 'BAK', 'R388', 1],
  ['EVOCHUNG', 'EVO (chưa rõ dòng)', 'GAY', ['EVO'], 'GF736HK', 'MIX', 'TIMEK', 'R388', 0],
  ['TKNHAY', 'Aplus SAM TK nhảy (390-100)', 'GAY', ['GAY NHAY TK', 'TK PRO', 'SAM TK'], 'NHAY390', 'NHAY139', 'BAK', 'R388', 1],
  ['PHANHAY2', 'Gậy phá nhảy chia 2 màu', 'GAY', ['GAY PHA NHAY CHIA 2 MAU', 'PHA NHAY CHIA 2 MAU'], 'PHANHAY', 'MIXPHA', 'BAK', 'R388', 0],
  ['CLUB', 'Gậy CLB / house (RHI68 / RHI88 / R68 / EVO6 Club)', 'GAY', ['RHI68', 'RHI88', 'R68', 'R88', 'CLUB & HOUSE', 'EVO6/CLUB', 'CLUB -', 'HOUSE CUE'], 'GF740', 'GF1480', 'DEN7', 'R51618', 1],
  ['CBCH', 'Cuebots CHS / CHL (1450 / 1480 chặt đôi)', 'GAY', ['CB-CH/', 'CHS1', 'CHS2', 'CHL1', 'CHL2', 'CHS', 'CHL'], 'GF1480', 'GF1480', 'DEN7', 'R51618', 1],
  ['CBCG', 'Cuebots CGW / CGC (ren 3/8-10)', 'GAY', ['CB-CG/', 'CGW', 'CGC'], 'GFFOAM', 'GF29', 'DEN7', 'R3810', 1],
  ['CBCGP', 'Cuebots CGP (Uniloc)', 'GAY', ['CB-CG/CGP', 'CGP'], 'GFFOAM', 'GF29', 'DEN7', 'UNI', 1],
  ['CBZ', 'Cuebots Z-Pure / Z Fusion (ZF)', 'GAY', ['CB-ZF/', 'Z FUSION', 'Z-FUSION', 'Z-PURE', 'Z PURE', 'Z-SP'], 'GFCB313', 'FC', 'CB8', 'R388', 1],
  ['CBZLUK', 'Cuebots Z-Luk', 'GAY', ['Z LUK', 'Z-LUK', 'ZLUK'], 'GFCB313', 'ZLUK', 'CB8', 'R388', 1],
  ['CBZW', 'Cuebots Z-Wave (ZW)', 'GAY', ['CB-ZW/', 'Z WAVE', 'Z-WAVE', 'ZWAVE'], 'GFCB313', 'G750CB', 'DEN7', 'RADIAL', 1],
  ['ALLINKS', 'Allin KS / Destiny (chuôi chỉ foam, ngọn G vỏ CB)', 'GAY', ['ALLIN-KS', 'ALLIN KS', 'ALLIN DESTINY'], 'GFCBFOAM', 'GFCB', 'DEN7', 'R388', 1],
  ['ALLINCRAZY', 'Allin Crazy', 'GAY', ['ALLIN CRAZY', 'CRAZY'], 'GF1480', 'GFCB', 'DEN7', 'R388', 1],
  ['WOLFWF', 'Wolf WF (poker)', 'GAY', ['WOLF-WF', 'WOLF WF'], 'GFCBFOAM', 'GFCB', 'DEN7', 'RADIAL', 1],
  ['WOLFCLB', 'Wolf CLB 1450/2', 'GAY', ['WOLF-CLB', 'WOLF CLB'], 'GF1480', 'GF1480', 'DEN7', 'R51618', 1],
  ['ALLINCHUNG', 'X-Billiards / Allin (chưa rõ dòng)', 'GAY', ['ALLIN', 'WOLF', 'LEGEND', 'CREST'], 'GF736HK', 'FC', 'DEN7', 'R388', 0],
  ['NEBULA', 'Rhino Nebula', 'GAY', ['NEBULA'], 'MIXCB', 'FC', 'TIME3', 'R388', 1, 'MIXCB25'],
  ['RETRO', 'Rhino Retro', 'GAY', ['RHI2-RETRO', 'RETRO II', 'RETRO'], 'MIXCB', 'FC', 'TIME3', 'R388', 1],
  ['MUST', 'Rhino Must', 'GAY', ['RHI2-MUST', 'RHINO MUST', 'MUST', 'MU1', 'MU2', 'MU3', 'MU4', 'MU5'], 'MIXCB', 'FC', 'TIME3', 'R388', 0],
  ['ECLIPSE', 'Rhino Eclipse II', 'GAY', ['RHI2-ECLIPSE', 'ECLIPSE II', 'ECLIPSE'], 'ECL', 'FC', 'NISHIKI', 'R388', 1],
  ['IRC', 'Rhino IRC', 'GAY', ['IRC'], 'ECL', 'FC', 'NISHIKI', 'R388', 1],
  ['BEER', 'Rhino Bia Hơi / Beer (cấu hình như Retro)', 'GAY', ['BIA HOI', 'GAY BEER'], 'MIXCB', 'FC', 'TIME3', 'R388', 1],
  ['KOMET', 'Rhino Komet 2 (phá)', 'GAY', ['KOMET', 'RHI2-KOMET'], 'MIXCBPHA', 'FCPHA', 'BAK', 'R388', 1],
  ['VOYAGER', 'Rhino Voyager đánh', 'GAY', ['VOYAGER', 'ALLSTAR'], 'MIXCB', 'FC', 'TIME3', 'R388', 1],
  ['VOYBREAK', 'Rhino Voyager phá', 'GAY', ['VOYAGER - USA BREAK', 'VOYAGER BREAK', 'USA BREAK'], 'MIXCBPHA', 'FCPHA', 'BAK', 'R388', 1],
  ['RHJUMP', 'Rhino nhảy (Jump / Parkour / Voyager Jump)', 'GAY', ['RHINO JUMP', 'PARKOUR', 'VOYAGER USA JUMP', 'USA JUMP'], 'NHAY33013', 'FCNHAY', 'BAK', 'R388', 1],
  ['LUMINAX', 'Rhino Luminax / Camo / Racing', 'GAY', ['LUMINAX', 'CAMO', 'RACING'], 'GFCBFOAM', 'MIXFOAM', 'TIME3', 'R388', 1],
  ['VIETNAM', 'Gậy Việt Nam (Tôi yêu VN / Lửa Việt)', 'GAY', ['LUA VIET', 'TOI YEU VN', 'VIET NAM'], 'MIXCB', 'FC', 'TIME3', 'R388', 0, 'MIXCB25'],
  ['OMEGA', 'Omega (Uniloc)', 'GAY', ['OMEGA'], 'GF736HK', 'MIXFOAM', 'TIMEK', 'UNI', 1],
  ['RAPTOR', 'Raptor', 'GAY', ['RAPTOR'], 'VUTRU', 'FC', 'KAMUI', 'UNI', 1],
  ['DRAGON', 'Dragon / Aileex Lux / Legend', 'GAY', ['DRAGON', 'AILEEX', 'LUX'], 'GF736HK', 'FC', 'TIME3', 'R388', 1],
  ['CAROM', 'Carom 2025', 'GAY', ['CAROM'], 'CAROM', 'CAROM', 'TIME4', 'R388', 1],
  ['THUE', 'Gậy thuê (chưa có thông số)', 'GAY', ['GAY THUE'], 'GF736DP', 'GFCB', 'DALON', 'R388', 0],
  ['GAY1K', 'Gậy 1 khúc glassfiber 1450 / 1480 (không ren)', 'GAY1K', ['1 KHUC', 'ONE PIECE', 'GMK'], 'GF1K', 'KHONG', '', 'KHONG', 1],   // 15/11 (chủ dự án): nguyên cây, không ren, có tip 12.5 / 12.2
  // Ngọn bán lẻ (đi Phôi → Taro → Tip → thẳng Đóng gói)
  ['NG-RHINO', 'Ngọn carbon Rhino (single shaft)', 'NGON', ['SINGLE SHAFT', 'SNOOKER & ENGLISH POOL SHAFT', 'C30PT', 'NGON DANH CARBON RHINO', 'MUST SHAFT', 'SHAFT ONLY'], 'KHONG', 'FC', 'TIME3', '', 1],
  ['NG-BREAK', 'Ngọn phá carbon', 'NGON', ['BREAK SHAFT'], 'KHONG', 'FCPHA', 'BAK', 'R388', 1],
  ['NG-KOMET', 'Ngọn Komet 2 (phá, 13.0, ren 3/8-8)', 'NGON', ['KOMET BREAK SHAFT', 'KOMET II', 'KOMET'], 'KHONG', 'FCPHA', 'BAK', 'R388', 1],
  ['NG-CAROM', 'Ngọn carom carbon', 'NGON', ['CAROM SINGLE SHAFT'], 'KHONG', 'CAROM', 'TIME4', '', 1],
  ['NG-ZWAVE', 'Ngọn Z-Wave', 'NGON', ['Z-WAVE CARBON SINGLE SHAFT', 'NGON DANH ZWAVE'], 'KHONG', 'G750CB', 'DEN7', '', 1],
  ['NG-ZNITRO', 'Ngọn Cuebots Z-Nitro', 'NGON', ['Z NITRO', 'Z-NITRO'], 'KHONG', 'FC', 'CB8', 'R388', 1],
  ['NG-HORNET', 'Ngọn nhảy Hornet', 'NGON', ['HORNET'], 'KHONG', 'NHAY139', 'BAK', 'R388', 0],
  ['NG-CREST', 'Ngọn đánh Crest', 'NGON', ['CREST S'], 'KHONG', 'FC', 'ZAN', 'R388', 0],
  ['NG-CHUNG', 'Ngọn lẻ (chưa rõ dòng)', 'NGON', [], 'KHONG', 'FC', 'TIME3', '', 0],
  // Chuôi bán lẻ
  ['CH-LUMINAX', 'Chuôi Luminax / Racing', 'CHUOI', ['LUMINAX CUE BUTT', 'RACING CUE BUTT'], 'GFCBFOAM', 'KHONG', 'KHONG', 'R388', 1],
  ['CH-RETRO', 'Chuôi Retro (mix vỏ carbon, hạ khấc bạc)', 'CHUOI', ['RETRO POOL CUE BUTT', 'RETRO CUE BUTT'], 'MIXCB', 'KHONG', 'KHONG', 'R388', 1],
  ['CH-RHINO', 'Chuôi Rhino (chưa rõ dòng, vd. Must)', 'CHUOI', ['MUST CUE BUTT', 'CUE BUTT'], 'MIXCB', 'KHONG', 'KHONG', 'R388', 0],
  ['NOI', 'Tay nối (extension)', 'NOI', [], 'KHONG', 'KHONG', 'KHONG', 'KHONG', 1],
  ['PK', 'Phụ kiện', 'PK', [], 'KHONG', 'KHONG', 'KHONG', 'KHONG', 1]
];

var PL_DAU_MD = { 'GAY1K': '12.5', 'NG-ZWAVE': '12.5', 'NG-KOMET': '13.0', 'KOMET': '13.0', 'CBZW': '12.5', 'CBZ': '12.5', 'CBZLUK': '12.5' };   // đầu mặc định theo Thông số gậy
function plChuan_(s) {   // HOA, bỏ dấu, gộp khoảng trắng – để so tên gọi
  return String(s || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/Đ/g, 'D').replace(/[–—]/g, '-')
    .replace(/[“”"″]/g, '"').replace(/\s+/g, ' ').trim();
}
var __PL_RE = null;
function plDongRe_() {
  if (__PL_RE) return __PL_RE;
  __PL_RE = [];
  PL_DONG.forEach(function(d) {
    (d[3] || []).forEach(function(a) {
      var e = plChuan_(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var sau = /[A-Z0-9]$/.test(plChuan_(a)) ? '(?=$|[^A-Z])' : '';   // sau tên gọi được có số (RHI2-KOMET2, VAL1); tên gọi kết thúc bằng "/" thì không cần ranh giới
      __PL_RE.push({ dong: d[0], loai: d[2], dai: a.length, re: new RegExp('(?:^|[^A-Z0-9])' + e + sau) });
    });
  });
  return __PL_RE;
}
function plTimDong_(ma) { for (var i = 0; i < PL_DONG.length; i++) if (PL_DONG[i][0] === ma) return PL_DONG[i]; return null; }

/* Loại hàng từ tên + ghi chú đơn */
function plLoaiHang_(t, g) {
  if (/CHI DAT NOI/.test(g)) return 'NOI';
  if (/GLOVE|CUE CASE|SOFT CUE CASE|HARD CUE CASE|T-SHIRT|POLO|PATCH|WEIGHT BOLT|JOINT TESTER|POOL CUE TIP|^NISHIKI|^ZAN TIP|BAO CO|GANG TAY/.test(t)) return 'PK';
  if (/EXTENSION|(^|[^A-Z])NOI([^A-Z]|$)|TAY NOI/.test(t)) return 'NOI';
  if (/(^|[^0-9])1\s*KHUC|ONE[\s-]*PIECE|(^|[^A-Z])GMK/.test(t)) return 'GAY1K';   // 15/11: gậy 1 khúc
  if (/CUE BUTT|BUTT ONLY/.test(t) || /CHI GUI CHUOI/.test(g)) return 'CHUOI';
  if (/SHAFT|^NGON|C30PT/.test(t) || /CHI GUI NGON/.test(g)) return 'NGON';
  return 'GAY';
}
/* Ren đọc từ tên / ghi chú. Trả mã PL_REN hoặc '' */
function plRen_(t, g) {
  var x = t + ' | ' + g;
  var m = x.match(/JOINT(?: TYPE)?:*\s*([^_|]+)/);   // "_Joint: 3/8-10" trong ghi chú đơn web ưu tiên
  var tim = function(s) {
    if (/UNI-?QR|UNILOC|\/U\//.test(s)) return 'UNI';
    if (/Q-?LOC/.test(s)) return 'QLOC';
    if (/VQR|QUICK RELEASE/.test(s)) return 'VQR';
    if (/PSJ|SPEED JOINT/.test(s)) return 'PSJ';
    if (/WAVY/.test(s)) return 'WAVY';
    if (/VP2/.test(s)) return 'VP2';
    if (/RADIAL/.test(s)) return 'RADIAL';
    if (/5\/16[-\/ ]?14/.test(s)) return 'R51614';
    if (/5\/16[-\/ ]?18|51618|\/18\//.test(s)) return 'R51618';
    if (/3\/8[-\/ ]?14/.test(s)) return 'R3814';
    if (/3\/8[-\/ ]?11/.test(s)) return 'R3811';
    if (/3\/8[-\/ ]?10|\/10\//.test(s)) return 'R3810';
    if (/3\/8[-\/ ]?8|\/388\/|\(3\/8-8\)/.test(s)) return 'R388';
    return '';
  };
  if (m) { var r1 = tim(m[1]); if (r1) return r1; }
  var r = tim(x);
  if (r) return r;
  var c = t.match(/C30PT[\d.]+\/[\d.,]+\/(\w+)/);   // RHI2-C30PT21.5/11.8/18
  if (c) return { '18': 'R51618', '10': 'R3810', '8': 'R388', 'QLOC': 'QLOC', 'U': 'UNI' }[c[1]] || '';
  return '';
}
function plTip_(t, g) {
  var x = t + ' | ' + g;
  if (/NISHIKI/.test(x)) return 'NISHIKI';
  if (/ZAN TIP|TIP ZAN/.test(x)) return 'ZAN';
  if (/KAMUI/.test(x)) return 'KAMUI';
  if (/TIP DA LON|PIG SKIN/.test(x)) return 'DALON';
  if (/TIME CRYSTAL|NEW TIME/.test(x)) return 'TIME3';
  return '';
}
function plDau_(t) {   // đường kính đầu ngọn
  var m = t.match(/(?:^|[^\d.])(9\.5|10\.5|1[0-4][.,]\d)(?:\s*MM)?(?=$|[^\d])/);
  if (m) return m[1].replace(',', '.');
  m = t.match(/(?:^|[^\d.])(1[0-4])\s*MM/);   // "Carom Single Shaft 12mm"
  return m ? m[1] + '.0' : '';
}
function plTay_(t) {
  if (/SPORT WRAP|SPORT/.test(t)) return 'SPORT';
  if (/WRAPLESS|\/NW\/|TAY TRON/.test(t)) return 'TRON';
  if (/LEATHER WRAP|\/LW|TAY DA/.test(t)) return 'DA';
  return '';
}

/* Phân loại 1 dòng hàng. sua = bản sửa tay (PhanLoaiSKU) nếu có */
/* Kiểu gậy + chất liệu (01/11, chủ dự án): Đánh / Nhảy / Phá / Phá nhảy; Full carbon → Mix carbon+GF → Glassfiber.
   GF vỏ carbon / G750 bọc carbon / nhảy 13.9 GF lõi vỏ carbon = Mix. Chuôi bán lẻ lấy chất liệu theo chuôi, còn lại theo ngọn. */
var PL_KIEU = { DANH: 'Đánh', NHAY: 'Nhảy', PHA: 'Phá', PHANHAY: 'Phá nhảy' };
var PL_VL = { FC: 'Full carbon', MIX: 'Mix carbon + glassfiber', GF: 'Glassfiber', KHAC: 'Khác / chưa rõ' };
var PL_VL_NGON = { FC: 'FC', FCPHA: 'FC', FCNHAY: 'FC', MIX: 'MIX', MIXFOAM: 'MIX', MIXPHA: 'MIX', NHAY139: 'MIX', GFCB: 'MIX', G750CB: 'MIX', ZLUK: 'MIX', GF29: 'GF', GF1480: 'GF' };
var PL_VL_CHUOI = { GF1K: 'GF', MIXCB: 'MIX', MIXCB25: 'MIX', MIXCBPHA: 'MIX', GFCBFOAM: 'MIX', GFCB313: 'MIX', GF736DP: 'GF', GF736HK: 'GF', GF740: 'GF', GF1480: 'GF', GFFOAM: 'GF' };
function plKieu_(o) {
  var c = o.chuoi || '', n = o.ngon || '';
  var kc = PL_KIEU_KHUC[c] || '', kn = PL_KIEU_KHUC[n] || '';   // 02/11: kiểu của loại chuôi / ngọn chủ dự án thêm trên web
  o.kieu = (c === 'PHANHAY' || kc === 'PHANHAY' || kn === 'PHANHAY') ? 'PHANHAY' : (/PHA$/.test(n) || c === 'GF736DP' || c === 'MIXCBPHA' || kc === 'PHA' || kn === 'PHA') ? 'PHA' : (/NHAY/.test(n) || /^NHAY/.test(c) || kc === 'NHAY' || kn === 'NHAY') ? 'NHAY' : 'DANH';
  o.vl = (o.loai === 'CHUOI' || o.loai === 'GAY1K' ? PL_VL_CHUOI[c] : (PL_VL_NGON[n] || PL_VL_CHUOI[c])) || 'KHAC';
  /* 02/11 (chủ dự án): 2 nhãn chất liệu – chuôi và ngọn có thể khác nhau. '' = SKU không có khúc đó */
  var coC = o.loai === 'GAY' || o.loai === 'CHUOI' || o.loai === 'GAY1K', coN = o.loai === 'GAY' || o.loai === 'NGON';
  o.vlC = coC ? (PL_VL_CHUOI[c] || 'KHAC') : '';
  o.vlN = coN ? (PL_VL_NGON[n] || 'KHAC') : '';
  return o;
}
function plPhanLoai_(ten, ghiChu, sua) { return plKieu_(plPhanLoai0_(ten, ghiChu, sua)); }
function plPhanLoai0_(ten, ghiChu, sua) {
  var t = plChuan_(ten), g = plChuan_(ghiChu);
  var o = { loai: '', dong: '', chuoi: '', ngon: '', tip: '', ren: '', dau: plDau_(t), tay: plTay_(t), tin: 'xanh', nguon: 'tu-dong', lyDo: [] };
  if (sua) {
    o.loai = sua.LoaiHang; o.dong = sua.Dong; o.chuoi = sua.Chuoi; o.ngon = sua.Ngon; o.tip = sua.Tip; o.ren = sua.Ren;
    o.nguon = 'duyet'; return o;
  }
  o.loai = plLoaiHang_(t, g);
  if (o.loai === 'NGON' && /C30PT/.test(t)) t = t + ' SINGLE SHAFT';   // RHI2-C30PT21.5/11.8/18 = ngọn carbon 30" bán lẻ
  if (o.loai === 'PK' || o.loai === 'NOI') { o.dong = o.loai; o.chuoi = o.ngon = o.tip = 'KHONG'; o.ren = 'KHONG'; return o; }
  // dòng: tên gọi dài nhất thắng, chỉ xét dòng cùng loại hàng (gậy / ngọn / chuôi)
  var best = 0, ds = {};
  plDongRe_().forEach(function(a) {
    if (a.loai !== o.loai || !a.re.test(t)) return;
    if (a.dai > best) { best = a.dai; ds = {}; }
    if (a.dai === best) ds[a.dong] = 1;
  });
  var tim = Object.keys(ds);
  if (tim.length > 1) { o.tin = 'do'; o.lyDo.push('khớp nhiều dòng: ' + tim.join(', ')); }
  var d = plTimDong_(tim[0] || (o.loai === 'NGON' ? 'NG-CHUNG' : ''));
  if (!d) { o.tin = 'do'; o.lyDo.push('không nhận ra dòng gậy'); o.chuoi = o.loai === 'NGON' ? 'KHONG' : ''; o.ngon = o.loai === 'CHUOI' ? 'KHONG' : ''; o.tip = ''; o.ren = plRen_(t, g); return o; }
  o.dong = d[0];
  o.chuoi = (o.tay === 'SPORT' && d[9]) ? d[9] : d[4];
  o.ngon = d[5]; o.tip = d[6];
  if (!d[8] && o.tin === 'xanh') { o.tin = 'vang'; o.lyDo.push('dòng chung / chưa có thông số chắc chắn'); }
  var ren = plRen_(t, g);
  if (ren) o.ren = ren;
  else if (d[7]) { o.ren = d[7]; if (o.loai === 'NGON' && o.tin === 'xanh') { o.tin = 'vang'; o.lyDo.push('ren lấy mặc định của dòng'); } }
  else { o.ren = ''; if (o.tin !== 'do') { o.tin = 'vang'; o.lyDo.push('chưa đọc được ren'); } }
  var tip = plTip_(t, g);
  if (tip) o.tip = tip;
  if (!o.dau && d[0] === 'GAY1K') o.dau = /1480/.test(t) ? '12.2' : '12.5';   // 15/11 tối (chủ dự án): bản 1480 dài hơn 30 mm ở ĐẦU (côn giữ nguyên) nên đầu nhỏ hơn: 1480 → 12.2, 1450 → 12.5
  if (!o.dau && PL_DAU_MD[d[0]]) o.dau = PL_DAU_MD[d[0]];
  if (o.loai === 'NGON' && !o.dau && o.tin === 'xanh' && o.ngon !== 'FCPHA' && o.ngon !== 'NHAY139' && o.ngon !== 'FCNHAY') { o.tin = 'vang'; o.lyDo.push('chưa đọc được đường kính đầu'); }
  return o;
}

/* ---------- đọc Sheet đơn hàng (chỉ đọc) ---------- */
function dhSo_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  var s = String(v == null ? '' : v).replace(/,/g, '').trim();
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : 0;   // chữ / ngày / "chờ phôi" -> 0 (không đoán số từ chuỗi lạ)
}
function dhNgay_(v, nam) {   // deadline dd/mm (Sheet hay đảo ngày/tháng) -> 'yyyy-mm-dd'
  var d, m;
  if (Object.prototype.toString.call(v) === '[object Date]') {
    if (isNaN(v.getTime())) return '';
    var dd = Number(Utilities.formatDate(v, TZ_VN, 'dd')), mm = Number(Utilities.formatDate(v, TZ_VN, 'MM'));
    if (dd > 12) { d = dd; m = mm; } else { d = mm; m = dd; }   // giống script đơn hàng: ngày ≤ 12 là bị đảo
  } else {
    var x = String(v || '').match(/(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{4}))?/);
    if (!x) return '';
    d = Number(x[1]); m = Number(x[2]);
    if (x[3] && d >= 1 && d <= 31 && m >= 1 && m <= 12) return x[3] + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);   // 16/11 rà soát: ô ghi rõ năm (web ghi '05/01/2027) -> giữ năm
  }
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12)) return '';
  if (DH_NAM_CD_) return nam + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);   // tab HT-<năm>: dùng đúng năm của tab
  return dhNamGan_(nam, m, d);
}
var DH_NAM_CD_ = 0;
/* 16/11 rà soát: ngày không ghi năm -> chọn năm gần hôm nay nhất (lệch quá ~6 tháng thì lùi / tiến 1 năm),
   để 20/12 đọc "05/01" là tháng 1 năm sau, 05/01 đọc "30/12" là tháng 12 năm trước */
function dhNamGan_(nam, m, d) {
  var hn = DH_HOM_ || (DH_HOM_ = homNayVN_()), y = Number(String(hn).slice(0, 4)) || Number(nam);
  var f = function (yy) { return yy + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); };
  var t0 = Date.parse(hn + 'T00:00:00Z'), t = Date.parse(f(y) + 'T00:00:00Z'), N = 183 * 864e5;
  if (t - t0 > N) return f(y - 1);
  if (t0 - t > N) return f(y + 1);
  return f(y);
}
function dhDocTab_(sh, tab, nam, gioiHan, meta) {
  // Chỉ đọc tới cột cần dùng (Sheet có hàng trăm cột "ngày nhận hàng" phía sau); tab tự thêm: giới hạn số dòng (02/11)
  var nr = sh.getLastRow(), nc = Math.min(sh.getLastColumn(), 60);
  if (gioiHan && nr > gioiHan) nr = gioiHan;
  if (nr < 2 || nc < 2) return [];
  var dau = sh.getRange(1, 1, Math.min(nr, 10), nc).getValues(), hi = -1;
  for (var r = 0; r < dau.length; r++) {
    var j = dau[r].join('|').toUpperCase();
    if (j.indexOf('LOẠI HÀNG') >= 0 || j.indexOf('SL ĐẶT') >= 0) { hi = r; break; }
  }
  if (hi < 0) return [];
  var h = dau[hi].map(function(x) { return String(x == null ? '' : x).trim().toUpperCase(); });
  var tim = function(ks) { for (var i = 0; i < h.length; i++) for (var k = 0; k < ks.length; k++) if (h[i].indexOf(ks[k]) >= 0) return i; return -1; };
  var cTen = tim(['LOẠI HÀNG']), cPhoi = tim(['LOẠI PHÔI']), cSL = tim(['SỐ LƯỢNG ĐẶT', 'SL ĐẶT']), cThieu = tim(['CÒN THIẾU']), cDL = tim(['DEADLINE']), cCT = tim(['CHÚ THÍCH']), cKenh = tim(['KÊNH', 'NGUỒN ĐƠN']), cHanMoi = (cDL >= 0 && /HẠN MỚI|GIA HẠN|HẠN HT|DEADLINE MỚI/.test(h[cDL + 1] || '')) ? cDL + 1 : tim(['HẠN MỚI', 'GIA HẠN', 'DEADLINE MỚI']),   /* 15/11: cột gia hạn ngay bên phải Deadline */ cGiao = tim(['CÓ THỂ GIAO']), cTra = tim(['ĐÃ TRẢ KHÁCH', 'HÀNG ĐI']);
  if (cTen < 0) cTen = 1;
  var cKho = tim(['HÀNG CÒN LẠI', 'CÒN LẠI TRONG KHO']);   // 15/11 đêm: "Hàng còn lại trong kho và đóng gói, có thể giao" (TP Đóng gói ghi)
  var chang = {}, hong = {}, hen = {};
  /* 07/11 (theo ORDER·FLOW): cột "Ngày hẹn trả …" của từng công đoạn (BP60 = Phôi) */
  h.forEach(function(x, i) { if (x.indexOf('NGÀY HẸN TRẢ') < 0) return; var k = /BP60|PHÔI/.test(x) ? 'PHOI' : /SƠN/.test(x) ? 'SON' : /TARO/.test(x) ? 'TARO' : /TIP|ĐẦU/.test(x) ? 'TIP' : /UV/.test(x) ? 'UV' : /HT|HOÀN THIỆN/.test(x) ? 'HT' : ''; if (k && hen[k] == null) hen[k] = i; });
  DH_CHANG.forEach(function(c) {
    for (var i = 0; i < h.length; i++) if (c[1].test(h[i])) {
      chang[c[0]] = i;
      for (var k = i + 1; k <= i + 3 && k < h.length; k++) {   // "Hỏng cần làm bù" đứng ngay sau cột bộ phận
        if (/HỎNG/.test(h[k])) { hong[c[0]] = k; break; }
        if (c[0] !== 'DG' && DH_CHANG.some(function(z) { return z[1].test(h[k]); })) break;   // 15/11 đêm: gặp cột bộ phận KHÁC thì dừng – Phôi không có cột hỏng, trước đây lấy nhầm cột hỏng của Sơn (đếm trùng)
      }
      break;
    }
  });
  var cMax = Math.max.apply(null, [cTen, cPhoi, cSL, cThieu, cDL, cCT, cKenh, cHanMoi, cGiao, cTra, cKho].concat(Object.keys(chang).map(function(k) { return chang[k]; }), Object.keys(hong).map(function(k) { return hong[k]; }), Object.keys(hen).map(function(k) { return hen[k]; }))) + 1;
  if (meta) { meta.hdr = hi + 1; meta.qty = chang; meta.hen = hen; meta.ten = cTen; meta.sl = cSL; meta.phoi = cPhoi; meta.thieu = cThieu; meta.dl = cDL; meta.hanMoi = cHanMoi; meta.hong = hong; meta.giao = cGiao; meta.kho = cKho; meta.tra = cTra; meta.ct = cCT; }   // 14/11: cột bộ phận để ghi đúng ô khi lưu giao/nhận
  var v = sh.getRange(1, 1, nr, Math.max(1, cMax)).getValues();
  var out = [], ma = '', trong = 0, uuDon = '', nhom = '';   // nhom: dòng tiêu đề nhóm ghi tên kênh (tab HT chép nhiều kênh vào 1 tab)
  for (var r2 = hi + 1; r2 < v.length; r2++) {
    var row = v[r2], ten = String(row[cTen] == null ? '' : row[cTen]).trim(), m0 = String(row[0] == null ? '' : row[0]).trim();
    if (!ten && !m0) { if (++trong >= 200) break; continue; }
    trong = 0;
    if (dhSo_(row[cSL]) <= 0) { var kn0 = dhKenhTen_(m0) || dhKenhTen_(ten); if (kn0) { nhom = kn0; continue; } }
    if (dhLaGhiChu_(m0, ten, row)) continue;   // 07/11 (theo ORDER·FLOW): dòng ghi chú chung ("CẦN THÊM … 300PCS/TUẦN") không phải đơn, không đổi mã đơn
    if (m0 && dhLaMa_(m0)) { ma = m0; uuDon = dhUuTien_(m0) ? ma : ''; }   // 07/11: mã nhóm không có chữ số (vd #DEMO) vẫn là mã đơn   // 03/11: "ưu tiên" ở ô mã đơn -> cả đơn ưu tiên (các dòng sau cùng mã)
    var sl = dhSo_(row[cSL]);
    if (!ten || sl <= 0) continue;
    var o = { tab: tab, kenh: DH_NHAN_TAB[tab] || tab, dong: r2 + 1, maDon: m0 || ma, ten: ten.replace(/\s+/g, ' '), ghiChu: [cPhoi >= 0 ? row[cPhoi] : '', cCT >= 0 ? row[cCT] : ''].map(function(x) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }).filter(Boolean).join(' · ').slice(0, 300),
      sl: sl, thieu: cThieu >= 0 ? Math.max(0, dhSo_(row[cThieu])) : Math.max(0, sl - (cTra >= 0 ? dhSo_(row[cTra]) : 0)),   // không có cột "Còn thiếu" -> đặt − đã trả (không coi là đã xong)
      dl: cDL >= 0 ? dhNgay_(row[cDL], nam) : '', qua: {}, hong: {},
      giao: cGiao >= 0 ? Math.max(0, dhSo_(row[cGiao])) : 0, daTra: cTra >= 0 ? Math.max(0, dhSo_(row[cTra])) : 0, kho: cKho >= 0 ? Math.max(0, dhSo_(row[cKho])) : 0,
      phoi: cPhoi >= 0 ? String(row[cPhoi] == null ? '' : row[cPhoi]).replace(/[ \t]+/g, ' ').trim().slice(0, 500) : '',   // 15/11: cột LOẠI PHÔI = Note của mã hàng (hiện dưới tên trên web)
      chuThich: cCT >= 0 ? String(row[cCT] == null ? '' : row[cCT]).replace(/\s+/g, ' ').trim().slice(0, 500) : '' };
    dhMaDon_(o, nam);
    var uu = [];   // 03/11 (chủ dự án): mã có chữ "ưu tiên" ở bất kỳ ô nào của dòng (cột loại phôi, hạn mới, ghi chú…); giữ lời ghi kèm
    for (var cu = (m0 && dhLaMa_(m0)) ? 1 : 0; cu < row.length; cu++) { var t = row[cu]; if (typeof t === 'string' && dhUuTien_(t)) { t = t.replace(/\s+/g, ' ').trim(); if (uu.indexOf(t) < 0) uu.push(t); } }
    if (uu.length) o.uuTien = uu.join(' · ').slice(0, 160);
    if (uuDon && o.maDon === uuDon) { o.uuDon = 1; o.uuTien = 'Cả đơn ưu tiên' + (o.uuTien ? ' · ' + o.uuTien : ''); }
    Object.keys(chang).forEach(function(k) {   // ô trống = chưa ghi (bỏ qua), khác với ghi số 0
      var cell = row[chang[k]];
      if (typeof cell === 'number' || /^\s*\d+(\.\d+)?\s*$/.test(String(cell == null ? '' : cell))) o.qua[k] = Math.min(sl, Math.max(0, dhSo_(cell)));
    });
    Object.keys(hong).forEach(function(k) { var x = dhSo_(row[hong[k]]); if (x > 0) o.hong[k] = Math.min(sl, x); });
    Object.keys(hen).forEach(function(k) { var x = dhNgay_(row[hen[k]], nam); if (x) (o.hen = o.hen || {})[k] = x; });
    dhP2Gan_(o, chang.PHOI != null ? row[chang.PHOI] : null, hen.PHOI != null ? row[hen.PHOI] : null, nam);   // 15/11: Phôi 2 nhánh (chuôi / ngọn)
    if (cHanMoi >= 0) { var hm = dhNgay_(row[cHanMoi], nam); if (hm) { if (o.ngayDat && hm < o.ngayDat) hm = (Number(hm.slice(0, 4)) + 1) + hm.slice(4); hm = dhDlTheoDat_(hm, o.ngayDat); o.hanMoi = hm; if (hm !== o.dl) { o.dlGoc = o.dl || ''; o.dl = hm; } } }   // 15/11 (chủ dự án): "Hạn mới HT đơn cũ" = deadline mới, thay deadline gốc ở mọi chỗ (cả email, bản chụp, thống kê máy chủ)
    if (cKenh >= 0) { var kc = dhKenhTen_(row[cKenh]); if (kc) o.kenhCot = kc; }
    if (nhom) o.kenhNhom = nhom;
    out.push(o);
  }
  return out;
}
/* 07/11 (theo ORDER·FLOW): dòng ghi chú chung trong Sheet đơn – có từ khóa ghi chú và ít ô có dữ liệu */
var DH_GHI_CHU = /CHÚ Ý|\bNOTE\b|TẤT CẢ CÁC GẬY|DÙNG CHO|CẦN THÊM|STOCK KHO|CẬP NHẬT|TRỌNG LƯỢNG|1 TUẦN|\/TUẦN|HỢP ĐỒNG|\bHSG\b/;
function dhLaGhiChu_(m0, ten, row) {
  var t = (String(m0 || '') + ' ' + String(ten || '')).toUpperCase(); if (!DH_GHI_CHU.test(t)) return false;
  var n = 0; for (var i = 0; i < row.length && n <= 4; i++) if (String(row[i] == null ? '' : row[i]).trim() !== '') n++;
  return n <= 4;
}
/* 07/11: chữ trong ô -> tên tab kênh chuẩn (DEALER, KHO, … hoặc nhãn "Dealer", "POD – A.Bách") */
function dhKenhTen_(t) {
  var c = plChuan_(String(t == null ? '' : t)).replace(/[^A-Z0-9]/g, ''); if (!c || c.length > 24) return '';
  for (var i = 0; i < DH_TABS.length; i++) { var a = DH_TABS[i]; if (plChuan_(a).replace(/[^A-Z0-9]/g, '') === c || plChuan_(DH_NHAN_TAB[a] || '').replace(/[^A-Z0-9]/g, '') === c) return a; }
  return '';
}
/* mã đơn: ngắn, không phải câu ghi chú (ORDER·FLOW giữ cả mã không có chữ số như #DEMO) */
/* 09/11: ô bắt đầu bằng "#" là mã đơn dù dài / nhiều chữ (vd "#ĐƠN TRẢ HÀNG TUẦN (09/11-14/11)" – trước đây quá 4 chữ nên các dòng sau bị gán vào mã liền trước "#31/10") */
function dhLaMa_(m0) { m0 = String(m0 || '').trim(); if (!m0 || DH_GHI_CHU.test(m0.toUpperCase())) return false; if (/^#/.test(m0)) return m0.length <= 60; return m0.length <= 40 && m0.split(/\s+/).length <= 4; }
/* 03/11: nhận chữ "ưu tiên" (hoa / thường, có / không dấu) */
function dhUuTien_(t) { return /\bUU\s*TIEN\b/.test(plChuan_(t)); }
function dhUuDongGoi_(ds, uu) {
  var k = function(o) { return String(o.maDon || '').replace(/^#/, '').replace(/\s+/g, '').toUpperCase() + '|' + dhTenKhoa_(o.ten); };
  var dU = {}, dK = {};
  (uu || []).forEach(function(o) { var x = k(o); dU[x] = dU[x] ? 'nhieu' : o; });   // uu = dòng gốc của tab ĐƠN ƯU TIÊN (tab = tên tab, dong = số dòng)
  ds.forEach(function(o) { if (o.phu) return; var x = k(o); dK[x] = (dK[x] || 0) + 1; });
  var n = 0;
  ds.forEach(function(o) {
    if (o.phu) return; var x = k(o), u = dU[x];
    if (!u || u === 'nhieu' || dK[x] !== 1) return;
    o.giao = u.giao || 0; o.kho = u.kho || 0; o.daTra = u.daTra || 0; o.dgUu = [u.tab, u.dong]; n++;   // dgUu = [tab ưu tiên, dòng] – web sửa 3 cột này thì ghi vào đó
  });
  return n;
}
/* 13/11: khóa tên hàng để đối chiếu tab ĐƠN ƯU TIÊN với Kho (mã trong tab ưu tiên có tiền tố #NEW-/#KHO- nên không trùng mã Kho) */
function dhTenKhoa_(t) { return String(t == null ? '' : t).toUpperCase().replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim(); }
/* 13/11: tab có dấu cách ở đầu/cuối tên (vd " POD-ECOMSTONE") – getSheetByName không tìm ra, nên tìm thêm theo tên đã cắt */
function dhNgayThat_(s) {   // 'yyyy-mm-dd' có thật (chặn 2026-13-45, 2026-02-30)
  s = String(s || ''); if (!/^\d{4}-\d\d-\d\d$/.test(s)) return false;
  var d = new Date(s + 'T00:00:00Z'); return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
function dhTabGhi_(ss, ten) {   // 16/11 rà soát (bảo mật): web chỉ được ghi vào tab đơn hàng – không ghi vào tab ĐẾN HẠN 10 NGÀY / HT-<năm>
  var t = String(ten || '').trim();
  if (!t || t.toUpperCase() === DH10_TEN || DH_TAB_HT.test(t)) return null;
  return dhTimTab_(ss, t);
}
function dhTenTab_(t) { t = String(t == null ? '' : t); try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {} return t.replace(/[ĐđÐð]/g, 'D').replace(/\s+/g, ' ').trim().toUpperCase(); }   // 05/12: tên tab so không dấu, không phân biệt hoa / thường
function dhTabCo_(ds, ten) { var k = dhTenTab_(ten); for (var i = 0; i < (ds || []).length; i++) if (dhTenTab_(ds[i]) === k) return true; return false; }
function dhTimTab_(ss, ten) {
  var sh = ss.getSheetByName(ten); if (sh) return sh;
  var a = ss.getSheets(), t = String(ten).trim().toUpperCase();
  t = dhTenTab_(ten); for (var i = 0; i < a.length; i++) if (dhTenTab_(a[i].getName()) === t) return a[i];
  return null;
}
/* Mã đơn "RHINO-22/06" -> người đặt + ngày đặt (giống web app đơn hàng); deadline trước ngày đặt -> sang năm sau */
var DH_HOM_ = '';
function dhMaDon_(o, nam) {
  var s = String(o.maDon || ''), m = s.match(/(\d{1,2})\s*\/+\s*(\d{1,2})/);   // 16/11 tối: nhận cả "10//11" (gõ thừa dấu /)
  o.nguoiDat = s.replace(/^[#(\s]+/, '').split(/[-–]\s*\d{1,2}\s*\//)[0].replace(/\d+.*$/, '').replace(/[-–()\s]+$/, '').trim().slice(0, 40);
  if (!/[A-Za-zÀ-ỹ]/.test(o.nguoiDat)) o.nguoiDat = '';
  o.ngayDat = '';
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 31 && Number(m[2]) >= 1 && Number(m[2]) <= 12) {
    o.ngayDat = nam + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    if (o.ngayDat > (DH_HOM_ || (DH_HOM_ = homNayVN_()))) o.ngayDat = (nam - 1) + o.ngayDat.slice(4);   // đặt tháng 12 năm trước
    if (o.dl && o.dl < o.ngayDat) o.dl = (Number(o.dl.slice(0, 4)) + 1) + o.dl.slice(4);
    o.dl = dhDlTheoDat_(o.dl, o.ngayDat);
  }
  return o;
}
/* 05/12 rà soát: deadline không ghi năm đọc theo "năm gần hôm nay" (±6 tháng) nên đơn trễ lâu (đặt 10/05, hạn 20/05,
   đọc ngày 01/12) bị đẩy sang 20/05 năm sau. Neo theo ngày đặt: hạn cách ngày đặt hơn 300 ngày mà lùi 1 năm vẫn
   không trước ngày đặt -> lùi 1 năm. */
function dhDlTheoDat_(dl, nd) {
  if (!dl || !nd || !/^\d{4}-/.test(dl)) return dl;
  var lui = (Number(dl.slice(0, 4)) - 1) + dl.slice(4);
  return (Date.parse(dl) - Date.parse(nd) > 300 * 864e5 && lui >= nd) ? lui : dl;
}
/* ===== 14/11: giao/nhận theo bộ phận – dò 10 cột phụ cuối dòng, quyền theo xưởng của tài khoản ===== */
function dhCotTheoDoi_(sh, nr, hr) {   // -> {tên cột: số cột 1-based} đã có trong Sheet (null nếu chưa tạo). hr = dòng tiêu đề (1-based)
  var last = sh.getLastColumn();
  if (last < 2) return null;
  var h = sh.getRange(Math.max(1, hr || 1), 1, 1, last).getValues()[0].map(function(x) { return String(x == null ? '' : x).trim().toUpperCase(); });
  var idx = {}, co = 0;
  DH_TD_COT.forEach(function(n) { var i = h.indexOf(n); if (i >= 0) { idx[n] = i + 1; co++; } });
  return co ? idx : null;
}
function dhDocTheoDoi_(sh, nr, idx) {   // đọc 1 lần vùng cột phụ -> {dòng: {o, k, x:{PHOI,...}}}
  var cot = Object.keys(idx).map(function(k) { return idx[k]; });
  var c0 = Math.min.apply(null, cot), c1 = Math.max.apply(null, cot);
  var v = sh.getRange(1, c0, nr, c1 - c0 + 1).getValues();
  var pos = {};
  DH_TD_COT.forEach(function(n) { pos[n] = idx[n] ? idx[n] - c0 : -1; });
  var out = {};
  for (var r = 1; r < v.length; r++) {
    var row = v[r], x = { x: {} }, co = false;
    if (pos['ĐANG Ở BP'] >= 0) { var a = String(row[pos['ĐANG Ở BP']] == null ? '' : row[pos['ĐANG Ở BP']]).trim().toUpperCase(); if (a) { x.o = a; co = true; } }
    if (pos['BP KẾ TIẾP'] >= 0) { var b = String(row[pos['BP KẾ TIẾP']] == null ? '' : row[pos['BP KẾ TIẾP']]).trim().toUpperCase(); if (b) { x.k = b; co = true; } }
    DH_BP.forEach(function(bp) {
      var j = pos['XN NHẬN ' + bp[1].toUpperCase()];
      if (j >= 0) { var s = String(row[j] == null ? '' : row[j]).replace(/\s+/g, ' ').trim(); if (s) { x.x[bp[0]] = s; co = true; } }
    });
    if (pos['XN HẸN'] >= 0) { var hx = String(row[pos['XN HẸN']] == null ? '' : row[pos['XN HẸN']]).trim(); if (hx) { x.h = dhXnHenDoc_(hx); co = true; } }
    if (co) out[r + 1] = x;
  }
  return out;
}
/* Tài khoản -> bộ phận: dựa vào MaXuong / tên xưởng trong Sheet PhongBan (mã thật: PHOICB, PHOITHO, NGONTARO, NGONTIP, SON, INUV, HT, DG…) */
function dhBoPhanCua_(me) {
  var s = (String(me && me.xuong || '') + ' ' + String(me && me.tenXuong || '')).toUpperCase();
  var tu = function(m) { return new RegExp('(^|[^A-Z])' + m + '([^A-Z]|$)').test(s); };   // tách theo ký tự không phải chữ (mã xưởng hay dính nhau: NGONTIP, INUV)
  if (/PHÔI|PHOI/.test(s)) return 'PHOI';
  if (/TARO/.test(s)) return 'TARO';
  if (/NGONTIP|LÀM ĐẦU|LAM DAU/.test(s) || tu('TIP')) return 'TIP';
  if (/INUV/.test(s) || tu('UV')) return 'UV';
  if (/ĐÓNG GÓI|DONG GOI/.test(s) || tu('DG')) return 'DG';
  if (/HOÀN THIỆN|HOAN THIEN/.test(s) || tu('HT')) return 'HT';
  if (/SƠN|SON\b/.test(s)) return 'SON';
  return '';
}
/* Ai được vào tab Đơn hàng: ban điều hành (ADMIN/OWNER) xem tất cả; TP/PP xem tất cả nhưng chỉ ghi bộ phận mình.
   OWNER được ghi thay mọi bộ phận (có ghi nhật ký). */
function dhQuyenDon_(token) {
  var me = docPhien_(token);
  if (!me) return { loi: sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' }) };
  if (me.vaiTro !== 'ADMIN' && me.vaiTro !== 'TP') return { loi: sach_({ ok: false, msg: 'Tab Đơn hàng mở cho ban điều hành và trưởng / phó phòng.' }) };
  var bp = dhBoPhanCua_(me);
  return { me: me, bp: bp, xemTatCa: true, sua: me.laOwner ? ['*'] : (bp ? [bp] : []), thay: !!me.laOwner, note: dhCoNote_(me) };
}
function dhXoaCacheDon_() {
  try {
    var c = CacheService.getScriptCache(), k = DH_DON_KHOA, n = Number(c.get(k + '_n') || 0), ks = [];
    for (var i = 0; i < n; i++) ks.push(k + '_' + i);
    ks.push(k + '_n'); c.removeAll(ks);
  } catch (e) {}
}
/* Mọi dòng đơn (đã gộp 7 tab). Nhớ tạm DH_CACHE_GIAY giây: nén gzip rồi chia mảnh base64 < 100 KB mỗi khóa. */
var DH_DON_KHOA = 'DH_DON_v15';   // v15 (28/11): giao / kho / daTra mã ưu tiên lấy từ tab ĐƠN ƯU TIÊN   // v14 (15/11 đêm): kho, chú thích 500 ký tự, cot.hong / giao / kho / tra / ct   // v13 (15/11): p2 = Phôi 2 nhánh, phoi 500 ký tự (Note)   // v12 (14/11): dn.h = XN HẸN
function dhDocDonGoc_(lamMoi) {   // 16/11 khuya: bản đọc thẳng Sheet (chưa áp lớp phủ hủy / bớt) – mọi chỗ khác gọi dhDocDon_ (huy-don.gs)
  var c = CacheService.getScriptCache(), k = DH_DON_KHOA;   // v11 (14/11): thêm tabPhu (dòng tab ĐƠN ƯU TIÊN / TRỄ HẠN để web hiện đủ tab như Sheet)   // v10 (14/11): thêm dn (ĐANG Ở BP / KẾ TIẾP / XN NHẬN) + cot (bản đồ cột bộ phận) cho tab Đơn hàng dạng bảng   // v9 (13/11): nén gzip (11 khóa -> 1–2 khóa, đọc/ghi cache nhanh, tránh DEADLINE_EXCEEDED khi mở tab Đơn hàng)   // v8 (13/11): thêm tre (tab TRỄ HẠN) làm bậc 2 khi lên lịch SX   // v7 (13/11): ánh xạ tab ưu tiên sang Kho theo tên hàng   // v6 (07/11): thêm kênh POD-ECOMSTONE   // v5 (07/11): thêm uu (tab ĐƠN ƯU TIÊN)   // v4 (03/11): thêm uuTien / uuDon
  if (!lamMoi) {
    try {
      var n = Number(c.get(k + '_n') || 0);
      if (n > 0) {
        var ks = []; for (var i = 0; i < n; i++) ks.push(k + '_' + i);
        var all = c.getAll(ks), s = '';
        for (var j = 0; j < n; j++) { if (all[k + '_' + j] == null) { s = null; break; } s += all[k + '_' + j]; }
        if (s) {
          try { return JSON.parse(s); }   // bản không nén còn sót của khóa cũ
          catch (eJ) { return JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(s), 'application/x-gzip')).getDataAsString()); }
        }
      }
    } catch (e) {}
  }
  var ss = SpreadsheetApp.openById(DH_SHEET_ID), nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), ds = [], cot = {}, shTab = {};
  DH_TABS.forEach(function(tab) {
    var sh = dhTimTab_(ss, tab); if (!sh) return;
    var meta = {};
    ds = ds.concat(dhDocTab_(sh, tab, nam, DH_TAB_MOI_DONG, meta));   // 13/11: chặn trần 5.000 dòng/tab (tab bị dính dữ liệu thừa ở dòng rất xa làm getRange quá lớn -> DEADLINE_EXCEEDED)
    if (meta.hdr) { cot[tab] = meta; shTab[tab] = sh; }   // 14/11: giữ bản đồ cột (SL / hẹn từng bộ phận) để web hiện bảng như Sheet và ghi đúng ô
  });
  /* 02/11 (chủ dự án): tự đọc tab kênh mới có cột chuẩn ("Loại hàng…" + "Số lượng đặt") – bỏ tab lưu trữ và tab chủ dự án bấm "Bỏ qua" */
  var bo = dhTabBo_(), moi = [];
  ss.getSheets().forEach(function(sh) {
    var ten = String(sh.getName()).trim();   // 13/11: tab " POD-ECOMSTONE" có dấu cách đầu tên -> so theo tên đã cắt
    if (moi.length >= DH_TAB_MOI_MAX || dhTabCo_(DH_TABS, ten) || dhTabCo_(bo, ten) || DH_TAB_LOAI.test(ten) || dhTabCo_(['A ĐÔNG'], ten)) return;   // 05/12: so tên đã chuẩn hóa (hoa / thường, dấu tổ hợp, dấu cách) – tránh đọc 2 lần tab NỘI ĐỊA   // 05/12 (chủ dự án): bỏ kênh A ĐÔNG (thay bằng NỘI ĐỊA)
    try { if (sh.isSheetHidden && sh.isSheetHidden()) return; } catch (e) {}   // tab ẩn (tổng hợp / nháp): không đọc
    if (!dhCoCotChuan_(sh)) return;
    var meta = {}, r = dhDocTab_(sh, ten, nam, DH_TAB_MOI_DONG, meta);
    if (r.length) { ds = ds.concat(r); moi.push(ten); if (meta.hdr) { cot[ten] = meta; shTab[ten] = sh; } }
  });
  /* 14/11: đọc 10 cột phụ cuối dòng (ĐANG Ở BP / BP KẾ TIẾP / XN NHẬN …) – mỗi tab đọc 1 vùng, gắn vào dòng đơn theo số dòng Sheet */
  Object.keys(shTab).forEach(function(tab) {
    try {
      var sh = shTab[tab], nr = Math.max(1, Math.min(sh.getLastRow(), DH_TAB_MOI_DONG));
      var idx = dhCotTheoDoi_(sh, nr, cot[tab] && cot[tab].hdr); if (!idx) return;
      var dn = dhDocTheoDoi_(sh, nr, idx);
      ds.forEach(function(o) { if (o.tab === tab && dn[o.dong]) o.dn = dn[o.dong]; });
    } catch (eD) {}
  });
  /* 07/11 (chủ dự án): tab "ĐƠN ƯU TIÊN" (bản chép các mã ưu tiên, có hạn riêng) = nguồn của mục Ưu tiên; không cộng vào tổng */
  var uu = [], kenhMa = {}, tenMa = {}, phu = {};   // 14/11: phu = dòng của các tab bản chép (ĐƠN ƯU TIÊN / TRỄ HẠN) để web hiện đủ tab như Sheet, không cộng vào tổng
  ds.forEach(function(o) { if (o.maDon && !kenhMa[o.maDon]) kenhMa[o.maDon] = [o.tab, o.kenh]; });
  /* 13/11: mã trong tab ưu tiên (#NEW-17/10, #KHO-31/10, #21/10) không trùng mã Kho -> ánh xạ thêm theo TÊN HÀNG để biết đơn thuộc kênh nào và có trong Kho không */
  ds.forEach(function(o) { var t = dhTenKhoa_(o.ten); if (!t) return; var cu = tenMa[t]; if (!cu || (cu[0] !== 'KHO' && o.tab === 'KHO')) tenMa[t] = [o.tab, o.kenh]; });   // tên hàng có ở nhiều kênh: lấy Kho (tab ưu tiên là mã ở sẵn trong Kho)
  ss.getSheets().forEach(function(sh) {
    if (uu.length || plChuan_(sh.getName()) !== 'DON UU TIEN') return;
    var metaU = {}, raw = dhDocTab_(sh, sh.getName(), nam, DH_TAB_MOI_DONG, metaU);
    if (metaU.hdr) { cot[sh.getName()] = metaU; shTab[sh.getName()] = sh; }
    phu[sh.getName()] = raw.map(function(o) { o.phu = 1; return o; });
    uu = raw.map(function(o) {
      var c = {}; for (var kk in o) if (Object.prototype.hasOwnProperty.call(o, kk)) c[kk] = o[kk];
      var km = kenhMa[o.maDon] || tenMa[dhTenKhoa_(o.ten)];
      c.tab = km ? km[0] : 'UU_TIEN'; c.kenh = km ? km[1] : 'Ưu tiên'; c.tuTabUu = 1;
      c.trongKho = km && km[0] === 'KHO' ? 1 : 0;
      if (!c.uuTien) c.uuTien = 'Ưu tiên'; return c; });
  });
  /* 28/11 (chủ dự án): Đóng gói ghi Có thể giao / Tồn kho + ĐG / Đã trả khách của hàng ưu tiên Ở TAB ĐƠN ƯU TIÊN (tab KHO lệch 69/152 mã)
     -> dòng kênh có cùng MÃ ĐƠN + TÊN (chỉ khi khóa này duy nhất ở cả 2 tab) lấy 3 cột đó từ tab ưu tiên – THAY số tab kênh, không cộng thêm. */
  try { var tUu = Object.keys(phu).filter(function(n) { return plChuan_(n) === 'DON UU TIEN'; })[0]; if (tUu) dhUuDongGoi_(ds, phu[tUu]); } catch (eUG) {}
  /* 13/11 (chủ dự án): tab "TRỄ HẠN" – tên hàng đang trễ, dùng làm BẬC 2 khi lên lịch SX; chỉ lấy danh sách tên, không cộng vào tổng (đây là bản chép của các tab kênh).
     13/11: tab này có thể rất dài -> giới hạn số dòng và bọc lỗi riêng, để lỗi đọc tab trễ không làm hỏng cả tab Đơn hàng (DEADLINE_EXCEEDED). */
  var tre = [];
  try {
    var shTre = null;
    ss.getSheets().some(function(sh) { if (plChuan_(sh.getName()) === 'TRE HAN') { shTre = sh; return true; } return false; });
    if (shTre) {
      var metaT = {}, rawTre = dhDocTab_(shTre, shTre.getName(), nam, DH_TAB_MOI_DONG, metaT);
      if (metaT.hdr) { cot[shTre.getName()] = metaT; shTab[shTre.getName()] = shTre; }
      phu[shTre.getName()] = rawTre.map(function(o) { o.phu = 1; return o; });
      var treCo = {};   // mã trong tab trễ đã cũ (vd #25/09) -> đối chiếu theo TÊN HÀNG như tab ưu tiên
      rawTre.forEach(function(o) {
        var t = dhTenKhoa_(o.ten);
        if (!t || !(o.thieu > 0) || treCo[t]) return;
        treCo[t] = 1; tre.push({ ten: o.ten, thieu: o.thieu });
      });
    }
  } catch (eTre) { tre = []; }
  var kq = { luc: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'), don: ds, uu: uu, tre: tre, tabMoi: moi, tabBo: bo, cot: cot, tabPhu: phu };   // 14/11: cot = bản đồ cột SL/hẹn từng bộ phận theo tab; tabPhu = tab bản chép để web hiện đủ tab
  try {
    var z = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(kq))).getBytes()), p = {}, m = 0;
    for (var x = 0; x < z.length; x += 90000) p[k + '_' + (m++)] = z.slice(x, x + 90000);   // base64 là chữ ASCII: 90.000 ký tự = 90 KB < 100 KB mỗi khóa
    p[k + '_n'] = String(m);
    c.putAll(p, DH_CACHE_GIAY);
  } catch (e2) {}
  return kq;
}

/* Tab "Đơn hàng → xưởng": dòng đơn còn thiếu + phân loại + từ điển nhãn */
function dhBTPDoc_() {   // cấu hình bán thành phẩm riêng từng mã sản phẩm: { '<tên chuẩn>': ['PHOI', …] }
  var m = {};
  try {
    docAnToan_(DH_BTP_SHEET).forEach(function(r) {
      var k = String(r.TenChuan || ''); if (!k) return;
      if (k.indexOf('K:') === 0) k = k.slice(2);   // khóa lưu trong Sheet có tiền tố K: (giữ nguyên chữ), tra cứu theo tên chuẩn
      if (!k) return;
      m[k] = String(r.BTP || '').toUpperCase().split(',').map(function(x) { return x.replace(/\s+/g, ''); })
        .filter(function(c) { return DH_BP_TEN[c]; });
    });
  } catch (e) {}
  return m;
}
function dhBTP_(ten, pl, sua) {   // -> { ds: [mã BP theo thứ tự xưởng], sua: 1 nếu chủ dự án đã cấu hình riêng }
  var k = plChuan_(ten);
  if (sua && Object.prototype.hasOwnProperty.call(sua, k)) {
    return { ds: sua[k].slice().sort(function(a, b) { return dhBThuTu_(a) - dhBThuTu_(b); }), sua: 1 };
  }
  return { ds: (DH_BTP_CD[(pl && pl.loai) || ''] || []).slice(), sua: 0 };
}
function dhBThuTu_(k) { for (var i = 0; i < DH_BP.length; i++) if (DH_BP[i][0] === k) return i; return 99; }
function layDonHangXuong(token, lamMoi) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;   // 14/11: mở cho ban điều hành + TP/PP (xem tất cả, chỉ ghi bộ phận mình)
  try { dhCaiEmail_(); } catch (eT) {}   // 07/11: tự cài lịch email 8h (chủ sở hữu bật / tắt ở ⚙ Công suất)
  var d;
  try { d = dhDocDon_(!!lamMoi); }
  catch (e) { return sach_({ ok: false, msg: 'Không đọc được Sheet "Trạng thái đơn hàng": ' + (e && e.message || e) + '. Kiểm tra tài khoản chạy web còn được chia sẻ Sheet đó.' }); }
  plNapThem_();   // 02/11: cấu hình sản phẩm chủ dự án thêm / sửa trên web
  var sua = {};
  docAnToan_(PL_SHEET).forEach(function(r) { if (r.TenChuan) sua[String(r.TenChuan)] = r; });   // khóa dạng 'K:<tên chuẩn>' (không bị Sheet đổi thành số)
  var btpSua = dhBTPDoc_();
  var themBTP = function(x) { dhP2Loai_(x); var b = dhBTP_(x.ten, x.pl, btpSua); x.btp = b.ds; if (b.sua) x.btpSua = 1; return x; };
  var don = d.don.map(function(o) {
    var x = {}; for (var k in o) x[k] = o[k];
    x.tenChuan = plChuan_(o.ten);
    x.pl = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + x.tenChuan]);
    return themBTP(x);
  });
  var uu = (d.uu || []).map(function(o) { var x = {}; for (var k in o) x[k] = o[k]; x.tenChuan = plChuan_(o.ten); x.pl = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + x.tenChuan]); return themBTP(x); });
  var csHC = dhCongSuat_(); try { csHC.do = dhCsDo_(csHC); } catch (eDo) {}   // 14/11: công suất Đóng gói thực đo
  try { dhGanHanChuan_(don, csHC); dhGanHanChuan_(uu, csHC); } catch (eHC) {}   // 14/11: hạn chuẩn từng bộ phận
  var tre = (d.tre || []).map(function(o) { return { ten: o.ten, tenChuan: plChuan_(o.ten), thieu: o.thieu }; });
  var tabPhu = {};   // 14/11: dòng của tab bản chép (ĐƠN ƯU TIÊN / TRỄ HẠN) – chỉ để hiện đủ tab như Sheet, không cộng vào tổng
  Object.keys(d.tabPhu || {}).forEach(function(t) {
    tabPhu[t] = (d.tabPhu[t] || []).map(function(o) { var x = {}; for (var k in o) x[k] = o[k]; x.tenChuan = plChuan_(o.ten); x.pl = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + x.tenChuan]); return themBTP(x); });
  });
  try { dhGanHanRieng_(don); } catch (eHR) {}   // 21/11: hạn riêng từng mã
  try { var uw = dhUuWebDoc_(); don.forEach(function(x) { var w = uw[String(x.maDon || '') + '|' + x.tab]; if (w) { x.uuWeb = w; x.uuTien = 'Ưu tiên (' + w.ai + ')' + (x.uuTien ? ' · ' + x.uuTien : ''); } }); } catch (eU) {}   // 15/11: cờ ưu tiên gắn trên web
  try { dhCaiTab10_(); } catch (eT10) {}   // 15/11 tối: lịch tạo / đồng bộ tab ĐẾN HẠN 10 NGÀY
  return sach_({ ok: true, luc: d.luc, don: don, uu: uu, tre: tre, tab10: dhTab10TT_(), nhan: chNhan_(), tabMoi: d.tabMoi || [], tabBo: d.tabBo || [], tabPhu: tabPhu,
    cot: d.cot || {},   // 14/11: bản đồ cột SL/hẹn từng bộ phận theo tab (bảng đơn kiểu Sheet)
    q: { bp: q.bp || '', xemTatCa: !!q.xemTatCa, sua: q.sua || [], thay: !!q.thay, note: !!q.note, uuGan: dhCoUu_(q.me), ten: (q.me && q.me.ten) || '', vaiTro: (q.me && q.me.vaiTro) || '' },   // 14/11: quyền nhập của tài khoản
    bpDs: DH_BP.map(function(b) { return [b[0], b[1]]; }),   // 14/11: danh sách bộ phận để chọn bộ phận kế tiếp
    kenhDs: DH_TABS.map(function(t) { return [t, DH_NHAN_TAB[t] || t]; }).concat((d.tabMoi || []).filter(function(t) { return !dhTabCo_(DH_TABS, t) && !dhTabCo_(['A ĐÔNG'], t); }).map(function(t) { return [t, t]; })),   // 05/12: bản nhớ tạm cũ có thể còn NỘI ĐỊA là tab mới -> bỏ trùng   // 07/11: đủ mọi kênh (kể cả kênh chưa có đơn) cho bộ lọc + báo cáo
    cs: csHC, email: dhEmailTT_(),
    huy: (function() { try { return dhhWeb_(q.me, d); } catch (eH) { return { ds: [], quyen: 0, loi: String(eH && eH.message || eH).slice(0, 200) }; } })() });   // 16/11 khuya: mục Đơn đã hủy + chuông thông báo
}

/* ===== 14/11 (chủ dự án chốt): nhập số lượng giao / hẹn / xác nhận nhận hàng NGAY TRÊN DÒNG ĐƠN của Sheet =====
   p = { tab, dong, ten, slDat (để kiểm tra dòng), cu:{sl,hen} (giá trị web đang thấy, để phát hiện người khác vừa sửa),
         sl: SL lũy kế mới của bộ phận mình, hen: 'yyyy-mm-dd' | '' , keTiep: mã bộ phận kế tiếp | '',
         xacNhan: true (bộ phận nhận bấm đã nhận), slNhan: SL thực nhận, boQua: true (ghi đè khi đã báo lệch) }
   Quyền: TP/PP chỉ ghi bộ phận của mình; OWNER ghi thay được mọi bộ phận (có ghi Nhật ký). */
function dhMetaTab_(sh, tab) {
  var nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy'));
  try { var meta = {}; dhDocTab_(sh, tab, nam, 10, meta); return meta.hdr ? meta : null; } catch (e) { return null; }
}
function dhThemCotTD_(sh, meta) {   // tạo các cột phụ còn thiếu ở cuối dòng (giữ tiêu đề ở đúng dòng tiêu đề)
  var last = Math.max(1, sh.getLastColumn());
  var hr = Math.max(1, meta && meta.hdr || 1);   // 14/11 (Claude): đọc tiêu đề ở ĐÚNG dòng tiêu đề – trước đây đọc dòng 1 nên tab có tiêu đề ở dòng 2+ cứ mỗi lần lưu lại thêm 9 cột
  var h = sh.getRange(hr, 1, 1, last).getValues()[0].map(function(x) { return String(x == null ? '' : x).trim().toUpperCase(); });
  var thieu = DH_TD_COT.filter(function(n) { return h.indexOf(n) < 0; });
  if (!thieu.length) return 0;
  var c = last + 1;
  sh.getRange(hr, c, 1, thieu.length).setValues([thieu]).setFontWeight('bold');
  thieu.forEach(function(n, i) { try { sh.setColumnWidth(c + i, /^XN NHẬN/.test(n) ? 230 : 120); } catch (e) {} });
  return thieu.length;
}
function dhDocGN_(sh, dong, meta, cotTD) {   // đọc 1 dòng: SL + hẹn từng bộ phận, ĐANG Ở BP, KẾ TIẾP, XN
  var can = [1, meta.ten + 1, meta.sl + 1];
  Object.keys(meta.qty || {}).forEach(function(k) { can.push(meta.qty[k] + 1); });
  Object.keys(meta.hen || {}).forEach(function(k) { can.push(meta.hen[k] + 1); });
  if (cotTD) Object.keys(cotTD).forEach(function(k) { can.push(cotTD[k]); });
  var maxC = Math.min(Math.max.apply(null, can), Math.max(1, sh.getLastColumn()));
  var r = sh.getRange(dong, 1, 1, maxC).getValues()[0], cell = function(c1) { return r[c1 - 1]; };
  var nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), qua = {}, hen = {};
  Object.keys(meta.qty || {}).forEach(function(k) {
    var s = String(cell(meta.qty[k] + 1) == null ? '' : cell(meta.qty[k] + 1)).trim();
    if (s !== '' && (typeof cell(meta.qty[k] + 1) === 'number' || /^\s*\d+(\.\d+)?\s*$/.test(s))) qua[k] = dhSo_(s);
  });
  Object.keys(meta.hen || {}).forEach(function(k) { var x = dhNgay_(cell(meta.hen[k] + 1), nam); if (x) hen[k] = x; });
  var G2 = { sl: dhSo_(cell(meta.sl + 1)), qua: qua, hen: hen };
  dhP2Gan_(G2, meta.qty && meta.qty.PHOI != null ? cell(meta.qty.PHOI + 1) : null, meta.hen && meta.hen.PHOI != null ? cell(meta.hen.PHOI + 1) : null, nam);   // 15/11
  return { ma: String(cell(1) == null ? '' : cell(1)).trim(), ten: String(cell(meta.ten + 1) == null ? '' : cell(meta.ten + 1)).replace(/\s+/g, ' ').trim(), sl: dhSo_(cell(meta.sl + 1)),
    qua: qua, hen: hen, p2: G2.p2,
    o: cotTD && cotTD['ĐANG Ở BP'] ? String(cell(cotTD['ĐANG Ở BP']) == null ? '' : cell(cotTD['ĐANG Ở BP'])).trim().toUpperCase() : '',
    k: cotTD && cotTD['BP KẾ TIẾP'] ? String(cell(cotTD['BP KẾ TIẾP']) == null ? '' : cell(cotTD['BP KẾ TIẾP'])).trim().toUpperCase() : '',
    h: cotTD && cotTD['XN HẸN'] ? dhXnHenDoc_(cell(cotTD['XN HẸN'])) : {},
    x: cotTD ? (function() { var o = {}; DH_BP.forEach(function(b) { var c1 = cotTD['XN NHẬN ' + b[1].toUpperCase()]; if (c1) { var s = String(cell(c1) == null ? '' : cell(c1)).replace(/\s+/g, ' ').trim(); if (s) o[b[0]] = s; } }); return o; })() : {} };
}
function luuDonGiaoNhan(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  p = p || {};
  var tab = String(p.tab || ''), dong = Number(p.dong) || 0;
  if (!tab || dong < 2) return sach_({ ok: false, msg: 'Thiếu vị trí dòng đơn – mở lại tab Đơn hàng rồi thử lại.' });
  var actor = String(p.bp || q.bp || '').toUpperCase(), toanQuyen = (q.sua || []).indexOf('*') >= 0;
  if (!toanQuyen) {
    if (!q.bp) return sach_({ ok: false, msg: 'Tài khoản chưa gắn xưởng (MaXuong) nên không nhập được.' });
    if (actor !== q.bp) return sach_({ ok: false, msg: 'Chỉ nhập được cho bộ phận của mình (' + DH_BP_TEN[q.bp] + ').' });
  }
  if (!DH_BP_TEN[actor]) return sach_({ ok: false, msg: 'Bộ phận không hợp lệ.' });
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (eL) { return sach_({ ok: false, msg: 'Sheet đang được người khác ghi – chờ vài giây rồi bấm lại.' }); }
  try {
    var ss = SpreadsheetApp.openById(DH_SHEET_ID), sh = dhTabGhi_(ss, tab);
    if (!sh) return sach_({ ok: false, msg: 'Không thấy tab "' + tab + '" trong Sheet đơn hàng.' });
    if (dong > sh.getLastRow()) return sach_({ ok: false, msg: 'Dòng ' + dong + ' không còn trong Sheet (dòng bị xóa?).' });
    var meta = dhMetaTab_(sh, tab);
    if (!meta || meta.ten < 0 || meta.sl < 0) return sach_({ ok: false, msg: 'Không nhận ra cột tên hàng / SL đặt của tab "' + tab + '".' });
    var tam = dhDocGN_(sh, dong, meta, null);   // đọc trước khi tạo cột phụ (kiểm tra dòng còn đúng)
    if (p.ten != null && plChuan_(tam.ten) !== plChuan_(String(p.ten))) return sach_({ ok: false, msg: 'Dòng ' + dong + ' đã đổi trong Sheet – mở lại tab Đơn hàng rồi nhập lại.' });
    if (tam.sl <= 0) return sach_({ ok: false, msg: 'Dòng ' + dong + ' không còn SL đặt – kiểm tra lại Sheet.' });
    if (p.cu && p.cu.slDat != null && Number(p.cu.slDat) !== tam.sl && !p.boQua)
      return sach_({ ok: false, xungDot: true, hienTai: { slDat: tam.sl }, msg: 'SL đặt trong Sheet vừa đổi (' + dhSoVN_(tam.sl) + '). Mở lại tab rồi nhập lại.' });
    dhThemCotTD_(sh, meta);   // bảo đảm đủ 10 cột phụ
    var cotTD = dhCotTheoDoi_(sh, sh.getLastRow(), meta.hdr), H = dhDocGN_(sh, dong, meta, cotTD);
    var cSL = meta.qty[actor] != null ? meta.qty[actor] + 1 : 0, cHen = meta.hen[actor] != null ? meta.hen[actor] + 1 : 0;
    if (!cotTD || !cotTD['ĐANG Ở BP'] || !cotTD['BP KẾ TIẾP'] || !cotTD['XN NHẬN ' + DH_BP_TEN[actor].toUpperCase()])
      return sach_({ ok: false, msg: 'Chưa tạo được 10 cột theo dõi ở cuối Sheet (cần quyền sửa Sheet đơn hàng).' });
    var cO = cotTD['ĐANG Ở BP'], cK = cotTD['BP KẾ TIẾP'], cXN = cotTD['XN NHẬN ' + DH_BP_TEN[actor].toUpperCase()];
    var ghi = [], doi = [], datSL = null;
    /* 1) SL lũy kế của bộ phận mình */
    if (p.sl != null && String(p.sl).trim() !== '' && isFinite(Number(p.sl))) {
      if (!cSL) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột số lượng của bộ phận ' + DH_BP_TEN[actor] + '.' });
      var cuSL = H.qua[actor] == null ? 0 : H.qua[actor], moiSL = Math.min(tam.sl, Math.max(0, Math.round(Number(p.sl))));
      if (p.cu && p.cu.sl != null && Number(p.cu.sl) !== cuSL && !p.boQua)
        return sach_({ ok: false, xungDot: true, hienTai: { sl: cuSL, hen: H.hen[actor] || '' }, msg: 'Người khác vừa cập nhật số lượng ' + DH_BP_TEN[actor] + ' (' + dhSoVN_(cuSL) + '). Xem lại rồi ghi đè nếu đúng.' });
      if (moiSL !== cuSL) { ghi.push([cSL, moiSL]); doi.push(DH_BP_TEN[actor] + ': ' + dhSoVN_(cuSL) + ' → ' + dhSoVN_(moiSL)); }
      datSL = moiSL;
    }
    /* 2) Hẹn trả của bộ phận mình */
    if (p.hen !== undefined && p.hen !== null) {
      if (!cHen) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột ngày hẹn của bộ phận ' + DH_BP_TEN[actor] + '.' });
      var henMoi = String(p.hen).trim(), cuHen = H.hen[actor] || '';
      if (henMoi && !/^\d{4}-\d\d-\d\d$/.test(henMoi)) return sach_({ ok: false, msg: 'Ngày hẹn không hợp lệ.' });
      if (p.cu && p.cu.hen !== undefined && p.cu.hen !== null && String(p.cu.hen) !== cuHen && !p.boQua)
        return sach_({ ok: false, xungDot: true, hienTai: { sl: H.qua[actor] == null ? 0 : H.qua[actor], hen: cuHen }, msg: 'Người khác vừa đổi hẹn ' + DH_BP_TEN[actor] + (cuHen ? ' (' + dhDMY_(cuHen) + ')' : ' (xóa hẹn)') + '. Xem lại rồi ghi đè nếu đúng.' });
      if (henMoi !== cuHen) {
        if (henMoi) { var x = henMoi.split('-'); ghi.push([cHen, "'" + x[2] + '/' + x[1] + '/' + x[0]]); }   // 05/12 rà soát: ghi chữ dd/mm/yyyy (ghi kiểu Ngày thì dhNgay_ đảo ngày ≤ 12 thành tháng)
        else ghi.push([cHen, '']);
        doi.push('Hẹn ' + DH_BP_TEN[actor] + ': ' + (cuHen ? dhDMY_(cuHen) : '–') + ' → ' + (henMoi ? dhDMY_(henMoi) : '–'));
      }
    }
    /* 2b) 15/11 (chủ dự án): Phôi của gậy 2 khúc tách 2 nhánh – chuôi (giao Sơn) và ngọn (giao Ngọn Taro), ghi chung 1 ô, 2 dòng:
       ô SL "Chuôi: 10\nNgọn: 8", ô hẹn "Chuôi: 20/11/2026\nNgọn: 22/11/2026". Số cũ (1 số chung) = cả chuôi và ngọn. */
    if (p.phoi2 && actor === 'PHOI') {
      var cP = meta.qty.PHOI != null ? meta.qty.PHOI + 1 : 0, cHP = meta.hen.PHOI != null ? meta.hen.PHOI + 1 : 0;
      if (!cP) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột số lượng của Phôi.' });
      var P = H.p2 || { c: H.qua.PHOI, n: H.qua.PHOI, hc: H.hen.PHOI || '', hn: H.hen.PHOI || '' }, cuP = p.cu && p.cu.phoi2;
      if (cuP && !p.boQua && (Number(cuP.c || 0) !== Number(P.c || 0) || Number(cuP.n || 0) !== Number(P.n || 0) || String(cuP.hc || '') !== String(P.hc || '') || String(cuP.hn || '') !== String(P.hn || '')))
        return sach_({ ok: false, xungDot: true, msg: 'Người khác vừa cập nhật Phôi của mã này (chuôi ' + dhSoVN_(P.c || 0) + ', ngọn ' + dhSoVN_(P.n || 0) + '). Xem lại rồi ghi đè nếu đúng.' });
      var M = { c: P.c, n: P.n, hc: P.hc || '', hn: P.hn || '' };
      ['c', 'n'].forEach(function(x) { var v = p.phoi2[x] || {};
        if (v.sl != null && String(v.sl).trim() !== '' && isFinite(Number(v.sl))) M[x] = Math.min(tam.sl, Math.max(0, Math.round(Number(v.sl))));
        if (v.hen !== undefined && v.hen !== null) { var hh = String(v.hen).trim(); if (hh && !/^\d{4}-\d\d-\d\d$/.test(hh)) M.loi = 1; M['h' + x] = hh; } });
      if (M.loi) return sach_({ ok: false, msg: 'Ngày hẹn không hợp lệ.' });
      var so = function(v) { return v == null ? '' : dhSoVN_(v); };
      if (M.c !== P.c || M.n !== P.n) { ghi.push([cP, 'Chuôi: ' + so(M.c) + '\nNgọn: ' + so(M.n)]); doi.push('Phôi chuôi ' + so(P.c) + ' → ' + so(M.c) + ', ngọn ' + so(P.n) + ' → ' + so(M.n)); datSL = Math.min(M.c || 0, M.n || 0); }
      if (M.hc !== (P.hc || '') || M.hn !== (P.hn || '')) {
        if (!cHP) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột ngày hẹn của Phôi.' });
        ghi.push([cHP, 'Chuôi: ' + (M.hc ? dhDMY_(M.hc) : '–') + '\nNgọn: ' + (M.hn ? dhDMY_(M.hn) : '–')]);
        doi.push('Hẹn Phôi chuôi ' + (M.hc ? dhDMY_(M.hc) : '–') + ', ngọn ' + (M.hn ? dhDMY_(M.hn) : '–'));
      }
    }
    /* 3) Bộ phận đang làm chọn bộ phận kế tiếp */
    if (p.keTiep !== undefined) {
      var kt = String(p.keTiep || '').toUpperCase(), kt2 = dhK2_(kt);   // 16/11: Phôi gậy 2 khúc – "Chuôi: SON⏎Ngọn: TARO"
      if (kt2) { if (kt2.c && !DH_BP_TEN[kt2.c] || kt2.n && !DH_BP_TEN[kt2.n]) return sach_({ ok: false, msg: 'Bộ phận kế tiếp không hợp lệ.' });
        kt = (kt2.c || kt2.n) ? 'Chuôi: ' + kt2.c + '\nNgọn: ' + kt2.n : ''; }
      else if (kt && !DH_BP_TEN[kt]) return sach_({ ok: false, msg: 'Bộ phận kế tiếp không hợp lệ.' });
      if (!toanQuyen && H.o && H.o !== actor) return sach_({ ok: false, msg: 'Đơn đang ở bộ phận ' + (DH_BP_TEN[H.o] || H.o) + ' – chỉ TP bộ phận đó được chọn bộ phận kế tiếp.' });
      if (dhKKhoa_(kt) !== dhKKhoa_(H.k)) { ghi.push([cK, kt]); doi.push('Kế tiếp: ' + (dhKTen_(H.k) || '–') + ' → ' + (dhKTen_(kt) || '–')); }
    }
    /* 4) Bộ phận sau xác nhận đã nhận hàng từ bộ phận trước */
    if (p.xacNhan) {
      if (!H.o) return sach_({ ok: false, msg: 'Dòng này chưa có "ĐANG Ở BP" – TP bộ phận đang làm chọn bộ phận trước khi bàn giao.' });
      if (!toanQuyen && H.k && dhKs_(H.k).indexOf(actor) < 0) return sach_({ ok: false, msg: 'Đơn đang chờ bộ phận ' + dhKTen_(H.k) + ' nhận – chỉ bộ phận kế tiếp xác nhận nhận hàng.' });   // 14/11 (Claude)
      if (H.o === actor) return sach_({ ok: false, msg: 'Đơn đang ở chính bộ phận ' + DH_BP_TEN[actor] + ' – chưa có bộ phận trước để xác nhận.' });
      var nhan = p.slNhan != null && String(p.slNhan).trim() !== '' ? Math.max(0, Math.round(Number(p.slNhan))) : (H.qua[H.o] != null ? H.qua[H.o] : tam.sl);
      nhan = Math.min(tam.sl, nhan);
      var luc = Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm');
      ghi.push([cXN, 'nhận từ ' + DH_BP_TEN[H.o] + ' · ' + dhSoVN_(nhan) + ' · ' + (q.me.ten || q.me.tk) + ' · ' + luc]);
      ghi.push([cO, actor]); if (H.k) ghi.push([cK, '']);
      doi.push('XN nhận từ ' + DH_BP_TEN[H.o] + ': ' + dhSoVN_(nhan));
    }
    /* 4b) 14/11 (Claude, chủ dự án chốt): bộ phận SAU đồng ý / không kịp với ngày hẹn của bộ phận TRƯỚC.
       Xác nhận gắn với đúng ngày hẹn lúc bấm – bộ phận trước đổi hẹn thì xác nhận cũ tự hết hiệu lực (web hiện "chờ xác nhận"). */
    if (p.xnHen && p.xnHen.bp) {
      var T = String(p.xnHen.bp).toUpperCase(), P2 = DH_P2.filter(function(b) { return b[0] === T; })[0], henT = P2 ? ((H.p2 ? H.p2['h' + P2[2]] : H.hen.PHOI) || '') : (H.hen[T] || '');
      if (!DH_BP_TEN[T] && !P2) return sach_({ ok: false, msg: 'Bộ phận hẹn không hợp lệ.' });
      var tenT = P2 ? P2[1] : DH_BP_TEN[T];
      if (!henT) return sach_({ ok: false, msg: 'Bộ phận ' + tenT + ' chưa hẹn ngày trả cho mã này.' });
      var sau = P2 ? P2[3] : dhBPSau_(H.ten, T, H);
      if (!toanQuyen && actor !== sau) return sach_({ ok: false, msg: 'Chỉ bộ phận nhận hàng sau ' + tenT + (sau ? ' (' + DH_BP_TEN[sau] + ')' : '') + ' xác nhận ngày hẹn này.' });
      if (!cotTD['XN HẸN']) return sach_({ ok: false, msg: 'Chưa tạo được cột XN HẸN ở cuối Sheet.' });
      var lyDo = String(p.xnHen.lyDo || '').replace(/[\r\n|]+/g, ' ').trim().slice(0, 120);
      if (!p.xnHen.dongY && !lyDo) return sach_({ ok: false, msg: 'Ghi lý do không kịp (vd. cần hàng sớm hơn ngày nào).' });
      var xh = {}; Object.keys(H.h || {}).forEach(function(k2) { xh[k2] = H.h[k2]; });
      xh[T] = { ok: p.xnHen.dongY ? 1 : 0, ngay: henT, ai: (q.me.ten || q.me.tk), luc: Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm'), lyDo: lyDo, boi: actor };
      ghi.push([cotTD['XN HẸN'], dhXnHenGhi_(xh)]);
      doi.push('Hẹn ' + tenT + ' ' + dhDMY_(henT) + ': ' + (p.xnHen.dongY ? 'đồng ý' : 'không kịp – ' + lyDo));
    }
    /* 5) Lần đầu nhập: đơn chưa có "ĐANG Ở BP" -> gán bộ phận đang nhập */
    if (!H.o && (datSL != null || doi.length) && !p.xacNhan && !p.xnHen) { ghi.push([cO, actor]); doi.push('Đang ở BP: → ' + DH_BP_TEN[actor]); }
    if (!ghi.length) return sach_({ ok: true, msg: 'Không có thay đổi.', khongDoi: true, dong: dong, o: H.o, k: H.k, sl: H.qua[actor] == null ? 0 : H.qua[actor], hen: H.hen[actor] || '', qua: H.qua, henDs: H.hen, x: H.x, xh: H.h });
    /* 14/11 (Claude): KHÔNG ghi đè ô có công thức trong Sheet đơn (chủ dự án chưa chắc cột PHÔI CỦA… / SƠN CỦA… là số gõ tay hay công thức) */
    var cMaxG = Math.max.apply(null, ghi.map(function(g) { return g[0]; })), fx = sh.getRange(dong, 1, 1, cMaxG).getFormulas()[0];
    var oCT = ghi.filter(function(g) { return fx[g[0] - 1]; });
    if (oCT.length) return sach_({ ok: false, msg: 'Ô ' + oCT.map(function(g) { return dhTenCot_(g[0]) + dong; }).join(', ') + ' trong Sheet đang là CÔNG THỨC – web không ghi đè. Nhờ chủ dự án đổi ô đó thành số gõ tay (hoặc báo Claude) rồi lưu lại.' });
    /* ghi từng ô; ô ngày đặt định dạng dd/MM/yyyy */
    ghi.forEach(function(g) {
      var r = sh.getRange(dong, g[0]);
      if (g[1] instanceof Date) { r.setValue(g[1]); r.setNumberFormat('dd/MM/yyyy'); }
      else { r.setValue(g[1]); if (typeof g[1] === 'number') r.setNumberFormat('0.####'); }
    });
    SpreadsheetApp.flush();
    try { ghiLog_(q.me, 'Giao/nhận đơn', (H.ma || '') + ' · ' + H.ten.slice(0, 80), 'tab ' + tab + ' · dòng ' + dong, doi.join(' | ').slice(0, 400)); } catch (eLog) {}
    dhXoaCacheDon_();
    var S = dhDocGN_(sh, dong, meta, cotTD);
    return sach_({ ok: true, msg: 'Đã lưu: ' + doi.join('; ') + '.', dong: dong, p2: S.p2 || null, o: S.o, k: S.k, sl: S.qua[actor] == null ? 0 : S.qua[actor], hen: S.hen[actor] || '', qua: S.qua, henDs: S.hen, x: S.x, xh: S.h });
  } catch (e) {
    return sach_({ ok: false, msg: 'Không ghi được vào Sheet: ' + (e && e.message || e) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}
/* 14/11 (Claude): ô XN HẸN – mỗi bộ phận một dòng, đọc được bằng mắt trong Sheet:
   "Phôi: ✓ 20/11/2026 · Nguyễn A · 14/11 10:20"  |  "Sơn: ✗ 22/11/2026 · Trần B · 14/11 11:00 · lý do: cần ngày 19/11" */
function dhXnHenDoc_(v) {
  var o = {}, ten = {}; DH_BP.concat(DH_P2).forEach(function(b) { ten[b[1].toUpperCase()] = b[0]; });
  String(v == null ? '' : v).split(/\n+/).forEach(function(d) {
    var m = d.trim().match(/^([^:]+):\s*(✓|✗)\s*(\d\d)\/(\d\d)\/(\d{4})\s*(?:·\s*([^·]*?))?\s*(?:·\s*(\d\d\/\d\d \d\d:\d\d))?\s*(?:·\s*lý do:\s*(.*))?$/);
    if (!m) return; var k = ten[m[1].trim().toUpperCase()]; if (!k) return;
    o[k] = { ok: m[2] === '✓' ? 1 : 0, ngay: m[5] + '-' + m[4] + '-' + m[3], ai: (m[6] || '').trim(), luc: m[7] || '', lyDo: (m[8] || '').trim() };
  });
  return o;
}
/* 16/11 (chủ dự án): ô BP KẾ TIẾP của Phôi gậy 2 khúc ghi 2 dòng "Chuôi: SON⏎Ngọn: TARO" (chuôi giao Sơn, ngọn giao Ngọn Taro) */
function dhK2_(k) { var s = String(k || '').toUpperCase(), c = s.match(/CHU[OÔ]I\s*:\s*([A-Z_]*)/), n = s.match(/NG[OỌ]N\s*:\s*([A-Z_]*)/); return (c || n) ? { c: c ? c[1] : '', n: n ? n[1] : '' } : null; }
function dhKs_(k) { var z = dhK2_(k); return z ? [z.c, z.n].filter(Boolean) : (k ? [String(k).toUpperCase()] : []); }
function dhKKhoa_(k) { var z = dhK2_(k); return z ? 'C:' + z.c + '|N:' + z.n : String(k || '').toUpperCase(); }
function dhKTen_(k) { var z = dhK2_(k); if (!z) return k ? (DH_BP_TEN[String(k).toUpperCase()] || k) : '';
  return [z.c ? 'chuôi → ' + (DH_BP_TEN[z.c] || z.c) : '', z.n ? 'ngọn → ' + (DH_BP_TEN[z.n] || z.n) : ''].filter(Boolean).join(', '); }
function dhXnHenGhi_(o) {
  return DH_BP.concat(DH_P2).filter(function(b) { return o[b[0]]; }).map(function(b) { var x = o[b[0]];
    return b[1] + ': ' + (x.ok ? '✓' : '✗') + ' ' + dhDMY_(x.ngay) + ' · ' + String(x.ai || '').replace(/[·:\n]/g, ' ') + ' · ' + (x.luc || '') + (x.ok ? '' : ' · lý do: ' + (x.lyDo || '')); }).join('\n');
}
/* bộ phận nhận hàng ngay sau T theo cấu hình bán thành phẩm của mã; T ngoài cấu hình -> bộ phận kế tiếp đang ghi trên dòng */
function dhBPSau_(ten, T, H) {   // 14/11: theo luồng mới – xem dhBSau ở web
  var ds = dhBTP_(ten, plPhanLoai_(ten, ''), dhBTPDoc_()).ds, co = function(k) { return ds.indexOf(k) >= 0; };
  if (!co(T)) return (H && H.o === T && dhKs_(H.k)[0]) || '';
  var daTip = H && H.qua && H.qua.TIP != null && H.sl > 0 && H.qua.TIP >= H.sl, mot = !co('TARO') && co('SON') && co('TIP');   // 15/11: gậy 1 khúc HT → Làm đầu → Đóng gói
  var M = { PHOI: co('SON') ? 'SON' : 'TARO', SON: co('UV') ? 'UV' : 'HT', UV: 'HT', TARO: 'HT', TIP: co('HT') && !mot ? 'HT' : 'DG', HT: co('TIP') && !daTip ? 'TIP' : 'DG', DG: '' };
  var k = M[T] || ''; while (k && !co(k)) k = M[k] || ''; return k;
}
function dhTenCot_(c) { var t = ''; while (c > 0) { var m = (c - 1) % 26; t = String.fromCharCode(65 + m) + t; c = Math.floor((c - 1) / 26); } return t; }
function dhSoVN_(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
/* yyyy-mm-dd -> dd/mm */
function dhDMY_(s) { var x = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)$/); return x ? x[3] + '/' + x[2] + '/' + x[1] : String(s || ''); }

/* ===== 14/11 (chủ dự án chốt): cấu hình BÁN THÀNH PHẨM riêng cho TỪNG MÃ SẢN PHẨM =====
   Mỗi dòng Sheet là một mã sản phẩm; các mã khác nhau có cấu hình bán thành phẩm khác nhau nên
   SL / hẹn của bộ phận phải nhập theo mã đó (không nhập theo tổng đơn). Lưu ở sheet BTPTheoSKU.
   Chỉ chủ dự án sửa; chưa cấu hình thì dùng mặc định theo loại hàng (DH_BTP_CD). */
function dhBTPSheet_() {
  var sh = ss_().getSheetByName(DH_BTP_SHEET);
  if (!sh) {
    sh = ss_().insertSheet(DH_BTP_SHEET);
    sh.getRange(1, 1, 1, DH_BTP_COT.length).setValues([DH_BTP_COT]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function luuBTPDon(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  if ((q.sua || []).indexOf('*') < 0) return sach_({ ok: false, msg: 'Chỉ chủ dự án được cấu hình bán thành phẩm cho mã sản phẩm.' });
  p = p || {};
  var ten = String(p.ten || '').trim();
  if (!ten || ten.length > 300) return sach_({ ok: false, msg: 'Thiếu tên / mã sản phẩm.' });
  var nhap = String(p.btp || '').toUpperCase().split(',').map(function(x) { return x.replace(/\s+/g, ''); }).filter(Boolean);
  for (var i = 0; i < nhap.length; i++) if (!DH_BP_TEN[nhap[i]]) return sach_({ ok: false, msg: 'Bộ phận không hợp lệ: ' + nhap[i] });
  var ds = nhap.filter(function(v, j) { return nhap.indexOf(v) === j; }).sort(function(a, b) { return dhBThuTu_(a) - dhBThuTu_(b); });
  try {
    khoa_();   // khóa ghi + đọc lại mới nhất (như luuPhanLoaiSKU)
    var k = 'K:' + plChuan_(ten), sh = dhBTPSheet_();
    var cu = docAnToan_(DH_BTP_SHEET).filter(function(r) { return String(r.TenChuan) === k; });
    cu.map(function(r) { return r._row; }).sort(function(a, b) { return b - a; }).forEach(function(r) { sh.deleteRow(r); });
    xoaCache_(DH_BTP_SHEET); delete __HEAD_CACHE[DH_BTP_SHEET];
    if (ds.length) them_(DH_BTP_SHEET, { TenChuan: k, TenHang: ten.slice(0, 300), BTP: ds.join(','), NguoiSua: q.me.tk, ThoiDiem: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm') });
    try { ghiLog_(q.me, 'Cấu hình BTP mã SP', ten.slice(0, 120), '', ds.join(',') || 'về mặc định'); } catch (eLog) {}
    var b = dhBTP_(ten, plPhanLoai_(ten, ''), dhBTPDoc_());
    return sach_({ ok: true, msg: ds.length ? 'Đã lưu bán thành phẩm cho "' + ten.slice(0, 60) + '": ' + ds.map(function(x) { return DH_BP_TEN[x]; }).join(' → ') + '.' : 'Đã trả cấu hình bán thành phẩm của "' + ten.slice(0, 60) + '" về mặc định theo loại hàng.', btp: b.ds, btpSua: b.sua });
  } catch (e) {
    return sach_({ ok: false, msg: 'Không ghi được cấu hình bán thành phẩm: ' + (e && e.message || e) });
  }
}

/* Chủ sở hữu sửa phân loại 1 tên hàng (áp cho mọi đơn cùng tên). bo = true -> xóa bản sửa, về tự động */
function luuPhanLoaiSKU(token, o) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  o = o || {}; plNapThem_();
  var ten = String(o.ten || '').trim();
  if (!ten || ten.length > 300) return sach_({ ok: false, msg: 'Thiếu tên hàng.' });
  var co = function(bang, v) { return Object.prototype.hasOwnProperty.call(bang, String(v)); };
  if (!o.bo) {
    if (!co(PL_LOAI, o.loai)) return sach_({ ok: false, msg: 'Loại hàng không hợp lệ.' });
    if (o.dong && !plTimDong_(String(o.dong))) return sach_({ ok: false, msg: 'Dòng gậy không hợp lệ.' });
    if (!co(PL_CHUOI, o.chuoi) || !co(PL_NGON, o.ngon) || !co(PL_TIP, o.tip) || !co(PL_REN, o.ren)) return sach_({ ok: false, msg: 'Chọn đủ 4 thông số (chuôi, ngọn, tip, ren).' });
  }
  khoa_(); xoaCache_(PL_SHEET);   // đọc lại sheet sau khi khóa trước khi xóa theo số dòng
  var sh = ss_().getSheetByName(PL_SHEET);
  if (!sh) {
    sh = ss_().insertSheet(PL_SHEET);
    sh.getRange(1, 1, 1, PL_COT.length).setValues([PL_COT]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, sh.getMaxRows() - 1, PL_COT.length).setNumberFormat('@');
  }
  var k = 'K:' + plChuan_(ten), cu = docAnToan_(PL_SHEET).filter(function(r) { return String(r.TenChuan) === k; });
  cu.map(function(r) { return r._row; }).sort(function(a, b) { return b - a; }).forEach(function(r) { sh.deleteRow(r); });
  xoaCache_(PL_SHEET);
  if (!o.bo) {
    them_(PL_SHEET, { TenChuan: k, TenHang: ten, LoaiHang: String(o.loai), Dong: String(o.dong || ''), Chuoi: String(o.chuoi), Ngon: String(o.ngon), Tip: String(o.tip), Ren: String(o.ren),
      GhiChu: String(o.ghiChu || '').slice(0, 200), NguoiSua: q.me.tk, ThoiDiem: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm') });
  }
  ghiLog_(q.me, 'Phân loại SKU', ten.slice(0, 120), '', o.bo ? 'về tự động' : [o.loai, o.dong, o.chuoi, o.ngon, o.tip, o.ren].join(' / '));
  return sach_({ ok: true, msg: o.bo ? 'Đã trả về phân loại tự động.' : 'Đã lưu phân loại cho "' + ten.slice(0, 60) + '".' });
}

/* ===== Tab "Đơn hàng" (01/11, chỉ chủ sở hữu): bản chụp mỗi ngày để xem "Thay đổi hôm nay" =====
   Sheet DonHangChup (trong file KPI, KHÔNG ghi vào Sheet đơn hàng): Ngay | Phan | DuLieu – mỗi ngày 1 bản, chia mảnh 40.000 ký tự, giữ 30 ngày.
   Chụp lúc 9h sáng cùng trigger snapshotKPIHangNgay, và lần đầu mở tab trong ngày nếu chưa có. */
var DH_CHUP = 'DonHangChup', DH_CHUP_COT = ['Ngay', 'Phan', 'DuLieu'], DH_CHUP_GIU = 30;
function dhKhoaDong_(o) { return [o.maDon || '', o.ten || '', o.tab || ''].map(function(x) { return String(x).replace(/[|#]/g, '/'); }).join('|'); }
/* Khóa riêng cho từng dòng: dòng trùng mã đơn + tên + tab (khác màu / ghi chú) được đánh số #2, #3… theo thứ tự trong Sheet */
function dhKhoaDs_(ds) { var dem = {}; return ds.map(function(o) { var k = dhKhoaDong_(o); dem[k] = (dem[k] || 0) + 1; return dem[k] > 1 ? k + '#' + dem[k] : k; }); }
function dhTrangThai_(o, homNay) {
  if (o.thieu <= 0 && o.daTra > 0 && o.daTra >= o.sl) return 'daGiao';
  if (o.thieu <= 0) return 'sanSang';
  if (o.dl && o.dl < homNay) return 'treHan';
  return 'dangSX';
}
function dhDocChup_() {   // -> { 'yyyy-MM-dd': [[k, sl, thieu, giao, dl, st], ...] }
  var sh = ss_().getSheetByName(DH_CHUP), out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues(), p = {};
  v.forEach(function(r) { var d = r[0] instanceof Date ? Utilities.formatDate(r[0], TZ_VN, 'yyyy-MM-dd') : String(r[0]).trim(); if (!/^\d{4}-\d\d-\d\d$/.test(d)) return; (p[d] = p[d] || []).push([Number(r[1]) || 0, String(r[2] || '').replace(/^~/, '')]); });
  Object.keys(p).forEach(function(d) { try { out[d] = JSON.parse(p[d].sort(function(a, b) { return a[0] - b[0]; }).map(function(x) { return x[1]; }).join('')); } catch (e) {} });
  return out;
}
function dhChup_(lamMoi) {
  var hom = homNayVN_(), sh = ss_().getSheetByName(DH_CHUP);
  if (sh && sh.getLastRow() >= 2 && sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().some(function(r) { return String(r[0]) === hom; })) return false;
  var d = dhDocDon_(!!lamMoi), ks = dhKhoaDs_(d.don), rowsC = d.don.map(function(o, i) { var x = [ks[i], o.sl, o.thieu, o.giao || 0, o.dl || '', dhTrangThai_(o, hom), 0];   // 16/11: cột 7 = 0 (dòng thường) đánh dấu bản chụp mới
    if (o.hong && Object.keys(o.hong).length) x.push(o.hong);   // 16/11: cột 8 = hỏng cần làm bù từng bộ phận (để tính hỏng phát sinh theo ngày)
    if (o.slGoc > o.sl) { if (x.length < 8) x.push(null); x.push(o.slGoc - o.sl); }   // 16/11 khuya: cột 9 = SL đã bớt trên web (lớp phủ) – để không tính là sản lượng ra
    return x; });
  var su = [];   // 07/11: dòng hôm trước còn trong tab kênh, nay đã chuyển sang tab HT -> thêm vào bản chụp với cờ 1 (cột 7) để tính sản lượng + sự kiện hoàn thiện
  try { var kq = dhTimChuyenHT_(rowsC, hom); rowsC = rowsC.concat(kq.dong); su = kq.su; } catch (eHT) { try { ghiLog_({ tk: 'HE_THONG', ten: 'Hệ thống' }, 'Đọc tab HT lỗi', String(eHT && eHT.message || eHT).slice(0, 200), '', ''); } catch (e2) {} }
  var str = JSON.stringify(rowsC);
  khoa_();
  sh = ss_().getSheetByName(DH_CHUP);
  if (!sh) { sh = ss_().insertSheet(DH_CHUP); sh.getRange(1, 1, 1, 3).setValues([DH_CHUP_COT]).setFontWeight('bold'); sh.setFrozenRows(1); try { sh.hideSheet(); } catch (e) {} }
  if (sh.getLastRow() >= 2 && sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().some(function(r) { return String(r[0]) === hom; })) return false;   // người khác vừa chụp
  var rows = []; for (var i = 0, n = 0; i < str.length; i += 40000) rows.push([hom, n++, '~' + str.slice(i, i + 40000)]);   // '~' đầu mảnh: ô không bao giờ bị hiểu là công thức
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
  // giữ DH_CHUP_GIU ngày gần nhất
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().map(function(r) { return String(r[0]); });
  var ngay = v.filter(function(x, i) { return v.indexOf(x) === i; }).sort();
  if (ngay.length > DH_CHUP_GIU) {
    var bo = {}; ngay.slice(0, ngay.length - DH_CHUP_GIU).forEach(function(x) { bo[x] = 1; });
    for (var r = v.length - 1; r >= 0; r--) if (bo[v[r]]) sh.deleteRow(r + 2);
  }
  try { dhGhiHoanThien_(su); } catch (e) {}
  var chAll = null; try { chAll = dhDocChup_(); dhGhiSanLuong_(chAll); } catch (e) {}   // 07/11: lưu tổng sản lượng nhập theo ngày (giữ lâu dài)
  try { dhGhiHong_(chAll || dhDocChup_()); } catch (e) {}   // 16/11: hỏng phát sinh theo ngày (giữ lâu dài)
  return true;
}
/* Gọi từ trigger 9h sáng (snapshotKPIHangNgay) – không cho gọi từ web */
function chupDonHangHangNgay_() { try { dhChup_(true); } catch (e) { try { ghiLog_({ tk: 'HE_THONG', ten: 'Hệ thống' }, 'Chụp đơn hàng lỗi', String(e && e.message || e).slice(0, 200), '', ''); } catch (e2) {} } }

/* Tab "Đơn hàng": thay đổi so với bản chụp gần nhất TRƯỚC hôm nay + lịch sử tổng để thống kê */
function layThayDoiDon(token) {
  var q = tkQuyen_(token); if (q.loi) return q.loi;   // 16/11 tối: + Giám đốc C019 (chỉ xem)
  var hom = homNayVN_(), d, ch;
  try { d = dhDocDon_(false); } catch (e) { return sach_({ ok: false, msg: 'Không đọc được Sheet "Trạng thái đơn hàng": ' + (e && e.message || e) }); }
  try { ch = dhDocChup_(); } catch (e0) { ch = {}; }   // 13/11: bản chụp lỗi/đọc lâu không được làm hỏng cả tab Đơn hàng
  var truoc = Object.keys(ch).filter(function(x) { return x < hom; }).sort().pop() || '';
  var thay = [];
  if (truoc) {
    var cu = {}, nay = {};
    ch[truoc].forEach(function(r) { cu[r[0]] = r; });
    var ks = dhKhoaDs_(d.don);
    d.don.forEach(function(o, i) {
      var k = ks[i], c = cu[k], st = dhTrangThai_(o, hom); nay[k] = 1;
      var x = { maDon: o.maDon, ten: o.ten, kenh: o.kenh, tab: o.tab, st: st };
      if (!c) { thay.push(Object.assign({ loai: 'moi', mota: 'Dòng đơn mới' }, x)); return; }
      if (Number(c[2]) !== Number(o.thieu)) thay.push(Object.assign({ loai: 'thieu', chieu: o.thieu < c[2] ? 'giam' : 'tang', mota: 'Còn thiếu ' + c[2] + ' → ' + o.thieu }, x));
      if (String(c[5]) !== st) thay.push(Object.assign({ loai: 'trangthai', truoc: c[5], mota: 'Trạng thái đổi' }, x));
      if (String(c[4] || '') !== String(o.dl || '')) thay.push(Object.assign({ loai: 'deadline', mota: 'Deadline ' + (c[4] || '—') + ' → ' + (o.dl || '—') }, x));
      if (Number(c[1]) !== Number(o.sl)) thay.push(Object.assign({ loai: 'sl', mota: 'SL đặt ' + c[1] + ' → ' + o.sl }, x));
    });
    var htNay = {}; (ch[hom] || []).forEach(function(r) { if (r[6] === 1) htNay[r[0]] = r; });
    ch[truoc].forEach(function(r) { if (r[6] === 1 || nay[r[0]]) return; var a = String(r[0]).replace(/#\d+$/, '').split('|'), h = htNay[r[0]];
      thay.push({ loai: h ? 'ht' : 'xoa', mota: h ? 'Đã hoàn thiện – chuyển sang tab HT' + (Number(h[2]) > 0 ? ' (giao thiếu ' + h[2] + ')' : '') : 'Không còn trong Sheet', maDon: a[0], ten: a[1], tab: a[2], kenh: DH_NHAN_TAB[a[2]] || a[2], st: h ? 'daGiao' : r[5] }); });
  }
  var lichSu = Object.keys(ch).sort().map(function(x) { var t = 0, tre = 0; ch[x].forEach(function(r) { if (r[6] === 1) return; t += Number(r[2]) || 0; if (r[5] === 'treHan') tre++; }); return [x, t, tre]; });
  var daChup = false;
  if (!ch[hom]) { try { daChup = dhChup_(false); } catch (e3) {} }
  if (daChup) { try { ch = dhDocChup_(); } catch (e5) {} }
  try { dhGhiSanLuong_(ch); } catch (e4) {}   // bù các ngày chưa ghi (bản chụp có từ trước 07/11)
  var chay = { ngay: [], kenh: {} }, sanLuong = [], ht = [];
  try { chay = dhDongChay_(ch); } catch (e6) {}
  try { sanLuong = dhDocSanLuong_(); } catch (e7) {}
  try { ht = dhDocHoanThien_(); } catch (e8) {}
  return sach_({ ok: true, luc: d.luc, truoc: truoc, thay: thay.slice(0, 2000), lichSu: lichSu, daChup: daChup, chay: chay, sanLuong: sanLuong, cs: dhCongSuat_(), ht: ht });
}
/* 02/11 (Lean – quan-ly-van-hanh): Vào – Ra – Tồn và giao đúng hạn suy ra từ 2 bản chụp liền nhau (sai số ±1 ngày).
   vao = SL đặt của dòng mới xuất hiện; ra = phần còn thiếu giảm đi (dòng còn trong Sheet); ton = tổng còn thiếu;
   xong = dòng hôm trước còn thiếu, hôm nay hết thiếu (còn trong Sheet); dung = xong mà ngày chụp ≤ deadline (không có deadline: không tính);
   dòng biến mất khi còn thiếu: "không rõ" (có thể hủy) – không tính vào ra / xong. -> { ngay: [[d, vao, ra, ton, xong, dung, mat]], kenh: {tên: [xong, dung]} (28 ngày gần nhất) } */
function dhDongChay_(ch) {
  var ds = Object.keys(ch).sort(), ngay = [], kenh = {}, moc = '';
  if (ds.length) { var m = new Date(ds[ds.length - 1] + 'T00:00:00'); m.setDate(m.getDate() - 28); moc = Utilities.formatDate(m, TZ_VN, 'yyyy-MM-dd'); }
  for (var i = 1; i < ds.length; i++) {
    var cu = {}, nay = {}, vao = 0, ra = 0, ton = 0, xong = 0, dung = 0, mat = 0, d = ds[i];
    ch[ds[i - 1]].forEach(function(r) { cu[r[0]] = r; });
    ch[d].forEach(function(r) {
      nay[r[0]] = 1; var t = Number(r[2]) || 0, c = cu[r[0]]; if (r[6] !== 1) ton += t;   // dòng chuyển HT: phần thiếu còn lại là giao thiếu / hủy, không còn nợ
      if (!c) { if (r[6] !== 1) vao += Number(r[1]) || 0; return; }
      var t0 = Number(c[2]) || 0; if (t0 > t) ra += t0 - t;
      if (t0 > 0 && t <= 0 && r[4]) {
        xong++; var ok = d <= String(r[4]); if (ok) dung++;
        if (d > moc) { var tab = String(r[0]).replace(/#\d+$/, '').split('|')[2] || '', kn = DH_NHAN_TAB[tab] || tab, x = kenh[kn] || (kenh[kn] = [0, 0]); x[0]++; if (ok) x[1]++; }
      }
    });
    ch[ds[i - 1]].forEach(function(r) { if (!nay[r[0]] && r[6] !== 1 && (Number(r[2]) || 0) > 0) mat++; });
    ngay.push([d, vao, ra, ton, xong, dung, mat]);
  }
  return { ngay: ngay.slice(-60), kenh: kenh };
}

/* ===== 02/11: tab kênh mới + cấu hình sản phẩm sửa trên web + báo sản phẩm mới (Việc hôm nay) ===== */
var DH_TAB_HT = /^HT[\s\-_.]*\d{4}$/i;   // 07/11 (chủ dự án): đơn xong được chép cả đơn sang tab HT-<năm> (vd HT-2026) rồi xóa khỏi tab kênh
var DH_TAB_LOAI = /^_|SNAPSHOT|^ĐƠN HÀNG HT$|^DON HANG HT$|^HT[\s\-_.]*\d{4}$|HOÀN THIỆN|HOAN THIEN|LƯU TRỮ|LUU TRU|ARCHIVE|^SHEET\d*$|^ĐƠN ƯU TIÊN$|^DON UU TIEN$|^TRỄ HẠN$|^TRE HAN$|^ĐẾN HẠN 10 NGÀY$|^DEN HAN 10 NGAY$/i;   /* 15/11 tối: + tab ĐẾN HẠN 10 NGÀY (bản lọc do web tạo) */   // 07/11: tab ĐƠN ƯU TIÊN là bản chép từ các tab kênh -> không cộng vào tổng (đọc riêng làm nguồn mục Ưu tiên)   // 13/11: tab TRỄ HẠN cũng là bản chép đơn trễ của các kênh -> không đọc trùng   // tab lưu trữ / nháp: không đọc
var DH_TAB_MOI_MAX = 15, DH_TAB_MOI_DONG = 5000;   // tab kênh tự thêm: tối đa 15 tab, mỗi tab đọc 5.000 dòng đầu (chống treo / cạn quota)
/* tab tự thêm phải có ĐỦ cột "Loại hàng" và "Số lượng đặt" trong 10 dòng đầu */
function dhCoCotChuan_(sh) {
  var nr = Math.min(sh.getLastRow(), 10), nc = Math.min(sh.getLastColumn(), 60);
  if (nr < 2 || nc < 2) return false;
  return sh.getRange(1, 1, nr, nc).getValues().some(function(r) { var j = r.join('|').toUpperCase(); return j.indexOf('LOẠI HÀNG') >= 0 && (j.indexOf('SỐ LƯỢNG ĐẶT') >= 0 || j.indexOf('SL ĐẶT') >= 0); });
}
function dhTabBo_() { try { var a = JSON.parse(PropertiesService.getScriptProperties().getProperty('DH_TAB_BO') || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }
/* Bỏ qua / đọc lại 1 tab kênh tự thêm */
function boQuaTabDon(token, tab, bo) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  tab = String(tab || '').slice(0, 100);
  var cu = dhTabBo_();
  if (!tab || DH_TABS.indexOf(tab) >= 0) return sach_({ ok: false, msg: 'Tab không hợp lệ.' });
  if (cu.indexOf(tab) < 0) {   // chỉ nhận tab đang có trong Sheet đơn
    var coTab = false; try { coTab = SpreadsheetApp.openById(DH_SHEET_ID).getSheets().some(function(sh) { return String(sh.getName()) === tab; }); } catch (e) {}
    if (!coTab) return sach_({ ok: false, msg: 'Không thấy tab "' + tab + '" trong Sheet đơn.' });
  }
  var a = cu.filter(function(x) { return x !== tab; });
  if (bo) a.push(tab);
  try { PropertiesService.getScriptProperties().setProperty('DH_TAB_BO', JSON.stringify(a.slice(-40))); }
  catch (e) { return sach_({ ok: false, msg: 'Không lưu được danh sách tab bỏ qua.' }); }
  try { var c = CacheService.getScriptCache(); c.remove(DH_DON_KHOA + '_n'); } catch (e) {}   // 07/11: sửa khóa cũ (v3) – bỏ / đọc lại tab có hiệu lực ngay
  ghiLog_(q.me, 'Tab đơn hàng', tab, '', bo ? 'bỏ qua' : 'đọc lại');
  return sach_({ ok: true, msg: bo ? 'Đã bỏ qua tab "' + tab + '".' : 'Sẽ đọc lại tab "' + tab + '".' });
}

/* Cấu hình sản phẩm chủ dự án sửa trên web – sheet CauHinhSP (file KPI). Mỗi dòng ghi đè / thêm vào bảng gốc trong mã:
   Loai = DONG (dòng gậy) | CHUOI | NGON | TIP (loại khúc). Áp lại mỗi lần gọi từ bản gốc (plNapThem_), không đổi bảng gốc. */
var CH_SHEET = 'CauHinhSP';
var CH_COT = ['Loai', 'Ma', 'Ten', 'LoaiHang', 'TenGoi', 'Chuoi', 'Ngon', 'Tip', 'Ren', 'Dau', 'ChatLieu', 'Kieu', 'An', 'NguoiSua', 'ThoiDiem'];
var PL_KIEU_KHUC = {}, PL_AN = { CHUOI: {}, NGON: {}, TIP: {} }, PL_THEM = {}, __PL_GOC = null;
function plNapThem_() {
  if (!__PL_GOC) __PL_GOC = JSON.stringify({ d: PL_DONG, c: PL_CHUOI, n: PL_NGON, t: PL_TIP, vc: PL_VL_CHUOI, vn: PL_VL_NGON, dau: PL_DAU_MD });
  var g = JSON.parse(__PL_GOC);
  PL_DONG = g.d; PL_CHUOI = g.c; PL_NGON = g.n; PL_TIP = g.t; PL_VL_CHUOI = g.vc; PL_VL_NGON = g.vn; PL_DAU_MD = g.dau;
  PL_KIEU_KHUC = {}; PL_AN = { CHUOI: {}, NGON: {}, TIP: {} }; PL_THEM = {}; __PL_RE = null;
  var rows = docAnToan_(CH_SHEET);
  var bang = { CHUOI: function() { return PL_CHUOI; }, NGON: function() { return PL_NGON; }, TIP: function() { return PL_TIP; } };
  rows.forEach(function(r) {   // loại khúc trước (dòng gậy dùng mã khúc)
    var L = String(r.Loai), m = String(r.Ma || '');
    if (!bang[L] || !m) return;
    var b = bang[L]();
    if (!Object.prototype.hasOwnProperty.call(b, m)) PL_THEM[L + '|' + m] = 1;
    if (r.Ten) b[m] = String(r.Ten); else if (!b[m]) b[m] = m;
    var vl = String(r.ChatLieu || '');
    if (L === 'CHUOI' && /^(FC|MIX|GF)$/.test(vl)) PL_VL_CHUOI[m] = vl;
    if (L === 'NGON' && /^(FC|MIX|GF)$/.test(vl)) PL_VL_NGON[m] = vl;
    if (/^(NHAY|PHA|PHANHAY)$/.test(String(r.Kieu || ''))) PL_KIEU_KHUC[m] = String(r.Kieu);
    if (String(r.An) === '1' || r.An === true) PL_AN[L][m] = 1;
  });
  rows.forEach(function(r) {
    if (String(r.Loai) !== 'DONG' || !r.Ma) return;
    var m = String(r.Ma), d = plTimDong_(m), goi = String(r.TenGoi || '').split('|').map(function(x) { return x.trim(); }).filter(Boolean);
    if (!d) { d = [m, '', 'GAY', [], '', '', '', '', 1]; PL_DONG.push(d); PL_THEM['DONG|' + m] = 1; }
    if (r.Ten) d[1] = String(r.Ten);
    if (/^(GAY|NGON|CHUOI)$/.test(String(r.LoaiHang))) d[2] = String(r.LoaiHang);
    if (goi.length) d[3] = goi;
    if (r.Chuoi) d[4] = String(r.Chuoi); if (r.Ngon) d[5] = String(r.Ngon); if (r.Tip) d[6] = String(r.Tip); if (r.Ren) d[7] = String(r.Ren);
    d[8] = 1;   // chủ dự án khai báo = chắc chắn
    if (r.Dau) PL_DAU_MD[m] = String(r.Dau); else if (PL_THEM['DONG|' + m]) delete PL_DAU_MD[m];
  });
  return rows;
}
function chNhan_() {
  return { loai: PL_LOAI, chuoi: PL_CHUOI, ngon: PL_NGON, tip: PL_TIP, ren: PL_REN, kieu: PL_KIEU, vl: PL_VL,
    dong: PL_DONG.map(function(x) { return [x[0], x[1], x[2]]; }),
    dongDu: PL_DONG.map(function(x) { return { ma: x[0], ten: x[1], loai: x[2], goi: x[3] || [], chuoi: x[4], ngon: x[5], tip: x[6], ren: x[7], dau: PL_DAU_MD[x[0]] || '', them: !!PL_THEM['DONG|' + x[0]] }; }),
    vlChuoi: PL_VL_CHUOI, vlNgon: PL_VL_NGON, kieuKhuc: PL_KIEU_KHUC, an: PL_AN, them: PL_THEM };
}
function chChu_(v, n) { return String(v == null ? '' : v).replace(/^[=@\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, n); }   // bỏ "=" / "@" đầu tên (them_ còn chặn công thức bằng chuAnToan_)
/* Lưu 1 dòng cấu hình. o = { loai: 'DONG'|'CHUOI'|'NGON'|'TIP', ma?, ten, loaiHang, tenGoi: [..], chuoi, ngon, tip, ren, dau, chatLieu, kieu, an, xoa } */
function luuCauHinhSP(token, o) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  o = o || {};
  khoa_(); xoaCache_(CH_SHEET); xoaCache_(PL_SHEET);   // khóa trước khi sinh mã / kiểm đang dùng / xóa theo số dòng (tránh 2 lần lưu cùng lúc, dữ liệu nhớ tạm cũ)
  plNapThem_();
  var L = String(o.loai || ''), co = function(b, v) { return Object.prototype.hasOwnProperty.call(b, String(v)); };
  if (!/^(DONG|CHUOI|NGON|TIP)$/.test(L)) return sach_({ ok: false, msg: 'Loại cấu hình không hợp lệ.' });
  var bangK = { CHUOI: PL_CHUOI, NGON: PL_NGON, TIP: PL_TIP }[L];
  var ma = String(o.ma || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24), moi = !ma;
  var ten = chChu_(o.ten, 80);
  if (moi) {
    if (!ten) return sach_({ ok: false, msg: 'Nhập tên.' });
    var goc = (L === 'DONG' ? 'D' : L.charAt(0)) + '-' + (plChuan_(ten).replace(/[^A-Z0-9]/g, '').slice(0, 14) || 'MOI'), i = 1;
    ma = goc; while ((L === 'DONG' ? plTimDong_(ma) : co(bangK, ma))) ma = goc + (++i);
  } else if (L === 'DONG' ? !plTimDong_(ma) : !co(bangK, ma)) return sach_({ ok: false, msg: 'Không thấy mã ' + ma + '.' });
  var rec = { Loai: L, Ma: ma, Ten: ten, LoaiHang: '', TenGoi: '', Chuoi: '', Ngon: '', Tip: '', Ren: '', Dau: '', ChatLieu: '', Kieu: '', An: o.an ? '1' : '' };
  if (o.xoa) {
    if (moi) return sach_({ ok: false, msg: 'Thiếu mã.' });
    if (PL_THEM[L + '|' + ma]) {   // loại / dòng tự thêm: chỉ xóa được khi chưa dùng
      var dung = docAnToan_(PL_SHEET).some(function(r) { return String(r.Dong) === ma || String(r.Chuoi) === ma || String(r.Ngon) === ma || String(r.Tip) === ma; }) ||
        (L !== 'DONG' && PL_DONG.some(function(d) { return d[4] === ma || d[5] === ma || d[6] === ma; }));
      if (dung) return sach_({ ok: false, msg: 'Mã ' + ma + ' đang được dùng – chỉ ẩn được, không xóa.' });
    }
  } else if (L === 'DONG') {
    var goi = (Array.isArray(o.tenGoi) ? o.tenGoi : String(o.tenGoi || '').split(/[,\n|]/)).map(function(x) { return chChu_(x, 40).replace(/\|/g, '/'); }).filter(function(x) { return plChuan_(x).replace(/[^A-Z0-9]/g, '').length >= 3; }).slice(0, 15);
    if (!goi.length) return sach_({ ok: false, msg: 'Nhập ít nhất 1 chữ nhận diện (từ 3 ký tự chữ / số) có trong tên sản phẩm.' });
    if (!/^(GAY|GAY1K|NGON|CHUOI)$/.test(String(o.loaiHang))) return sach_({ ok: false, msg: 'Chọn loại hàng (gậy 2 khúc / gậy 1 khúc / ngọn lẻ / chuôi lẻ).' });
    var lh = String(o.loaiHang), c = String(o.chuoi || ''), n = String(o.ngon || ''), t = String(o.tip || ''), r = String(o.ren || '');
    if (lh === 'NGON') c = 'KHONG'; if (lh === 'CHUOI') { n = 'KHONG'; t = 'KHONG'; } if (lh === 'GAY1K') { n = 'KHONG'; r = 'KHONG'; }   // 15/11: 1 khúc không ngọn, không ren
    if (!co(PL_CHUOI, c) || !co(PL_NGON, n) || !co(PL_TIP, t) || (r && !co(PL_REN, r))) return sach_({ ok: false, msg: 'Chọn đủ chuôi, ngọn, tip (ren có thể để trống).' });
    if (lh === 'GAY' && (c === 'KHONG' || n === 'KHONG')) return sach_({ ok: false, msg: 'Gậy cần cả loại chuôi và loại ngọn.' });
    if (lh === 'GAY1K' && c === 'KHONG') return sach_({ ok: false, msg: 'Gậy 1 khúc cần chọn loại phôi nguyên cây.' });
    var dau = String(o.dau || '').replace(',', '.'); if (dau && !/^(9\.5|1[0-4]\.\d)$/.test(dau)) return sach_({ ok: false, msg: 'Đầu mặc định dạng 12.5 (để trống nếu không có).' });
    if (moi && !ten) return sach_({ ok: false, msg: 'Nhập tên dòng gậy.' });
    rec.LoaiHang = lh; rec.TenGoi = goi.join('|'); rec.Chuoi = c; rec.Ngon = n; rec.Tip = t; rec.Ren = r; rec.Dau = dau;
  } else {
    var vl = String(o.chatLieu || ''), kieu = String(o.kieu || '');
    if (vl && !/^(FC|MIX|GF)$/.test(vl)) return sach_({ ok: false, msg: 'Chất liệu không hợp lệ.' });
    if (kieu && !/^(NHAY|PHA|PHANHAY)$/.test(kieu)) return sach_({ ok: false, msg: 'Kiểu không hợp lệ.' });
    if (L !== 'TIP' && moi && !vl) return sach_({ ok: false, msg: 'Chọn chất liệu.' });
    rec.ChatLieu = L === 'TIP' ? '' : vl; rec.Kieu = L === 'TIP' ? '' : kieu;
  }
  var sh = ss_().getSheetByName(CH_SHEET);
  if (!sh) { sh = ss_().insertSheet(CH_SHEET); sh.getRange(1, 1, 1, CH_COT.length).setValues([CH_COT]).setFontWeight('bold'); sh.setFrozenRows(1); sh.getRange(2, 1, sh.getMaxRows() - 1, CH_COT.length).setNumberFormat('@'); }
  docAnToan_(CH_SHEET).filter(function(x) { return String(x.Loai) === L && String(x.Ma) === ma; }).map(function(x) { return x._row; }).sort(function(a, b) { return b - a; }).forEach(function(x) { sh.deleteRow(x); });
  xoaCache_(CH_SHEET);
  if (!o.xoa) { rec.NguoiSua = q.me.tk; rec.ThoiDiem = Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'); them_(CH_SHEET, rec); }
  ghiLog_(q.me, 'Cấu hình sản phẩm', L + ' ' + ma, '', o.xoa ? 'xóa / về mặc định' : [rec.Ten, rec.TenGoi, rec.Chuoi, rec.Ngon, rec.Tip, rec.Ren, rec.ChatLieu, rec.Kieu, rec.An].join(' / ').slice(0, 300));
  plNapThem_();
  return sach_({ ok: true, ma: ma, msg: o.xoa ? 'Đã xóa / trả về mặc định ' + ma + '.' : 'Đã lưu ' + (ten || ma) + '.', nhan: chNhan_() });
}
/* Việc hôm nay (chủ sở hữu): tên hàng trong đơn còn thiếu mà web chưa nhận ra cấu hình + loại khúc chưa có chất liệu + tab kênh mới */
function demSanPhamMoi(token) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  var d; try { d = dhDocDon_(false); } catch (e) { return sach_({ ok: false, msg: 'Không đọc được Sheet đơn hàng.' }); }
  plNapThem_();
  var sua = {}; docAnToan_(PL_SHEET).forEach(function(r) { if (r.TenChuan) sua[String(r.TenChuan)] = r; });
  var ten = {}, khuc = {};
  d.don.forEach(function(o) {
    if (!(o.thieu > 0)) return;
    var k = plChuan_(o.ten), p = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + k]);
    if (p.loai === 'PK' || p.loai === 'NOI') return;
    if (p.tin === 'do') { var x = ten[k] || (ten[k] = { ten: o.ten, thieu: 0, dong: 0 }); x.thieu += o.thieu; x.dong++; return; }
    if (p.vlC === 'KHAC' && p.chuoi && p.chuoi !== 'KHONG') { var a = khuc['CHUOI|' + p.chuoi] || (khuc['CHUOI|' + p.chuoi] = { bang: 'CHUOI', ma: p.chuoi, ten: PL_CHUOI[p.chuoi] || p.chuoi, thieu: 0 }); a.thieu += o.thieu; }
    if (p.vlN === 'KHAC' && p.ngon && p.ngon !== 'KHONG') { var b = khuc['NGON|' + p.ngon] || (khuc['NGON|' + p.ngon] = { bang: 'NGON', ma: p.ngon, ten: PL_NGON[p.ngon] || p.ngon, thieu: 0 }); b.thieu += o.thieu; }
  });
  var ds = Object.keys(ten).map(function(k) { return ten[k]; }).sort(function(a, b) { return b.thieu - a.thieu; });
  var dk = Object.keys(khuc).map(function(k) { return khuc[k]; }).sort(function(a, b) { return b.thieu - a.thieu; });
  return sach_({ ok: true, n: ds.length, ten: ds.slice(0, 20), thieu: ds.reduce(function(a, x) { return a + x.thieu; }, 0), khuc: dk.slice(0, 20), tabMoi: d.tabMoi || [] });
}

/* ===== 07/11 (chủ dự án): sản lượng nhập theo ngày = tổng còn thiếu bản chụp trước − bản chụp sau, CÙNG các dòng đơn =====
   (quan-ly-van-hanh) chỉ so dòng có ở cả 2 bản chụp; dòng mới thêm không tính; còn thiếu TĂNG (sửa số / hỏng) ghi riêng "điều chỉnh", không trừ vào sản lượng;
   dòng biến mất khi còn thiếu ghi riêng "mất" (có thể đã giao rồi chuyển sang Đơn hàng HT, hoặc hủy); khoảng giữa 2 bản chụp có thể dài nhiều ngày (chủ nhật, ngày lễ, mất bản chụp).
   Sheet ẩn DonHangSanLuong (trong file KPI): Ngay | TuNgay | Ra | SX | Vao | Ton | Mat | Tang | ChiTiet – giữ lâu dài (bản chụp chỉ giữ 30 ngày). */
var DH_SL = 'DonHangSanLuong', DH_SL_COT = ['Ngay', 'TuNgay', 'Ra', 'SX', 'Vao', 'Ton', 'Mat', 'Tang', 'ChiTiet'];
function dhLoaiSL_(loai) { return loai === 'GAY' || loai === 'GAY1K' || loai === 'CHUOI' || loai === 'NGON' || loai === 'PK' || loai === 'NOI' ? loai : 'KHAC'; }
/* 07/11 (theo ORDER·FLOW): gộp các dòng trùng mã + tên + tab (#2, #3…) trước khi so -> xóa / chèn 1 dòng trùng không làm lệch sản lượng */
function dhGop_(rows, boHT) {
  var m = {}, out = [];
  rows.forEach(function(r) {
    if (boHT && r[6] === 1) return;
    var k = String(r[0]).replace(/#\d+$/, ''), g = m[k];
    if (!g) { g = m[k] = [k, 0, 0, Number(r[3]) || 0, r[4], r[5], 0, null]; g.n = 0; g.ht = 0; g.co7 = 0; out.push(g); }
    g[1] += Number(r[1]) || 0; g[2] += Number(r[2]) || 0; g.n++; if (r[6] !== 1 && r[8]) g[8] = (g[8] || 0) + (Number(r[8]) || 0);   // 16/11 khuya: cột 9 = SL đã bớt trên web
    if (r[6] === 1) { g.ht++; if (r[7] != null) { g.co7 = 1; g[7] = (g[7] || 0) + (Number(r[7]) || 0); } }
  });
  out.forEach(function(g) { g[6] = g.ht && g.ht === g.n ? 1 : 0; if (!g[6] || !g.co7) g[7] = null; });
  return out;
}
function dhTinhSanLuong_(cu, nay, plCache, sua) {   // cu, nay: mảng dòng bản chụp [k, sl, thieu, giao, dl, st]
  cu = dhGop_(cu, true); nay = dhGop_(nay, false);
  var m = {}, kq = { ra: 0, sx: 0, vao: 0, ton: 0, mat: 0, tang: 0, kenh: {}, loai: {}, don: {}, ht: { n: 0, sp: 0, thieu: 0 } };
  cu.forEach(function(r) { m[r[0]] = r; });
  var co = {};
  nay.forEach(function(r) {
    var t = Number(r[2]) || 0, c = m[r[0]], laHT = r[6] === 1; co[r[0]] = 1; if (!laHT) kq.ton += t;
    if (!c && laHT && r[7] != null) c = [r[0], r[1], r[7]];   // dòng chuyển HT chậm (đã vắng ở bản chụp trước): lấy số thiếu lần cuối còn thấy
    if (!c) { if (!laHT) kq.vao += Number(r[1]) || 0; return; }
    if (c && c[6] === 1) return;   // đã tính hôm chuyển
    var t0 = Number(c[2]) || 0;
    if (laHT) { kq.ht.n++; kq.ht.sp += Math.max(0, t0 - t); kq.ht.thieu += t; if (t >= t0) return; }   // phần thiếu khi chuyển = giao thiếu / hủy: không cộng sản lượng, không tính "điều chỉnh"
    var giamSL = laHT ? 0 : Math.max(0, (Number(r[8]) || 0) - (Number(c[8]) || 0));   // 16/11 khuya: phần SL vừa BỚT trên web (cột 9 bản chụp) – thiếu giảm theo là điều chỉnh, KHÔNG phải sản lượng ra
    if (!laHT && giamSL > 0 && t0 > t) { var bt = Math.min(t0 - t, giamSL); kq.mat += bt; t0 -= bt; }
    if (t > t0) { kq.tang += t - t0; return; }
    if (t0 <= t) return;
    var ra = t0 - t, a = String(r[0]).replace(/#\d+$/, '').split('|'), tab = a[2] || '', kn = DH_NHAN_TAB[tab] || tab, ten = a[1] || '';
    var l = plCache[ten]; if (l == null) { try { var tc = plChuan_(ten); l = plCache[ten] = dhLoaiSL_(plPhanLoai_(ten, '', sua['K:' + tc]).loai); } catch (e) { l = plCache[ten] = 'KHAC'; } }
    kq.ra += ra; if (l !== 'PK' && l !== 'NOI') kq.sx += ra;
    kq.kenh[kn] = (kq.kenh[kn] || 0) + ra; kq.loai[l] = (kq.loai[l] || 0) + ra;
    var md = (a[0] || '(không mã)') + '|' + kn; kq.don[md] = (kq.don[md] || 0) + ra;
  });
  cu.forEach(function(r) { if (!co[r[0]] && r[6] !== 1 && (Number(r[2]) || 0) > 0) kq.mat += Number(r[2]) || 0; });
  return kq;
}
function dhGhiSanLuong_(ch) {
  var ds = Object.keys(ch || {}).sort(); if (ds.length < 2) return 0;
  var sh = ss_().getSheetByName(DH_SL), daCo = {};
  if (sh && sh.getLastRow() >= 2) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function(r) { daCo[String(r[0])] = 1; });
  var thieu = []; for (var i = 1; i < ds.length; i++) if (!daCo[ds[i]]) thieu.push(i);
  if (!thieu.length) return 0;
  plNapThem_();
  var sua = {}; docAnToan_(PL_SHEET).forEach(function(r) { if (r.TenChuan) sua[String(r.TenChuan)] = r; });
  var pc = {}, rows = thieu.map(function(i) {
    var k = dhTinhSanLuong_(ch[ds[i - 1]], ch[ds[i]], pc, sua), top = Object.keys(k.don).map(function(x) { return [x, k.don[x]]; }).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 15);
    return [ds[i], ds[i - 1], k.ra, k.sx, k.vao, k.ton, k.mat, k.tang, '~' + JSON.stringify({ kenh: k.kenh, loai: k.loai, top: top, ht: k.ht })];
  });
  khoa_();
  sh = ss_().getSheetByName(DH_SL);
  if (!sh) { sh = ss_().insertSheet(DH_SL); sh.getRange(1, 1, 1, DH_SL_COT.length).setValues([DH_SL_COT]).setFontWeight('bold'); sh.setFrozenRows(1); try { sh.hideSheet(); } catch (e) {} }
  if (sh.getLastRow() >= 2) { var lai = {}; sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function(r) { lai[String(r[0])] = 1; }); rows = rows.filter(function(r) { return !lai[r[0]]; }); }   // người khác vừa ghi
  if (!rows.length) return 0;
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, DH_SL_COT.length).setNumberFormat('@').setValues(rows.map(function(r) { return r.map(String); }));
  return rows.length;
}
/* 16/11 (chuyên gia vận hành, chủ dự án duyệt làm báo cáo hàng hỏng): cột "Hỏng cần làm bù" là số cộng dồn, không có ngày.
   Mỗi ngày so bản chụp hôm nay với hôm trước: hỏng phát sinh = max(0, hỏng nay − hỏng trước) theo từng dòng × bộ phận (giảm = đã làm bù / sửa số, không trừ).
   Chỉ tính khi bản chụp hôm trước đã là dạng mới (có cột 7) – tránh dồn cả số hỏng cũ vào ngày đầu. Lưu lâu dài ở sheet ẩn DonHangHong. */
var DH_HONG = 'DonHangHong', DH_HONG_COT = ['Ngay', 'TuNgay', 'Khoa', 'BP', 'Moi', 'SL'];
function dhChupMoi_(a) { return (a || []).some(function(r) { return r.length >= 7 && r[6] === 0; }); }
function dhTinhHong_(truoc, nay) {   // -> [[khoa, bp, moi, sl]]
  var cu = {}; (truoc || []).forEach(function(r) { if (r[6] !== 1) cu[r[0]] = r[7] || {}; });
  var out = [];
  (nay || []).forEach(function(r) { if (r[6] === 1 || !r[7]) return; var c = cu[r[0]] || {};
    Object.keys(r[7]).forEach(function(bp) { var m = (Number(r[7][bp]) || 0) - (Number(c[bp]) || 0); if (m > 0) out.push([r[0], bp, m, Number(r[1]) || 0]); }); });
  return out;
}
function dhGhiHong_(ch) {
  var ds = Object.keys(ch || {}).sort(); if (ds.length < 2) return 0;
  var sh = ss_().getSheetByName(DH_HONG), daCo = {};
  if (sh && sh.getLastRow() >= 2) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function(r) { daCo[String(r[0])] = 1; });
  var rows = [];
  for (var i = 1; i < ds.length; i++) {
    if (daCo[ds[i]] || !dhChupMoi_(ch[ds[i - 1]]) || !dhChupMoi_(ch[ds[i]])) continue;
    var a = dhTinhHong_(ch[ds[i - 1]], ch[ds[i]]);
    if (!a.length) a = [['', '', 0, 0]];   // dòng trống đánh dấu "đã tính ngày này"
    a.forEach(function(x) { rows.push([ds[i], ds[i - 1], x[0], x[1], x[2], x[3]]); });
  }
  if (!rows.length) return 0;
  khoa_();
  sh = ss_().getSheetByName(DH_HONG);
  if (!sh) { sh = ss_().insertSheet(DH_HONG); sh.getRange(1, 1, 1, DH_HONG_COT.length).setValues([DH_HONG_COT]).setFontWeight('bold'); sh.setFrozenRows(1); try { sh.hideSheet(); } catch (e) {} }
  if (sh.getLastRow() >= 2) { var lai = {}; sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function(r) { lai[String(r[0])] = 1; }); rows = rows.filter(function(r) { return !lai[r[0]]; }); }
  if (!rows.length) return 0;
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, DH_HONG_COT.length).setNumberFormat('@').setValues(rows.map(function(r) { return r.map(String); }));
  return rows.length;
}
function dhDocSanLuong_() {   // -> [[ngay, tuNgay, ra, sx, vao, ton, mat, tang, {kenh, loai, top}]] tăng dần theo ngày
  var sh = ss_().getSheetByName(DH_SL); if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, DH_SL_COT.length).getDisplayValues().map(function(r) {
    var ct = {}; try { ct = JSON.parse(String(r[8]).replace(/^~/, '')); } catch (e) {}
    return [r[0], r[1], Number(r[2]) || 0, Number(r[3]) || 0, Number(r[4]) || 0, Number(r[5]) || 0, Number(r[6]) || 0, Number(r[7]) || 0, ct];
  }).filter(function(r) { return /^\d{4}-\d\d-\d\d$/.test(r[0]); }).sort(function(a, b) { return a[0] < b[0] ? -1 : 1; });
}

/* ===== 07/11 (chủ dự án + quan-ly-van-hanh): công suất và ngày nghỉ để phân tích độ hợp lý số lượng / deadline =====
   13/11: mặc định 310 sp/ngày (chủ dự án chốt lại) cho mọi hàng sản xuất (gậy + chuôi lẻ + ngọn lẻ; không tính phụ kiện, tay nối);
   làm thứ 2 – thứ 7 ≈ 26 công/tháng; ngày lễ điền sẵn theo luật, chủ sở hữu sửa trên web. Giá trị đã lưu ở Script Property DH_CONG_SUAT vẫn thắng mặc định. */
var DH_CS_MAC = 300;   // 16/11 tối (chủ dự án): công suất 300 sp/ngày
/* 07/12 (chủ dự án chốt): ngày dự kiến xong tính theo PCS (gậy 2 khúc = 2, gậy 1 khúc / ngọn / chuôi = 1, COMBOMAX / MAXBING = 3, như Lệnh sản xuất).
   Mỗi ngày làm DÀNH TRƯỚC công suất cho đơn Lẻ + POD SẼ NHẬN THÊM = trung bình pcs Lẻ + POD đặt trong 10 ngày làm việc gần nhất
   (đơn đặt chủ nhật vẫn cộng vào tổng, chia đều 10). Phần còn lại mới chia 5 làn như cũ. Web (dhMoPhong) và máy chủ (dbkMoPhong_) dùng chung số này. */
var DH_PCS_MAC = 600, DH_LE_DK_TRAN = 0.8, DH_LE_DK_NGAY = 10,   // dành trước tối đa 80% công suất
    DH_LE_DK_KEY = 'DH_LE_DK', DH_LE_DK_DANG_ = 0;
function dhPcsDong_(o) {   // số pcs của 1 sp (cùng quy tắc lsxPcs trên web)
  var t = String((o && o.ten) || '') + ' ' + String((o && o.sku) || ''); if (/COMBOMAX|MAXBING/i.test(t)) return 3;
  var l = ((o && o.pl) || {}).loai; if (l === 'PK') return 0; if (l === 'GAY') return 2; if (l === 'GAY1K' || l === 'NGON' || l === 'CHUOI' || l === 'NOI') return 1;
  if (/GLOVE|CASE|WEIGHT ?BOLT/i.test(t)) return 0; return 2;
}
function dhLaLeTab_(tab, cf) { var t = String(tab || '').toUpperCase().trim(); if (t === 'ĐƠN ƯU TIÊN') t = 'KHO'; var k = cf && cf.kenh && cf.kenh[t]; return (k || dhLanGoc_(t)) === 1; }   // theo chia làn chủ sở hữu đặt (làn 1 = Lẻ + POD)
/* tính dự báo: tổng pcs đơn Lẻ + POD có NGÀY ĐẶT (theo mã đơn) trong 10 ngày làm gần nhất trước hôm nay (gồm cả chủ nhật xen giữa) ÷ 10.
   Nguồn: tab kênh đang làm + tab Hoàn thiện (đơn đã xong vẫn tính – không thì đơn làm nhanh bị bỏ sót); dòng trùng ở 2 nơi chỉ tính 1 lần. */
function dhLeDKTinh_(cs) {
  var laLam = dhNgayLamFn_(cs), hn = homNayVN_(), d = hn, n = 0, i = 0;
  var lui = function(x) { return new Date(Date.parse(x + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10); };
  while (n < DH_LE_DK_NGAY && i++ < 90) { d = lui(d); if (laLam(d)) n++; }
  if (n < DH_LE_DK_NGAY) throw new Error('Không đủ 10 ngày làm trong 90 ngày gần nhất');
  var cf = (cs && cs.lan) || dhLanCfg_();
  var tu = d, den = lui(hn), sua = {}, dem = {}, pcs = 0, sp = 0, ma = {}, nTab = 0, nHT = 0;
  try { plNapThem_(); docAnToan_(PL_SHEET).forEach(function(r) { if (r.TenChuan) sua[String(r.TenChuan)] = r; }); } catch (e) {}
  var khoa = function(o) { return [String(o.maDon || ''), plChuan_(o.ten), Number(o.sl) || 0].join('|'); };
  var cong = function(o, pl) { var p = dhPcsDong_({ ten: o.ten, sku: o.sku, pl: pl }), s = Number(o.sl) || 0; if (!p || !(s > 0)) return false; sp += s; pcs += s * p; if (o.maDon) ma[o.maDon] = 1; return true; };
  var trong = function(o) { var nd = String(o.ngayDat || '').slice(0, 10); return dhLaLeTab_(o.tab, cf) && nd >= tu && nd < hn; };
  dhDocDon_(false).don.forEach(function(o) { if (o.phu || !trong(o)) return; var k = khoa(o); dem[k] = (dem[k] || 0) + 1;
    if (cong(o, plPhanLoai_(o.ten, o.ghiChu, sua['K:' + plChuan_(o.ten)]))) nTab++; });
  /* tab HT: bỏ dòng chưa giao cây nào (thiếu ≥ đặt = hủy / dừng) */
  var H = dhHTTrucTiep_(false); if (!H || !H.ok) throw new Error((H && H.msg) || 'Không đọc được tab Hoàn thiện');
  H.don.forEach(function(o) { if (!trong(o) || (Number(o.thieu) || 0) >= (Number(o.sl) || 0)) return; var k = khoa(o); if (dem[k] > 0) { dem[k]--; return; } if (cong(o, o.pl)) nHT++; });
  return { pcs: Math.round(pcs / DH_LE_DK_NGAY), sp: Math.round(sp / DH_LE_DK_NGAY), tongPcs: pcs, tongSp: sp, don: Object.keys(ma).length, dong: nTab + nHT, dongHT: nHT,
    tu: tu, den: den, nNgay: DH_LE_DK_NGAY, ngay: hn, luc: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm') };
}
/* đọc dự báo đã lưu; chưa có / sang ngày mới / ep -> tính lại (lỗi thì giữ số cũ, 30 phút sau mới thử lại) */
function dhLeDKLay_(cs, ep) {
  var p = PropertiesService.getScriptProperties(), o = null; try { o = JSON.parse(p.getProperty(DH_LE_DK_KEY) || 'null'); } catch (e) {}
  var thu = o && o.thu ? Number(o.thu) : 0;
  /* trang web KHÔNG tự tính (nặng) – dùng số đã lưu, kể cả của hôm qua; chỉ tính khi chưa có số nào. Làm mới: lịch mỗi giờ (dttCapNhat_, 6h–22h) */
  if (DH_LE_DK_DANG_ || (!ep && o && o.pcs != null) || Date.now() - thu < (ep ? 5 : 30) * 60000) return o && o.pcs != null ? o : null;
  DH_LE_DK_DANG_ = 1;
  try { var g0 = o || {}; g0.thu = Date.now(); p.setProperty(DH_LE_DK_KEY, JSON.stringify(g0)); } catch (eT) {}   // đánh dấu đang tính – lượt khác cùng lúc không tính trùng
  try { var m = dhLeDKTinh_(cs); m.thu = Date.now(); p.setProperty(DH_LE_DK_KEY, JSON.stringify(m)); return m; }
  catch (e) { var g = o || {}; g.thu = Date.now(); g.loi = String((e && e.message) || e).slice(0, 120); try { p.setProperty(DH_LE_DK_KEY, JSON.stringify(g)); } catch (e2) {} return g.pcs != null ? g : null; }
  finally { DH_LE_DK_DANG_ = 0; }
}
/* 07/11 (theo ORDER·FLOW): ngày lễ tự tính mọi năm – Tết Dương lịch, Tết Nguyên đán (29 Tết → mùng 3, 5 ngày), Giỗ Tổ 10/3 âm, 30/4, 1/5, 2/9 + 3/9.
   Âm lịch → dương lịch theo thuật toán Hồ Ngọc Đức (múi giờ +7). Chủ sở hữu thêm ngày nghỉ riêng của công ty; ngày lễ tự tính nào công ty vẫn làm thì ghi "làm bù". */
function dhJd_(d, m, y) { var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
function dhTuJd_(jd) { var a = jd + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(b * 146097 / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
  return [e - Math.floor((153 * m + 2) / 5) + 1, m + 3 - 12 * Math.floor(m / 10), b * 100 + d - 4800 + Math.floor(m / 10)]; }
function dhSoc_(k) {
  var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180, jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  jd += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  var C = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mp * dr) + 0.0161 * Math.sin(2 * dr * Mp) - 0.0004 * Math.sin(3 * dr * Mp) + 0.0104 * Math.sin(2 * dr * F)
    - 0.0051 * Math.sin(dr * (M + Mp)) - 0.0074 * Math.sin(dr * (M - Mp)) + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mp)) + 0.0010 * Math.sin(dr * (2 * F - Mp)) + 0.0005 * Math.sin(dr * (2 * Mp + M));
  var delta = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(jd + C - delta + 0.5 + 7 / 24);
}
function dhKinhDo_(jdn) { var T = (jdn - 2451545.5 - 7 / 24) / 36525, T2 = T * T, dr = Math.PI / 180, M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(2 * dr * M) + 0.000290 * Math.sin(3 * dr * M), L = (L0 + DL) * dr;
  L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2)); return Math.floor(L / Math.PI * 6); }
function dhThang11_(y) { var k = Math.floor((dhJd_(31, 12, y) - 2415021) / 29.530588853), nm = dhSoc_(k); return dhKinhDo_(nm) >= 9 ? dhSoc_(k - 1) : nm; }
function dhNhuan_(a11) { var k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5), last = 0, i = 1, arc = dhKinhDo_(dhSoc_(k + i)); do { last = arc; i++; arc = dhKinhDo_(dhSoc_(k + i)); } while (arc !== last && i < 14); return i - 1; }
function dhAmSangDuong_(d, m, y) {   // -> 'yyyy-mm-dd' (tháng không nhuận)
  var a11, b11; if (m < 11) { a11 = dhThang11_(y - 1); b11 = dhThang11_(y); } else { a11 = dhThang11_(y); b11 = dhThang11_(y + 1); }
  var k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5), off = m - 11; if (off < 0) off += 12;
  if (b11 - a11 > 365) { var lOff = dhNhuan_(a11); if (off >= lOff) off += 1; }
  var r = dhTuJd_(dhSoc_(k + off) + d - 1); return r[2] + '-' + ('0' + r[1]).slice(-2) + '-' + ('0' + r[0]).slice(-2);
}
function dhCongNgay_(s, n) { var p = s.split('-'), t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + t.getUTCDate()).slice(-2); }
/* 08/11 (chủ dự án): ngày nghỉ lễ cố định hằng năm của công ty ngoài bảng NgayLe (Cẩm nang hội nhập 09/2026: Ngày Văn hóa Việt Nam 24/11).
   Dùng chung cho KPI / điểm danh (bangNgayLe_), công suất Đơn hàng (dhLeNam_), Thống kê (tkNgayLam_). Rơi vào chủ nhật thì không nghỉ bù. */
var LE_CO_DINH_ = [['11-24', 'Ngày Văn hóa Việt Nam']];
function leCoDinhNam_() { var y = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), o = []; for (var k = y - 1; k <= y + 1; k++) LE_CO_DINH_.forEach(function(x) { o.push([k + '-' + x[0], x[1]]); }); return o; }
function dhLeNam_(y) {
  var out = [[y + '-01-01', 'Tết Dương lịch'], [y + '-04-30', 'Giải phóng miền Nam'], [y + '-05-01', 'Quốc tế Lao động'], [y + '-09-02', 'Quốc khánh']];   // ngày nghỉ kèm Quốc khánh theo bảng NgayLe của công ty
  var tet = dhAmSangDuong_(1, 1, y);
  for (var i = -2; i <= 2; i++) out.push([dhCongNgay_(tet, i), 'Tết Nguyên đán' + (i === 0 ? ' (mùng 1)' : '')]);
  out.push([dhAmSangDuong_(10, 3, y), 'Giỗ Tổ Hùng Vương (10/3 âm)']);
  LE_CO_DINH_.forEach(function(x) { out.push([y + '-' + x[0], x[1]]); });   // 08/11: 24/11
  return out;
}
function dhCongSuat_() {
  var o = null; try { o = JSON.parse(PropertiesService.getScriptProperties().getProperty('DH_CONG_SUAT') || 'null'); } catch (e) {}
  if (!o || typeof o !== 'object') o = {};
  var sp = Number(o.sp); if (!(sp >= 1 && sp <= 100000)) sp = DH_CS_MAC;
  if ((sp === 310 || sp === 350) && !o.v) sp = DH_CS_MAC;   // 05/12 rà soát: chỉ đổi bản lưu cũ (không có v); lưu mới (v: 2) giữ đúng số anh nhập   // 16/11 tối: 310 / 350 là mặc định của bản cũ đã lỡ lưu -> theo mặc định mới (300); số khác giữ nguyên
  var pcs = Number(o.pcs); if (!(pcs >= 1 && pcs <= 200000)) pcs = DH_PCS_MAC;   // 07/12: công suất tính deadline theo pcs
  var re = /^\d{4}-\d\d-\d\d$/, tay = Array.isArray(o.nghi) ? o.nghi.filter(function(x) { return Array.isArray(x) && re.test(String(x[0])); }).map(function(x) { return [String(x[0]), String(x[1] || '').slice(0, 60)]; }) : [];
  var lam = Array.isArray(o.lam) ? o.lam.filter(function(x) { return re.test(String(x)); }).map(String) : [];   // ngày làm bù (chủ nhật đi làm, hoặc ngày lễ tự tính mà công ty vẫn làm)
  var nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), tu = [], co = {};
  for (var y = nam - 1; y <= nam + 1; y++) dhLeNam_(y).forEach(function(x) { tu.push(x); });
  var le = [];   // 07/11: bảng NgayLe (lịch nghỉ công ty đang dùng cho KPI) – dòng không ghi xưởng = cả nhà máy
  try { docAnToan_('NgayLe').forEach(function(r) { var d = ngayVN_(r.Ngay); if (re.test(d) && !String(r.MaXuong || '').trim()) le.push([d, String(r.TenLe || 'Nghỉ lễ').slice(0, 60) + ' (lịch KPI)']); }); } catch (e) {}
  var nghi = [];
  tay.concat(le, tu).forEach(function(x) { if (!co[x[0]]) { co[x[0]] = 1; nghi.push(x); } });
  var r = { sp: sp, pcs: pcs, bp: dhCsBP_(o.bp), nghi: nghi.sort(function(a, b) { return a[0] < b[0] ? -1 : 1; }), nghiTay: tay.sort(function(a, b) { return a[0] < b[0] ? -1 : 1; }), nghiTuDong: tu.concat(le).sort(function(a, b) { return a[0] < b[0] ? -1 : 1; }), lam: lam.sort(), macDinh: !Array.isArray(o.nghi), lan: dhLanCfg_() };   // 17/11 khuya: + cấu hình 5 làn
  try { r.leDK = dhLeDKLay_(r); } catch (eDK) { r.leDK = null; }   // 07/12: pcs Lẻ + POD dự kiến nhận thêm mỗi ngày (dành trước công suất)
  return r;
}
/* ===== 17/11 khuya (chủ dự án): CHỦ SỞ HỮU TỰ CHIA 5 LÀN ở ⚙ Công suất (có xem trước trên web) =====
   - pt = % công suất của làn 1 Lẻ + POD · 2 Dealer · 3 Kho · 4 OEM · 5 A Đông (số nguyên, tổng 100; làn 0% chỉ nhận phần dư).
   - du = thứ tự nhận phần công suất dư (đủ 5 làn). kenh = tab kênh -> làn (chỉ lưu kênh khác quy tắc mặc định; tab mới mặc định vào Kho).
   - Web (dhMoPhong) và máy chủ (dbkMoPhong_, Bán hàng) cùng đọc cs.lan. Mỗi lần đổi ghi nhật ký + 20 lần gần nhất (DH_LAN_LS). */
var DH_LAN_MAC = { pt: [10, 20, 50, 5, 15], du: [2, 3, 4, 5, 1] }, DH_LAN_TEN = ['', 'Lẻ + POD', 'Dealer', 'Kho', 'OEM', 'Nội địa'];
function dhLanGoc_(tab) { var t = String(tab || '').toUpperCase().trim(); if (t === 'WEB LẺ CUSTOM' || t === 'WEB LẺ ĐƠN THƯỜNG' || /^POD/.test(t)) return 1; if (t === 'DEALER') return 2; if (t === 'OEM') return 4; if (t === 'A ĐÔNG' || t === 'NỘI ĐỊA') return 5; return 3; }
function dhLanKiem_(o) {   // -> { loi } | { pt, du, kenh }
  o = o || {};
  var pt = Array.isArray(o.pt) ? o.pt.slice(0, 5).map(Number) : [];
  if (pt.length !== 5 || pt.some(function(x) { return !(x >= 0 && x <= 100 && Math.floor(x) === x); })) return { loi: 'Tỷ lệ mỗi làn là số nguyên từ 0 đến 100.' };
  var tong = pt.reduce(function(a, x) { return a + x; }, 0); if (tong !== 100) return { loi: 'Tổng tỷ lệ 5 làn phải đúng 100% (đang ' + tong + '%).' };
  var du = Array.isArray(o.du) ? o.du.map(Number) : [];
  if (du.length !== 5 || [1, 2, 3, 4, 5].some(function(k) { return du.indexOf(k) < 0; })) return { loi: 'Thứ tự nhận phần dư phải đủ 5 làn, không trùng.' };
  var kenh = {}, n = 0, bad = '';
  Object.keys(o.kenh && typeof o.kenh === 'object' ? o.kenh : {}).forEach(function(k) {
    var t = String(k).toUpperCase().replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60), v = Number(o.kenh[k]);
    if (!t) return; if (!(v >= 1 && v <= 5 && Math.floor(v) === v)) { bad = t; return; }
    if (v !== dhLanGoc_(t) && n < 60) { kenh[t] = v; n++; } });
  if (bad) return { loi: 'Làn của kênh ' + bad + ' không hợp lệ.' };
  return { pt: pt, du: du, kenh: kenh };
}
function dhLanCfg_() {
  var o = null; try { o = JSON.parse(PropertiesService.getScriptProperties().getProperty('DH_LAN_CFG') || 'null'); } catch (e) {}
  var k = o ? dhLanKiem_(o) : { loi: 1 };
  var r = k.loi ? { pt: DH_LAN_MAC.pt.slice(), du: DH_LAN_MAC.du.slice(), kenh: {}, macDinh: 1 } : { pt: k.pt, du: k.du, kenh: k.kenh, ai: String(o.ai || ''), luc: String(o.luc || '') };
  r.ten = DH_LAN_TEN.slice(1); return r;
}
function dhLanTxt_(cf) { cf = cf || dhLanCfg_(); return cf.pt.map(function(p, i) { return DH_LAN_TEN[i + 1] + ' ' + p + '%'; }).join(' · '); }
function luuLanCongSuat(token, o) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;   // chỉ chủ sở hữu (chủ dự án chốt 17/11 khuya)
  var k = dhLanKiem_(o); if (k.loi) return sach_({ ok: false, msg: k.loi });
  var cu = dhLanCfg_(), p = PropertiesService.getScriptProperties(), luc = Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'), ai = String(q.me.ten || q.me.tk || '').slice(0, 60);
  var ls = []; try { ls = JSON.parse(p.getProperty('DH_LAN_LS') || '[]') || []; } catch (e) { ls = []; }
  ls.unshift({ luc: luc, ai: ai, cu: dhLanTxt_(cu), moi: dhLanTxt_(k), du: k.du.map(function(x) { return DH_LAN_TEN[x]; }).join(' → '), kenh: Object.keys(k.kenh).map(function(t) { return t + ' → ' + DH_LAN_TEN[k.kenh[t]]; }).join(', ') });
  try { p.setProperty('DH_LAN_CFG', JSON.stringify({ pt: k.pt, du: k.du, kenh: k.kenh, ai: ai, luc: luc })); p.setProperty('DH_LAN_LS', JSON.stringify(ls.slice(0, 20))); }
  catch (e) { return sach_({ ok: false, msg: 'Không lưu được.' }); }
  ghiLog_(q.me, 'Chia làn công suất', dhLanTxt_(k).slice(0, 200), dhLanTxt_(cu).slice(0, 120), ('Dư: ' + ls[0].du + (ls[0].kenh ? ' · ' + ls[0].kenh : '')).slice(0, 120));
  return sach_({ ok: true, msg: 'Đã lưu chia làn: ' + dhLanTxt_(k) + '. Ngày dự kiến (cả trang Bán hàng) tính lại theo tỷ lệ mới.', cs: dhCongSuat_() });
}
function layLichSuLan(token) { var q = qtQuyen_(token); if (q.loi) return q.loi; var ls = []; try { ls = JSON.parse(PropertiesService.getScriptProperties().getProperty('DH_LAN_LS') || '[]') || []; } catch (e) {} return sach_({ ok: true, ls: ls }); }
function luuCongSuat(token, o) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  o = o || {};
  var sp = Math.round(Number(o.sp)); if (!(sp >= 1 && sp <= 100000)) return sach_({ ok: false, msg: 'Công suất phải từ 1 đến 100.000 sp/ngày.' });
  var cu0 = dhCongSuat_(), pcs = o.pcs == null || o.pcs === '' ? cu0.pcs : Math.round(Number(o.pcs)); if (!(pcs >= 1 && pcs <= 200000)) return sach_({ ok: false, msg: 'Công suất phải từ 1 đến 200.000 pcs/ngày.' });   // 07/12: web cũ không gửi pcs thì giữ số cũ
  var bad = '', nghi = (Array.isArray(o.nghi) ? o.nghi : []).slice(0, 200).map(function(x) {
    var d = String((x && x[0]) || '').trim(); if (!/^\d{4}-\d\d-\d\d$/.test(d) || isNaN(new Date(d + 'T00:00:00').getTime())) bad = d || '(trống)';
    return [d, String((x && x[1]) || '').replace(/^[=+\-@]+/, '').trim().slice(0, 60)];
  });
  var lam = (Array.isArray(o.lam) ? o.lam : []).slice(0, 100).map(function(d) { d = String(d || '').trim(); if (!/^\d{4}-\d\d-\d\d$/.test(d)) bad = d || '(trống)'; return d; });
  if (bad) return sach_({ ok: false, msg: 'Ngày không hợp lệ: ' + bad + ' (cần dạng năm-tháng-ngày).' });
  var gon = {}; nghi = nghi.filter(function(x) { if (gon[x[0]]) return false; gon[x[0]] = 1; return true; });
  var bpCs = o.bp && typeof o.bp === 'object' ? dhCsBP_(o.bp) : cu0.bp;   // 14/11: công suất từng bộ phận (hạn chuẩn) – web không gửi thì giữ số cũ
  try { PropertiesService.getScriptProperties().setProperty('DH_CONG_SUAT', JSON.stringify({ sp: sp, pcs: pcs, nghi: nghi, lam: lam, bp: bpCs, v: 2 })); }
  catch (e) { return sach_({ ok: false, msg: 'Không lưu được.' }); }
  ghiLog_(q.me, 'Công suất đơn hàng', pcs + ' pcs/ngày (deadline) · ' + sp + ' sp/ngày (Đóng gói)', cu0.pcs + ' pcs/ngày', nghi.length + ' ngày nghỉ, ' + lam.length + ' ngày làm bù');
  return sach_({ ok: true, msg: 'Đã lưu công suất ' + pcs + ' pcs/ngày (tính deadline), mục tiêu Đóng gói ' + sp + ' sp/ngày và ' + nghi.length + ' ngày nghỉ.', cs: dhCongSuat_() });
}

/* ===== 14/11 (chủ dự án chốt): HẠN CHUẨN từng bộ phận lùi từ deadline (học Job Card / scheduling của ERPNext) =====
   - Công suất mỗi bộ phận (chủ sở hữu sửa ở ⚙): mặc định 310 sp/ngày; Phôi chuôi 250, Phôi ngọn 350.
   - Số ngày chuẩn = làm tròn lên(SL đặt của DÒNG ÷ công suất), tối thiểu 1 (chủ dự án chọn A: theo dòng, hạn ổn định).
   - Lùi theo ngày làm việc (thứ 2 – thứ 7, trừ ngày nghỉ, cộng ngày làm bù) từ deadline: Đóng gói ← (đệm chung 2 ngày) ← Hoàn thiện;
     chuôi: Hoàn thiện ← UV ← Sơn ← Phôi chuôi; ngọn: Hoàn thiện (lượt 2) ← Làm đầu ← Hoàn thiện (lượt 1, chỉ tính thời gian) ← Taro ← Phôi ngọn.
     Hoàn thiện chỉ 1 hạn = hạn giao Đóng gói (chủ dự án đồng ý).
   - Mức: hẹn ≤ hạn chuẩn: ổn; trễ ≤ 2 ngày làm (ăn vào đệm): 'vang'; trễ hơn: 'do'; hẹn sau deadline: 'dd' (đỏ đậm).
     Chưa hẹn: chỉ xét bộ phận đầu tiên chưa xong của mỗi nhánh – quá hạn chuẩn thì xếp mức theo hôm nay; còn ≤ 2 ngày làm: 'sap'.
   - Không xét: dòng đã đủ, không deadline, trễ deadline quá 30 ngày (đã có thẻ riêng), phụ kiện / nối. Chỉ cảnh báo, không chặn. */
var DH_HC_DEM = 2, DH_HC_TRE_MAX = 30;
var DH_HC_BP = [['PHOI_C', 'Phôi chuôi', 250], ['PHOI_N', 'Phôi ngọn', 350], ['SON', 'Sơn', 310], ['TARO', 'Taro', 310], ['UV', 'UV', 310], ['HT', 'Hoàn thiện', 310], ['TIP', 'Làm đầu', 310], ['DG', 'Đóng gói', 310]];
function dhCsBP_(v) { var o = {}; v = v && typeof v === 'object' ? v : {}; DH_HC_BP.forEach(function(b) { var n = Math.round(Number(v[b[0]])); o[b[0]] = n >= 1 && n <= 100000 ? n : b[2]; }); return o; }
function dhNgayLamFn_(cs) {   // -> hàm(d 'yyyy-mm-dd') true nếu là ngày làm
  var nghi = {}, lam = {}; (cs.nghi || []).forEach(function(x) { nghi[x[0]] = 1; }); (cs.lam || []).forEach(function(x) { lam[x] = 1; });
  return function(d) { if (lam[d]) return true; return new Date(d + 'T12:00:00Z').getUTCDay() !== 0 && !nghi[d]; };
}
function dhLuiNgayLam_(d, n, laLam) { var x = d, k = n, an = 0; while (k > 0 && an++ < 800) { x = dhCongNgay_(x, -1); if (laLam(x)) k--; } return x; }
function dhSoNgayLam_(a, b, laLam) { if (b <= a) return 0; var x = a, n = 0, an = 0; while (x < b && an++ < 800) { x = dhCongNgay_(x, 1); if (laLam(x)) n++; } return n; }   // số ngày làm trong (a, b]
/* o: dòng đơn (sl, thieu, dl, qua, hen, p2, btp, pl). Trả { BP: { h: hạn chuẩn, n: số ngày chuẩn, m: mức | '', hen, tre: ngày làm trễ } } hoặc null */
function dhHanChuan_(o, cs, hn, laLam) {
  var dl = (o && (o.dl || dhDlNgam_(o))) || ''; if (!o || !(o.thieu > 0) || !dl || !(o.sl > 0) || o.phu || o.dung) return null;   // 17/11: mã TẠM DỪNG không có hạn chuẩn bộ phận
  var loai = (o.pl && o.pl.loai) || ''; if (loai === 'PK' || loai === 'NOI') return null;
  var r = o.btp || [], co = function(k) { return r.indexOf(k) >= 0; }; if (!r.length) return null;
  laLam = laLam || dhNgayLamFn_(cs);
  if (Math.round((new Date(hn + 'T12:00:00Z') - new Date(dl + 'T12:00:00Z')) / 864e5) > DH_HC_TRE_MAX) return null;   // trễ quá 30 ngày lịch (như web): chờ kênh đặt hạn mới
  var C = (cs && cs.bp) || dhCsBP_(null), sl = Number(o.sl) || 0, so = function(k) { return Math.max(1, Math.ceil(sl / (C[k] || 310))); };
  var mot = loai === 'GAY1K' || (!co('TARO') && co('SON') && co('TIP'));   // 15/11: gậy 1 khúc – 1 luồng Phôi → Sơn → UV → HT → Làm đầu
  var laNgon = !mot && (co('TARO') || co('TIP')), laChuoi = !mot && (co('SON') || co('UV') || !laNgon), hai = laNgon && laChuoi && co('PHOI');
  var out = {}, dat = function(k, h, n) { if (!out[k] || h < out[k].h) out[k] = { h: h, n: n }; };
  var dg = dl, cuoi = dg;   // mốc giao của bộ phận cuối luồng trước Đóng gói
  if (co('DG')) { dat('DG', dg, so('DG')); cuoi = dhLuiNgayLam_(dg, so('DG') + DH_HC_DEM, laLam); }
  var chuoi = function(ds, phoiK) { var moc = cuoi, truoc = null;
    ds.forEach(function(k) { var kk = k === 'HT1' ? 'HT' : k; if (!co(kk === 'PHOI_C' || kk === 'PHOI_N' ? 'PHOI' : kk)) return;
      if (truoc) moc = dhLuiNgayLam_(moc, so(truoc), laLam);
      if (k !== 'HT1') { var ten = (k === 'PHOI_C' || k === 'PHOI_N') ? (hai ? k : 'PHOI') : k; dat(ten, moc, so(k)); }
      truoc = kk === 'HT' ? 'HT' : k; });
  };
  if (mot) chuoi(['TIP', 'HT', 'UV', 'SON', 'PHOI_C']);
  if (laChuoi) chuoi(['HT', 'UV', 'SON', 'PHOI_C']);
  if (laNgon) chuoi(['HT', 'TIP', 'HT1', 'TARO', 'PHOI_N']);
  /* mức cảnh báo */
  var qua = o.qua || {}, hen = o.hen || {}, P2 = o.p2 || null, xong = function(k) {
    if (k === 'PHOI_C') return P2 ? (P2.c != null && P2.c >= sl) : (Number(qua.PHOI) || 0) >= sl;
    if (k === 'PHOI_N') return P2 ? (P2.n != null && P2.n >= sl) : (Number(qua.PHOI) || 0) >= sl;
    return (Number(qua[k]) || 0) >= sl; };
  var henK = function(k) { if (k === 'PHOI_C') return (P2 && P2.hc) || hen.PHOI || ''; if (k === 'PHOI_N') return (P2 && P2.hn) || hen.PHOI || ''; return hen[k] || ''; };
  var muc = function(x, ngay) { if (ngay <= x.h) return ''; if (ngay > dl) return 'dd'; return dhSoNgayLam_(x.h, ngay, laLam) <= DH_HC_DEM ? 'vang' : 'do'; };
  var dau = {}, oDang = o.dn && o.dn.o ? dhKs_(o.dn.o)[0] : '', thuDang = oDang && DH_BP_TEN[oDang] ? dhBThuTu_(oDang) : -1;   // bộ phận đầu tiên chưa xong của mỗi nhánh (để cảnh báo "chưa hẹn"); hàng đang ở bộ phận nào thì các bộ phận trước coi như đã qua
  var daQua = function(k) { return thuDang >= 0 && dhBThuTu_(k.indexOf('PHOI') === 0 ? 'PHOI' : k) < thuDang; };
  [hai ? 'PHOI_C' : 'PHOI', 'SON', 'UV', 'HT', 'DG'].concat([hai ? 'PHOI_N' : 'PHOI', 'TARO', 'TIP', 'HT', 'DG']).reduce(function(st, k, i) {
    if (i === 5) st.tim = true; if (st.tim && out[k] && !xong(k) && !daQua(k)) { dau[k] = 1; st.tim = false; } return st; }, { tim: true });
  Object.keys(out).forEach(function(k) { var x = out[k]; x.m = ''; if (xong(k)) { x.xong = 1; return; }
    var h = henK(k); x.hen = h;
    if (h) { x.m = muc(x, h); if (x.m) x.tre = Math.max(1, dhSoNgayLam_(x.h, h, laLam)); }
    else if (dau[k]) { if (hn > x.h) { x.m = muc(x, hn); x.tre = Math.max(1, dhSoNgayLam_(x.h, hn, laLam)); x.chua = 1; } else if (dhSoNgayLam_(hn, x.h, laLam) <= DH_HC_DEM) { x.m = 'sap'; x.chua = 1; } }
  });
  return out;
}
/* 14/11 (chủ dự án + quan-ly-van-hanh): công suất Đóng gói THỰC ĐO = trung vị 10 ngày làm gần nhất có sản lượng > 0 (bỏ hôm nay);
   dưới 5 ngày số -> null (web dùng công suất ở ⚙). Nhớ tạm 3 giờ. */
function dhCsDo_(cs) {
  var c = null; try { c = CacheService.getScriptCache(); var v = c.get('DH_CS_DO'); if (v) return JSON.parse(v); } catch (e) {}
  var hn = homNayVN_(), laLam = dhNgayLamFn_(cs), dg = dhDongGoiNgay_(dhCongNgay_(hn, -40), dhCongNgay_(hn, -1)).ngay || {};
  var a = Object.keys(dg).filter(function(d) { return laLam(d) && dg[d] > 0; }).sort().slice(-10).map(function(d) { return dg[d]; }).sort(function(x, y) { return x - y; });
  var kq = a.length >= 5 ? { sp: Math.round(a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2), n: a.length } : null;
  try { if (c) c.put('DH_CS_DO', JSON.stringify(kq), 10800); } catch (e2) {}
  return kq;
}
/* đơn lẻ (Web lẻ, POD) không ghi deadline: hạn ngầm = ngày đặt + 7 / 10 / 15 ngày làm (thường / POD / custom) (chỉ để xếp lịch / hạn chuẩn) */
var DH_HAN_LE_ = { 'WEB LẺ ĐƠN THƯỜNG': 7, 'WEB LẺ CUSTOM': 15 }, DH_HAN_POD_ = 10, DH_LL_ = null;   // 16/11 tối (chủ dự án): hạn cuối theo kênh, NGÀY LÀM VIỆC (mốc sớm 5 / 7 / 12 chỉ cảnh báo trên web)
function dhCongNgayLam_(d, n) { if (!DH_LL_) DH_LL_ = dhNgayLamFn_(dhCongSuat_()); var x = d, k = n, an = 0; while (k > 0 && an++ < 800) { x = dhCongNgay_(x, 1); if (DH_LL_(x)) k--; } return x; }
function dhDlNgam_(o) { var t = String((o && o.tab) || '').toUpperCase().trim(), n = DH_HAN_LE_[t] || (/^POD/.test(t) ? DH_HAN_POD_ : 0); return o && !o.dl && o.ngayDat && n ? dhCongNgayLam_(o.ngayDat, n) : ''; }
function dhGanHanChuan_(ds, cs) { var hn = homNayVN_(), laLam = dhNgayLamFn_(cs); (ds || []).forEach(function(x) { var h = dhHanChuan_(x, cs, hn, laLam); if (h) x.hc = h; }); }
var DH_HC_TEN = { PHOI: 'Phôi', PHOI_C: 'Phôi chuôi', PHOI_N: 'Phôi ngọn', SON: 'Sơn', TARO: 'Taro', UV: 'UV', HT: 'Hoàn thiện', TIP: 'Làm đầu', DG: 'Đóng gói' };
var DH_HC_THU = ['PHOI', 'PHOI_C', 'PHOI_N', 'SON', 'TARO', 'UV', 'HT', 'TIP', 'DG'];
function dhBam_(t) { var h = 5381; t = String(t); for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }
/* Email 8h: chỉ dòng MỚI đỏ / đỏ đậm hoặc vừa đổi (mức / hẹn / hạn) so với lần gửi trước; gom theo bộ phận. Nhớ trạng thái ở thuộc tính DH_HC_TRUOC. */
function dhHanChuanEmail_(ds, cs, e, so, thu) {
  var hn = homNayVN_(), laLam = dhNgayLamFn_(cs), p = PropertiesService.getScriptProperties(), truoc = {}, nay = {}, nhom = {}, tong = {};
  try { (p.getProperty('DH_HC_TRUOC') || '').split(',').forEach(function(x) { var i = x.indexOf(':'); if (i > 0) truoc[x.slice(0, i)] = x.slice(i + 1); }); } catch (eP) {}
  (ds || []).forEach(function(o) { var h = o.hc || dhHanChuan_(o, cs, hn, laLam); if (!h) return;
    Object.keys(h).forEach(function(k) { var x = h[k]; if (x.m !== 'do' && x.m !== 'dd') return;
      tong[k] = (tong[k] || 0) + 1;
      var id = dhBam_(dhKhoaDong_(o) + '|' + k), v = x.m + (x.hen || '-').replace(/-/g, '').slice(4) + x.h.replace(/-/g, '').slice(4); nay[id] = v;
      if (truoc[id] === v) return;
      (nhom[k] = nhom[k] || []).push({ o: o, x: x, moi: !truoc[id] }); }); });
  if (!thu) { var ids = Object.keys(nay).slice(0, 600); try { p.setProperty('DH_HC_TRUOC', ids.map(function(i) { return i + ':' + nay[i]; }).join(',')); } catch (eS) {} }
  var ks = DH_HC_THU.filter(function(k) { return tong[k]; }), ng = function(x) { return x ? x.slice(8, 10) + '/' + x.slice(5, 7) : '–'; };
  var h = '<div style="font-size:12px;font-weight:600;color:#b42a25;border-left:3px solid #c0302b;padding-left:8px;margin:14px 0 6px">HẠN CHUẨN BỘ PHẬN – dòng mới đỏ / vừa đổi</div>';
  if (!ks.length) return h + '<div style="font-size:12.5px;color:#5b6670">Không bộ phận nào trễ hạn chuẩn quá đệm 2 ngày.</div>';
  h += '<div style="font-size:11.5px;color:#5b6670;margin-bottom:4px">Hạn chuẩn = lùi từ deadline theo công suất từng bộ phận (đệm 2 ngày trước Đóng gói). Đỏ = hẹn / hôm nay trễ hạn chuẩn quá 2 ngày làm; <b>đỏ đậm</b> = trễ cả deadline. Đang đỏ: ' +
    ks.map(function(k) { return e(DH_HC_TEN[k]) + ' ' + tong[k]; }).join(' · ') + '.</div>';
  ks.forEach(function(k) { var a = nhom[k] || []; if (!a.length) return;
    a.sort(function(u, v) { return (u.x.m === 'dd' ? 0 : 1) - (v.x.m === 'dd' ? 0 : 1) || (u.x.h < v.x.h ? -1 : 1); });
    h += '<div style="font-size:12px;font-weight:600;margin:8px 0 2px">' + e(DH_HC_TEN[k]) + ' · ' + a.length + ' dòng mới / đổi</div><table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="color:#5b6670;font-size:10.5px"><td style="padding:3px">Mã đơn</td><td>Sản phẩm</td><td style="text-align:right">SL</td><td style="text-align:right">Hạn chuẩn</td><td style="text-align:right">Hẹn</td><td style="text-align:right">Deadline</td><td style="text-align:right;padding-right:4px">Mức</td></tr>' +
      a.slice(0, 15).map(function(y) { var dd = y.x.m === 'dd';
        return '<tr style="border-top:1px solid #e1e7e6"><td style="padding:4px 3px;font-weight:600">' + e(y.o.maDon || '') + (y.moi ? '' : ' <span style="color:#889;font-weight:400">(đổi)</span>') + '</td><td>' + e(String(y.o.ten || '').slice(0, 40)) + '</td><td style="text-align:right">' + so(y.o.sl) + '</td><td style="text-align:right">' + ng(y.x.h) + '</td><td style="text-align:right">' + (y.x.hen ? ng(y.x.hen) : 'chưa hẹn') + '</td><td style="text-align:right">' + ng(y.o.dl) + '</td><td style="text-align:right;padding-right:4px;font-weight:600;color:' + (dd ? '#7a1010' : '#c0302b') + '">' + (dd ? 'Đỏ đậm' : 'Đỏ') + ' +' + (y.x.tre || 0) + 'n</td></tr>'; }).join('') +
      (a.length > 15 ? '<tr><td colspan="7" style="color:#5b6670;padding:4px 3px">… và ' + (a.length - 15) + ' dòng nữa – xem trên web.</td></tr>' : '') + '</table>'; });
  return h;
}

/* ===== 07/11 (chủ dự án): đơn xong được chép CẢ ĐƠN sang tab HT-<năm> rồi xóa khỏi tab kênh; có khi chuyển khi còn thiếu (giao thiếu / hủy).
   Lúc chụp 9h: dòng có ở bản chụp trước, nay không còn ở tab kênh mà có ở tab HT (cùng mã đơn + tên) -> thêm vào bản chụp hôm nay
   [khóa cũ, SL, còn thiếu ghi ở HT, giao, deadline, 'daGiao', 1]: sản lượng = thiếu hôm trước − thiếu ghi ở HT; phần thiếu ghi ở HT = giao thiếu, không tính "mất".
   Tab HT chỉ đọc lúc chụp (1 lần / ngày), không đọc khi mở web. Sự kiện lưu ở sheet ẩn DonHangHoanThien để báo cáo "đã hoàn thiện". */
var DH_HT = 'DonHangHoanThien', DH_HT_COT = ['Ngay', 'TuNgay', 'MaDon', 'Ten', 'Kenh', 'NguoiDat', 'SL', 'ThieuTruoc', 'ThieuHT', 'Deadline', 'DungHan', 'NgayDat'];
/* (quan-ly-van-hanh) DungHan: 'dung' = đủ hàng + đúng hạn (OTIF), 'tre' = đủ nhưng trễ, 'giaoThieu' = chuyển khi còn thiếu (không tính OTIF);
   đúng hạn so với ngày CUỐI CÙNG còn thấy đơn ở tab kênh (cho lệch 1 lần chụp vì 9h hôm sau mới phát hiện) */
function dhDocHT_() {   // -> { 'maDon|ten': {thieu, sl, dl, nguoiDat} } từ tab HT năm nay + năm trước
  var ss = SpreadsheetApp.openById(DH_SHEET_ID), nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), m = {};
  ss.getSheets().forEach(function(sh) {
    var ten = String(sh.getName()).trim(), y = Number((ten.match(/(\d{4})$/) || [])[1]);
    if (!DH_TAB_HT.test(ten) || (y !== nam && y !== nam - 1)) return;
    DH_NAM_CD_ = 1; var rr; try { rr = dhDocTab_(sh, ten, y); } finally { DH_NAM_CD_ = 0; }   // 16/11 rà soát: đọc theo năm của tab (trước dùng năm nay)
    rr.forEach(function(o) { var k = dhKhoaDong_(o).split('|').slice(0, 2).join('|'); if (!m[k]) m[k] = { thieu: o.thieu, sl: o.sl, dl: o.dl || '', nguoiDat: o.nguoiDat || '', ngayDat: o.ngayDat || '' }; });
  });
  return m;
}
function dhTimChuyenHT_(rowsNay, hom) {
  /* xét 3 bản chụp gần nhất trước hôm nay: dòng xóa khỏi tab kênh mà hôm đó chưa chép sang HT vẫn được nhận khi HT có (quan-ly-van-hanh: "để treo, đối chiếu lại") */
  var ch = dhDocChup_(), ds = Object.keys(ch).filter(function(x) { return x < hom; }).sort().slice(-3);
  if (!ds.length) return { dong: [], su: [] };
  var co = {}, daHT = {}, cuoi = {};
  rowsNay.forEach(function(r) { co[r[0]] = 1; });
  ds.forEach(function(d) { ch[d].forEach(function(r) { if (r[6] === 1) daHT[r[0]] = 1; else cuoi[r[0]] = { r: r, d: d }; }); });   // lần cuối còn thấy ở tab kênh
  var mat = Object.keys(cuoi).filter(function(k) { return !co[k] && !daHT[k]; });
  if (!mat.length) return { dong: [], su: [] };
  var ht = dhDocHT_(), dong = [], su = [];
  mat.forEach(function(k) {
    var r = cuoi[k].r, tu = cuoi[k].d, a = String(k).replace(/#\d+$/, '').split('|'), h = ht[a[0] + '|' + a[1]]; if (!h) return;
    var t = Math.max(0, Math.min(Number(h.thieu) || 0, Number(r[1]) || 0)), t0 = Number(r[2]) || 0, dl = r[4] || h.dl || '';
    dong.push([k, r[1], t, r[3] || 0, dl, 'daGiao', 1, t0]);   // cột 8: còn thiếu lần cuối thấy ở tab kênh (khi lần cuối không phải bản chụp liền trước)
    su.push([hom, tu, a[0], a[1], DH_NHAN_TAB[a[2]] || a[2], h.nguoiDat, Number(r[1]) || 0, t0, t, dl, t > 0 ? 'giaoThieu' : (!dl ? '' : (tu <= dl ? 'dung' : 'tre')), h.ngayDat || '']);
  });
  return { dong: dong, su: su };
}
function dhGhiHoanThien_(su) {
  if (!su || !su.length) return 0;
  khoa_();
  var sh = ss_().getSheetByName(DH_HT);
  if (!sh) { sh = ss_().insertSheet(DH_HT); sh.getRange(1, 1, 1, DH_HT_COT.length).setValues([DH_HT_COT]).setFontWeight('bold'); sh.setFrozenRows(1); try { sh.hideSheet(); } catch (e) {} }
  if (sh.getLastRow() >= 2 && sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().some(function(r) { return String(r[0]) === su[0][0]; })) return 0;   // ngày này đã ghi
  sh.getRange(sh.getLastRow() + 1, 1, su.length, DH_HT_COT.length).setNumberFormat('@').setValues(su.map(function(r) { return r.map(function(x) { return String(x == null ? '' : x).replace(/^[=+\-@]/, "'$&"); }); }));
  return su.length;
}
function dhDocHoanThien_() {   // -> [[ngay, tuNgay, maDon, ten, kenh, nguoiDat, sl, thieuTruoc, thieuHT, dl, dungHan, ngayDat]] 400 ngày gần nhất
  var sh = ss_().getSheetByName(DH_HT); if (!sh || sh.getLastRow() < 2) return [];
  var moc = Utilities.formatDate(new Date(Date.now() - 400 * 864e5), TZ_VN, 'yyyy-MM-dd');
  return sh.getRange(2, 1, sh.getLastRow() - 1, DH_HT_COT.length).getDisplayValues().filter(function(r) { return String(r[0]) >= moc; }).map(function(r) {
    return [r[0], r[1], String(r[2]).replace(/^'/, ''), String(r[3]).replace(/^'/, ''), r[4], String(r[5]).replace(/^'/, ''), Number(r[6]) || 0, Number(r[7]) || 0, Number(r[8]) || 0, r[9], r[10], r[11] || ''];
  });
}

/* ===== 07/11 (chủ dự án): đơn đã hoàn thiện đọc TRỰC TIẾP từ tab HT-<năm> (không phụ thuộc bản chụp) – cho báo cáo 3 tháng =====
   Tab HT không có ngày xong -> tháng tính theo HẠN (hạn mới HT nếu có, không thì deadline). Kênh: cột "Kênh" > dòng tiêu đề nhóm kênh
   > mã đơn còn ở tab kênh / bản chụp / sự kiện hoàn thiện > "Chưa xác định" (chủ dự án 07/11). Nhớ tạm 10 phút. */
function dhCacheLay_(k) { try { var c = CacheService.getScriptCache(), n = Number(c.get(k + '_n') || 0); if (!n) return null; var ks = []; for (var i = 0; i < n; i++) ks.push(k + '_' + i); var a = c.getAll(ks), s = ''; for (var j = 0; j < n; j++) { if (a[k + '_' + j] == null) return null; s += a[k + '_' + j]; } return JSON.parse(s); } catch (e) { return null; } }
function dhCacheGhi_(k, o, giay) { try { var s = JSON.stringify(o), p = {}, m = 0; for (var x = 0; x < s.length; x += 30000) p[k + '_' + (m++)] = s.slice(x, x + 30000); p[k + '_n'] = String(m); CacheService.getScriptCache().putAll(p, giay); } catch (e) {} }
function layDonHoanThien(token, lamMoi) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;   // 14/11: tab Hoàn thiện nằm trong Đơn hàng -> mở cùng quyền
  /* 08/11 tăng tốc: gửi gọn dạng bảng, chỉ các cột web dùng (1,7 MB → ~0,3 MB). Trình duyệt mở lại bằng dhHTMo. */
  /* 15/11 chiều: thêm ngayDat + loại / chất liệu chuôi, ngọn (pl) cho Dự báo đơn tháng tới (web dbDuLieu) */
  var H = dhHTTrucTiep_(lamMoi), cot = ['maDon', 'kenh', 'tab', 'nguoiDat', 'dl', 'hanMoi', 'thang', 'sl', 'thieu', 'ngayDat', 'loai', 'vlC', 'vlN', 'dong', 'kieu', 'chuoi', 'ngon', 'tip', 'ren', 'hong'], o = {};   // 29/11: + dòng / kiểu / mã chuôi, ngọn, tip, ren + hỏng làm bù ("PHOI:2;SON:1") cho tab Kế hoạch vật tư
  Object.keys(H).forEach(function(k) { if (k !== 'don') o[k] = H[k]; });
  if (H.don) { o.donC = cot; o.donH = H.don.map(function(d) { return cot.map(function(c) { var v = /^(loai|vlC|vlN|dong|kieu|chuoi|ngon|tip|ren)$/.test(c) ? (d.pl || {})[c] : c === 'hong' ? Object.keys(d.hong || {}).filter(function(k) { return d.hong[k] > 0; }).map(function(k) { return k + ':' + d.hong[k]; }).join(';') : d[c]; return v === undefined || v === null ? '' : v; }); }); }
  return sach_(o);
}
function dhHTTrucTiep_(lamMoi) {
  var K = 'DH_HT_v3', kq = lamMoi ? null : dhCacheLay_(K);
  if (kq) return kq;
  var ss, nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), rows = [], tabs = [];
  try { ss = SpreadsheetApp.openById(DH_SHEET_ID); } catch (e) { return { ok: false, msg: 'Không mở được Sheet đơn hàng: ' + (e && e.message || e) }; }
  ss.getSheets().forEach(function(sh) {
    var ten = String(sh.getName()).trim(), y = Number((ten.match(/(\d{4})$/) || [])[1]);
    if (!DH_TAB_HT.test(ten) || (y !== nam && y !== nam - 1)) return;
    tabs.push(ten); DH_NAM_CD_ = 1; try { rows = rows.concat(dhDocTab_(sh, ten, y)); } finally { DH_NAM_CD_ = 0; }
  });
  var tabMa = {}, d = null;   // mã đơn -> tab kênh
  try { d = dhDocDon_(false); d.don.forEach(function(o) { if (o.maDon && !tabMa[o.maDon]) tabMa[o.maDon] = o.tab; }); } catch (e) {}
  try { var ch = dhDocChup_(); Object.keys(ch).forEach(function(x) { ch[x].forEach(function(r) { var a = String(r[0]).split('|'); if (a[0] && a[2] && !tabMa[a[0]]) tabMa[a[0]] = a[2]; }); }); } catch (e) {}
  try { dhDocHoanThien_().forEach(function(r) { if (r[2] && !tabMa[r[2]]) { for (var t in DH_NHAN_TAB) if (DH_NHAN_TAB[t] === r[4]) tabMa[r[2]] = t; } }); } catch (e) {}
  plNapThem_();
  var sua = {}; docAnToan_(PL_SHEET).forEach(function(r) { if (r.TenChuan) sua[String(r.TenChuan)] = r; });
  /* 07/11 (chủ dự án): tab HT không có cột kênh -> suy kênh theo TIỀN TỐ mã đơn (người đặt): luật cố định + kênh chiếm đa số của cùng tiền tố ở tab kênh / đơn HT đã biết kênh */
  var demTT = {}, dem = function(nd, tab) { nd = String(nd || '').trim().toUpperCase(); if (!nd || !tab) return; var x = demTT[nd] || (demTT[nd] = {}); x[tab] = (x[tab] || 0) + 1; };
  try { d && d.don.forEach(function(o) { dem(o.nguoiDat, o.tab); }); } catch (e) {}
  rows.forEach(function(o) { dem(o.nguoiDat, o.kenhCot || o.kenhNhom || tabMa[o.maDon]); });
  var tienTo = function(o) {
    var nd = String(o.nguoiDat || '').trim().toUpperCase(), ma = String(o.maDon || '').toUpperCase();
    if (/^#?KHO\b/.test(ma) || /\bKHO\b/.test(nd)) return 'KHO';   // KHO, EVO KHO, ĐƠN SX TRẢ KHO
    if (/ECOM/.test(nd) || /ECOM/.test(ma)) return 'POD-ECOMSTONE';
    if (/^POD/.test(nd)) return 'POD-A.BÁCH';
    var x = demTT[nd]; if (!x) return '';
    var ks = Object.keys(x).sort(function(a, b) { return x[b] - x[a]; }), tong = ks.reduce(function(s, k) { return s + x[k]; }, 0);
    return x[ks[0]] / tong >= 0.6 ? ks[0] : '';
  };
  var nguon = { cot: 0, nhom: 0, ma: 0, tienTo: 0, khong: 0 }, pc = {};
  var don = rows.map(function(o) {
    var tab = o.kenhCot || o.kenhNhom || tabMa[o.maDon] || '', n = o.kenhCot ? 'cot' : o.kenhNhom ? 'nhom' : tab ? 'ma' : 'khong';
    if (!tab) { tab = tienTo(o); if (tab) n = 'tienTo'; }
    nguon[n]++;
    var tc = plChuan_(o.ten), p = pc[tc] || (pc[tc] = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + tc]));
    return { maDon: o.maDon, ten: o.ten, tab: tab || 'KHONG_RO', kenh: tab ? (DH_NHAN_TAB[tab] || tab) : 'Chưa xác định', nguoiDat: o.nguoiDat || '', ngayDat: o.ngayDat || '',
      dl: o.dl || '', hanMoi: o.hanMoi || '', thang: String(o.hanMoi || o.dl || '').slice(0, 7), sl: o.sl, thieu: o.thieu, daTra: o.daTra || 0, htTab: o.tab,
      pl: { loai: p.loai, kieu: p.kieu, vlC: p.vlC, vlN: p.vlN, tin: p.tin, dong: p.dong, chuoi: p.chuoi, ngon: p.ngon, tip: p.tip, ren: p.ren }, hong: o.hong || {} };   // 29/11: + mã chuôi / ngọn / tip / ren + hỏng (Kế hoạch vật tư)
  });
  kq = { ok: true, luc: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'), tabs: tabs, don: don, nguon: nguon };
  dhCacheGhi_(K, kq, 600);
  return kq;
}

/* ===== 07/11: sản lượng Đóng gói theo ngày từ NHẬT KÝ KPI (dữ liệu trực tiếp, đủ 3 tháng) – bước xuất của xưởng Đóng gói như tab Quy trình ===== */
var DH_DG_MD = /DONG GOI THANH PHAM|DONG DON LE (GAY|NGON|CUSTOM|COMBO)/;
function dhMaDongGoi_() {
  var cds = doc_('CongDoan'), qt = qtDocQT_(cds.filter(function(c) { return String(c.TrangThai).trim() !== 'Ngừng'; }));
  if (qt.xuat && qt.xuat.DG && qt.xuat.DG.length) return qt.xuat.DG.slice();
  return cds.filter(function(c) { return String(c.MaXuong) === 'DG' && DH_DG_MD.test(plChuan_(c.TenCD)); }).map(function(c) { return String(c.MaCD); });
}
function dhDongGoiNgay_(tu, den) {   // -> { ma: [...], ngay: { 'yyyy-mm-dd': sp } }
  var ma = dhMaDongGoi_(), co = {}, out = {}; ma.forEach(function(m) { co[m] = 1; });
  doc_('NhatKySanXuat').forEach(function(r) {
    if (!co[String(r.MaCD)] || String(r.TrangThai).trim() === 'Từ chối') return;
    var ng = ngayVN_(r.Ngay); if (ng < tu || ng > den) return;
    var sl = Number(r.SoLuongLamRa) || 0; if (sl > 0) out[ng] = (out[ng] || 0) + sl;
  });
  return { ma: ma, ngay: out };
}
/* 07/11 (chủ dự án: "phải có biểu đồ sản lượng của từng xưởng"): sản lượng ngày của MỌI xưởng = tổng ở bước xuất của xưởng (tab Quy trình → Sửa quy trình).
   Xưởng chưa khai bước xuất: In UV = In và phủ bóng + Phủ bóng bề mặt gậy; Hoàn thiện = Tổ check hàng (chủ dự án duyệt đề xuất của Claude 07/11); Đóng gói = như dhMaDongGoi_. */
var DH_XUONG_TT = ['PHOICB', 'PHOITHO', 'CNC', 'NGONTARO', 'NGONTIP', 'SON', 'INUV', 'HT', 'DG'];   // theo dòng chảy Phôi → Đóng gói
var DH_XUAT_MAC_DINH = { INUV: ['IN-BONG', 'BONG'], HT: ['HT-CHECK'] };
function dhSanLuongXuong_(tu, den) {   // -> { X: { ten, ma: [...], ngay: { 'yyyy-mm-dd': sl }, macDinh } }
  var cds = doc_('CongDoan'), dung = cds.filter(function(c) { return String(c.TrangThai).trim() !== 'Ngừng'; }), qt = qtDocQT_(dung), co = {}, out = {};
  var ten = {}; docAnToan_('PhongBan').forEach(function(r) { ten[String(r.MaXuong)] = String(r.TenXuong || r.MaXuong); });
  var coCD = {}, tenCD = {}; dung.forEach(function(c) { coCD[String(c.MaCD)] = String(c.MaXuong); tenCD[String(c.MaCD)] = String(c.TenCD || c.MaCD); });
  DH_XUONG_TT.forEach(function(X) {
    var ma = X === 'DG' ? dhMaDongGoi_() : ((qt.xuat && qt.xuat[X] && qt.xuat[X].length) ? qt.xuat[X].slice() : null), macDinh = false;
    if (!ma) { ma = (DH_XUAT_MAC_DINH[X] || []).filter(function(m) { return coCD[m] === X; }); macDinh = ma.length > 0; }
    out[X] = { ten: ten[X] || X, ma: ma, ngay: {}, buoc: {}, tenCD: {}, macDinh: macDinh, luot: (qt.luot && qt.luot[X]) || 1 };   // 08/11: luot = số lần ghi mỗi khúc (Sơn: mỗi lớp 1 lần) -> sản lượng = tổng ÷ luot; buoc giữ số ghi thật
    ma.forEach(function(m) { out[X].tenCD[m] = tenCD[m] || m; });
    ma.forEach(function(m) { (co[m] = co[m] || []).push(X); });
  });
  doc_('NhatKySanXuat').forEach(function(r) {
    var xs = co[String(r.MaCD)]; if (!xs || String(r.TrangThai).trim() === 'Từ chối') return;
    var ng = ngayVN_(r.Ngay); if (ng < tu || ng > den) return;
    var sl = Number(r.SoLuongLamRa) || 0, m = String(r.MaCD); if (sl > 0) xs.forEach(function(X) { out[X].ngay[ng] = (out[X].ngay[ng] || 0) + sl / out[X].luot; var b = out[X].buoc[m] || (out[X].buoc[m] = {}); b[ng] = (b[ng] || 0) + sl; });   // từng bước: để thấy xưởng nào đang cộng nhiều loại hàng
  });
  return out;
}
function layDongGoiNgay(token, soNgay) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;   // 14/11: mục Đóng gói trong Đơn hàng -> mở cùng quyền
  soNgay = Math.max(7, Math.min(200, Number(soNgay) || 100));
  var den = homNayVN_(), d0 = new Date(den + 'T12:00:00Z'); d0.setUTCDate(d0.getUTCDate() - soNgay + 1);
  var tu = Utilities.formatDate(d0, 'GMT', 'yyyy-MM-dd'), xu = dhSanLuongXuong_(tu, den);
  return sach_({ ok: true, ma: xu.DG.ma, ngay: xu.DG.ngay, xuong: xu, thuTu: DH_XUONG_TT, tu: tu, den: den });
}

/* ===== 07/11 (chủ dự án: "email báo cáo tự động – chỉ gửi cho tôi", 8h sáng T2–T7, học cách trình bày của ORDER·FLOW) =====
   Gửi tới email tài khoản chạy web (chủ sở hữu, không ghi cứng địa chỉ). Bỏ qua chủ nhật + ngày lễ (lịch công suất). Lịch tự cài khi chủ sở hữu mở tab. */
var DH_EMAIL_HAM = 'EMAIL_DON_HANG_8H';
function dhEmailTT_() { try { var p = PropertiesService.getScriptProperties(); return { bat: p.getProperty('DH_EMAIL_TAT') !== '1', lan: p.getProperty('DH_EMAIL_LAN') || '' }; } catch (e) { return { bat: true, lan: '' }; } }
function dhCaiEmail_() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('DH_EMAIL_TAT') === '1' || p.getProperty('DH_EMAIL_CAI') === '1') return;
  if (!ScriptApp.getProjectTriggers().some(function(t) { return t.getHandlerFunction() === DH_EMAIL_HAM; }))
    ScriptApp.newTrigger(DH_EMAIL_HAM).timeBased().atHour(8).everyDays(1).inTimezone(TZ_VN).create();
  p.setProperty('DH_EMAIL_CAI', '1');
}
function batTatEmailDonHang(token, bat) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  var p = PropertiesService.getScriptProperties();
  if (bat) { p.deleteProperty('DH_EMAIL_TAT'); p.deleteProperty('DH_EMAIL_CAI'); try { dhCaiEmail_(); } catch (e) { return sach_({ ok: false, msg: 'Không cài được lịch gửi: ' + (e && e.message || e) }); } }
  else { p.setProperty('DH_EMAIL_TAT', '1'); try { ScriptApp.getProjectTriggers().forEach(function(t) { if (t.getHandlerFunction() === DH_EMAIL_HAM) ScriptApp.deleteTrigger(t); }); } catch (e) {} }
  ghiLog_(q.me, 'Email đơn hàng 8h', bat ? 'bật' : 'tắt', '', '');
  return sach_({ ok: true, msg: bat ? 'Đã bật email 8h sáng thứ 2 – thứ 7.' : 'Đã tắt email 8h.', email: dhEmailTT_() });
}
function guiThuEmailDonHang(token) {
  var q = qtQuyen_(token); if (q.loi) return q.loi;
  try { var to = dhGuiEmail_(true); return sach_({ ok: true, msg: 'Đã gửi thử tới ' + to + '.' }); }
  catch (e) { return sach_({ ok: false, msg: 'Không gửi được: ' + (e && e.message || e) }); }
}
function EMAIL_DON_HANG_8H(e) {
  if (!noiBo_(e)) return chanWeb_('EMAIL_DON_HANG_8H');
  try { dhGuiEmail_(false); } catch (x) { try { ghiLog_({ tk: 'HE_THONG', ten: 'Hệ thống' }, 'Email đơn hàng lỗi', String(x && x.message || x).slice(0, 200), '', ''); } catch (x2) {} }
}
function dhGuiEmail_(thu) {
  var hn = homNayVN_(), cs = dhCongSuat_(), nghi = {}; cs.nghi.forEach(function(x) { nghi[x[0]] = x[1]; });
  var lamBu = cs.lam.indexOf(hn) >= 0, cn = new Date(hn + 'T12:00:00Z').getUTCDay() === 0;
  if (!thu && !lamBu && (cn || nghi[hn])) return '';
  var p = PropertiesService.getScriptProperties(); if (!thu && p.getProperty('DH_EMAIL_LAN') === hn) return '';
  var to = Session.getEffectiveUser().getEmail(); if (!to) throw new Error('Không xác định được email chủ sở hữu.');
  var d = dhDocDon_(true), sua = {}; plNapThem_(); docAnToan_(PL_SHEET).forEach(function(r) { if (r.TenChuan) sua[String(r.TenChuan)] = r; });
  var pc = {}, don = {}, kenh = {}, tongSl = 0, tongThieu = 0, thieuSX = 0;
  d.don.forEach(function(o) {
    var tc = plChuan_(o.ten), l = (pc[tc] || (pc[tc] = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + tc]))).loai;
    if (o.dung) return;   // 17/11: đơn TẠM DỪNG không tính vào báo cáo email
    tongSl += o.sl; tongThieu += o.thieu; if (l !== 'PK' && l !== 'NOI') thieuSX += o.thieu;
    var k = o.maDon + '|' + o.tab, g = don[k] || (don[k] = { ma: o.maDon, kenh: o.kenh, nguoiDat: o.nguoiDat || '', sl: 0, thieu: 0, dl: '' });
    var dlx = o.dl || (l !== 'PK' && l !== 'NOI' ? dhDlNgam_(o) : '');   // 07/12 (chủ dự án): đơn lẻ / POD quá hạn ngầm cũng tính trễ hạn trong email
    g.sl += o.sl; g.thieu += o.thieu; if (o.thieu > 0 && dlx && (!g.dl || dlx < g.dl)) g.dl = dlx;
  });
  var ds = Object.keys(don).map(function(k) { return don[k]; }), soNgay = function(a, b) { return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5); };
  var tre = ds.filter(function(g) { return g.thieu > 0 && g.dl && g.dl < hn; }), sap = ds.filter(function(g) { return g.thieu > 0 && g.dl && g.dl >= hn && soNgay(hn, g.dl) <= 3; });
  ds.forEach(function(g) { var x = kenh[g.kenh] || (kenh[g.kenh] = { don: 0, dang: 0, tre: 0, thieu: 0 }); x.don++; if (g.thieu > 0) x.dang++; if (g.thieu > 0 && g.dl && g.dl < hn) x.tre++; x.thieu += g.thieu; });
  tre.forEach(function(g) { g.tre = soNgay(g.dl, hn); });
  var top = tre.slice().sort(function(a, b) { return b.thieu * b.tre - a.thieu * a.tre; }).slice(0, 8);
  var th = hn.slice(0, 7), dg = dhDongGoiNgay_(th + '-01' < dhCongNgay_(hn, -14) ? th + '-01' : dhCongNgay_(hn, -14), dhCongNgay_(hn, -1)).ngay, dgD = Object.keys(dg).sort();
  var homQua = dgD.length ? dgD[dgD.length - 1] : '', dgThang = 0; dgD.forEach(function(x) { if (x.slice(0, 7) === th) dgThang += dg[x]; });
  var d6 = dgD.slice(-6), tb6 = d6.length ? d6.reduce(function(s, x) { return s + dg[x]; }, 0) / d6.length : 0;
  var nl = 0; for (var x = th + '-01'; x < hn; x = dhCongNgay_(x, 1)) { var w = new Date(x + 'T12:00:00Z').getUTCDay(); if ((w !== 0 && !nghi[x]) || cs.lam.indexOf(x) >= 0) nl++; }
  /* 07/11 (chủ dự án): dòng HT có "SX còn thiếu" = cả số đặt là đơn hủy / dừng SX – không tính fill rate */
  var ht = { n: 0, sl: 0, thieu: 0, huy: 0 }; try { var H = dhHTTrucTiep_(false), seen = {}; (H.don || []).forEach(function(o) { if (o.thang !== th) return; if (o.sl > 0 && o.thieu >= o.sl) { ht.huy += o.sl; return; } ht.sl += o.sl; ht.thieu += o.thieu; if (!seen[o.maDon + '|' + o.kenh]) { seen[o.maDon + '|' + o.kenh] = 1; ht.n++; } }); } catch (eH) {}
  var so = function(n) { return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }, e = function(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var ng = function(x) { return x ? x.slice(8, 10) + '/' + x.slice(5, 7) : '–'; }, url = ''; try { url = ScriptApp.getService().getUrl(); } catch (eU) {}
  var thu7 = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][new Date(hn + 'T12:00:00Z').getUTCDay()];
  var o6 = [['Đóng gói ' + (homQua ? ng(homQua) : 'hôm qua'), so(homQua ? dg[homQua] : 0) + ' sp', 'TB 6 ngày ' + so(tb6) + ' · ' + Math.round(tb6 / cs.sp * 100) + '% công suất', '#0b7a73'],
    ['Đóng gói tháng ' + th.slice(5), so(dgThang) + ' sp', nl + ' ngày làm · TB ' + so(nl ? dgThang / nl : 0) + '/ngày', '#0b7a73'],
    ['Còn phải sản xuất', so(thieuSX) + ' sp', 'công suất ' + so(cs.pcs) + ' pcs/ngày, dành trước ' + so(Math.min(cs.pcs * DH_LE_DK_TRAN, (cs.leDK && cs.leDK.pcs) || 0)) + ' cho Lẻ + POD dự kiến', '#b87500'],
    ['Đơn trễ hạn', so(tre.length) + ' đơn', so(tre.reduce(function(s, g) { return s + g.thieu; }, 0)) + ' sp còn thiếu', '#c0302b'],
    ['Sắp tới hạn (≤ 3 ngày)', so(sap.length) + ' đơn', so(sap.reduce(function(s, g) { return s + g.thieu; }, 0)) + ' sp còn thiếu', '#b87500'],
    ['Đã hoàn thiện (tab HT) tháng ' + th.slice(5), so(ht.n) + ' đơn', so(ht.sl - ht.thieu) + ' cây giao · fill rate ' + (ht.sl ? Math.floor((ht.sl - ht.thieu) / ht.sl * 1000) / 10 + '%' : '–') + (ht.huy ? ' · hủy / dừng SX ' + so(ht.huy) + ' cây' : ''), '#17643a']];
  var h = '<div style="max-width:640px;margin:0 auto;font-family:Segoe UI,Roboto,Arial,sans-serif;color:#1d2327;border:1px solid #d6dedd;border-radius:12px;overflow:hidden">' +
    '<div style="background:#0b4f4a;color:#fff;padding:16px 20px"><div style="font-size:11px;letter-spacing:2px;opacity:.85">CARBON BILLIARDS · BÁO CÁO SẢN XUẤT</div><div style="font-size:19px;font-weight:600;margin-top:4px">' + thu7 + ', ' + ng(hn) + '/' + hn.slice(0, 4) + '</div>' +
    '<div style="font-size:13px;opacity:.9;margin-top:4px">' + so(ds.length) + ' đơn đang theo dõi · <b>' + so(tre.length) + ' trễ hạn</b> · ' + so(tongThieu) + ' sp còn thiếu</div></div><div style="padding:16px 20px">';
  h += '<table style="width:100%;border-collapse:separate;border-spacing:8px"><tr>' + o6.map(function(x, i) { return (i === 3 ? '</tr><tr>' : '') + '<td style="width:33%;border:1px solid #d6dedd;border-left:4px solid ' + x[3] + ';border-radius:8px;padding:8px 10px;vertical-align:top"><div style="font-size:10px;color:#5b6670;text-transform:uppercase">' + e(x[0]) + '</div><div style="font-size:20px;font-weight:700;color:' + x[3] + '">' + e(x[1]) + '</div><div style="font-size:11px;color:#3d474f">' + e(x[2]) + '</div></td>'; }).join('') + '</tr></table>';
  h += '<div style="font-size:12px;font-weight:600;color:#0b4f4a;border-left:3px solid #0b7a73;padding-left:8px;margin:14px 0 6px">THEO KÊNH</div><table style="width:100%;border-collapse:collapse;font-size:12.5px"><tr style="color:#5b6670;font-size:11px;text-align:right"><td style="text-align:left;padding:4px">Kênh</td><td>Đơn</td><td>Đang làm</td><td>Trễ</td><td style="padding-right:4px">Còn thiếu</td></tr>' +
    DH_TABS.map(function(t) { var k = DH_NHAN_TAB[t] || t, x = kenh[k] || { don: 0, dang: 0, tre: 0, thieu: 0 }; return '<tr style="border-top:1px solid #e1e7e6;text-align:right"><td style="text-align:left;padding:5px 4px">' + e(k) + '</td><td>' + x.don + '</td><td>' + x.dang + '</td><td style="color:' + (x.tre ? '#b42a25' : '#889') + '">' + x.tre + '</td><td style="padding-right:4px">' + so(x.thieu) + '</td></tr>'; }).join('') + '</table>';
  h += '<div style="font-size:12px;font-weight:600;color:#b42a25;border-left:3px solid #c0302b;padding-left:8px;margin:14px 0 6px">8 ĐƠN TRỌNG ĐIỂM (trễ × còn thiếu lớn nhất)</div>' + (top.length ? '<table style="width:100%;border-collapse:collapse;font-size:12.5px"><tr style="color:#5b6670;font-size:11px"><td style="padding:4px">Mã đơn</td><td>Kênh · người đặt</td><td style="text-align:right">Deadline</td><td style="text-align:right">Trễ</td><td style="text-align:right;padding-right:4px">Thiếu</td></tr>' +
    top.map(function(g) { return '<tr style="border-top:1px solid #e1e7e6"><td style="padding:5px 4px;font-weight:600">' + e(g.ma) + '</td><td>' + e(g.kenh) + (g.nguoiDat ? ' · ' + e(g.nguoiDat) : '') + '</td><td style="text-align:right">' + ng(g.dl) + '</td><td style="text-align:right;color:#b42a25">' + g.tre + ' ngày</td><td style="text-align:right;padding-right:4px;font-weight:600">' + so(g.thieu) + '</td></tr>'; }).join('') + '</table>' : '<div style="font-size:12.5px;color:#5b6670">Không có đơn trễ.</div>');
  try { var btpS = dhBTPDoc_(); h += dhHanChuanEmail_(d.don.map(function(o) { var x = {}; for (var k in o) x[k] = o[k]; var tc = plChuan_(o.ten); x.pl = pc[tc] || (pc[tc] = plPhanLoai_(o.ten, o.ghiChu, sua['K:' + tc])); dhP2Loai_(x); x.btp = dhBTP_(o.ten, x.pl, btpS).ds; return x; }), cs, e, so, thu); } catch (eHC) {}   // 14/11: hạn chuẩn bộ phận
  if (typeof dpEmail_ === 'function') h += dpEmail_(e, so);   // 08/11: điều phối (nút cổ chai, dòng chảy, sức khỏe dữ liệu)
  h += '</div><div style="background:#f1f5f4;padding:10px 20px;font-size:11px;color:#5b6670;text-align:center">Gửi tự động 8h sáng thứ 2 – thứ 7 (trừ ngày lễ) · Sheet đọc lúc ' + e(d.luc) + ' · Đóng gói theo nhật ký KPI' + (url ? ' · <a href="' + e(url) + '" style="color:#0b7a73">Mở web KPI</a>' : '') + '<br>Tắt / bật ở web: Đơn hàng → Sản xuất → Công suất &amp; deadline → ⚙</div></div>';
  MailApp.sendEmail({ to: to, subject: (thu ? '[Thử] ' : '') + 'Báo cáo sản xuất ' + ng(hn) + ' · ' + tre.length + ' đơn trễ · Đóng gói ' + (homQua ? so(dg[homQua]) : 0) + ' sp', htmlBody: h, name: 'Hệ thống KPI sản xuất' });
  if (!thu) p.setProperty('DH_EMAIL_LAN', hn);
  return to;
}


/* ===== 07/11 (chủ dự án): tab chính "Thống kê" – chỉ chủ sở hữu. Tổng hợp Nhân sự, Điểm danh, Báo cơm, Công đoạn, KPI theo tháng.
   Dùng lại đúng công thức đang chạy: giờ có mặt = gioCoMat_ (ký hiệu chấm công), báo cơm = comTinhThang_ / SuatAnThang,
   KPI = bảng KPIThang đã chốt, định mức = phanTichDinhMuc (máy khách gọi riêng). Xưởng xếp theo dòng chảy DH_XUONG_TT. */
var TK_BO_VANG = { NL: 1, TS: 1 };   // không tính vào tỷ lệ vắng: nghỉ lễ, thai sản (nghỉ dài, đã biết trước)
function tkNgayLam_(thang) {   // ngày làm của tháng tới hôm nay: thứ 2 – thứ 7, trừ ngày lễ toàn công ty
  var le = {}; docAnToan_('NgayLe').forEach(function(r) { if (!String(r.MaXuong || '').trim()) le[ngayVN_(r.Ngay)] = 1; });
  LE_CO_DINH_.forEach(function(x) { le[thang.slice(0, 4) + '-' + x[0]] = 1; });   // 08/11: 24/11
  var hn = homNayVN_(), ds = [], d = new Date(thang + '-01T12:00:00Z');
  while (Utilities.formatDate(d, 'GMT', 'yyyy-MM') === thang) {
    var x = Utilities.formatDate(d, 'GMT', 'yyyy-MM-dd'); if (x > hn) break;
    if (d.getUTCDay() !== 0 && !le[x]) ds.push(x);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return ds;
}
function layThongKe(token, thang, lamMoi) {
  var q = tkQuyen_(token); if (q.loi) return q.loi;   // 16/11 tối: + Giám đốc C019 (chỉ xem)
  return sach_(tkTinh_(thang, lamMoi));
}
/* 29/11: phần tính của Thống kê tách riêng (không kiểm quyền) – báo cáo tháng PDF dùng chung để số khớp trang Thống kê */
function tkTinh_(thang, lamMoi) {
  thang = /^\d{4}-\d{2}$/.test(String(thang || '')) ? String(thang) : kyVN_();
  var khoa = 'TK_v1_' + thang;
  if (!lamMoi) { var c = dhCacheLay_(khoa); if (c) return c; }
  var kq = { ok: true, thang: thang, homNay: homNayVN_(), chuaChot: thang >= kyVN_(), luc: Utilities.formatDate(new Date(), TZ_VN, 'HH:mm dd/MM') };
  var tenX = {}; docAnToan_('PhongBan').forEach(function(p) { tenX[p.MaXuong] = p.TenXuong; });
  var thuTu = DH_XUONG_TT.filter(function(m) { return tenX[m]; }); Object.keys(tenX).forEach(function(m) { if (thuTu.indexOf(m) < 0) thuTu.push(m); });
  kq.xuong = thuTu.map(function(m) { return [m, tenX[m] || m]; });
  var loi = [];
  var thu = function(ten, f) { try { kq[ten] = f(); } catch (e) { loi.push(ten + ': ' + (e && e.message || e)); kq[ten] = null; } };
  var nsAll = docAnToan_('NhanSu'), ngayLam = tkNgayLam_(thang), cuoi = ngayLam.length ? ngayLam[ngayLam.length - 1] : thang + '-01';
  kq.ngayLam = ngayLam;
  var nsX = {}, tenNV = {}, dangLam = {};
  nsAll.forEach(function(x) { var nv = String(x.MaNV || '').trim(); if (!nv) return; nsX[nv] = x.MaXuong; tenNV[nv] = x.HoTen; if (String(x.TrangThai).trim() === 'Đang làm') dangLam[nv] = 1; });

  /* 1) NHÂN SỰ – ảnh chụp hiện tại (Sheet không có ngày nghỉ việc, nên không dựng lại quá khứ) */
  thu('ns', function() {
    var hn = homNayVN_(), nam = Number(hn.slice(0, 4)), X = {}, moi = {}, thieu = { ngayVao: 0, namSinh: 0, hopDong: 0, cccd: 0, dt: 0 };
    var tn = [['< 3 tháng', 0, 3], ['3–12 tháng', 3, 12], ['1–3 năm', 12, 36], ['> 3 năm', 36, 1e9]], tuoi = [['< 25', 0, 25], ['25–34', 25, 35], ['35–44', 35, 45], ['45–54', 45, 55], ['≥ 55', 55, 200]];
    var thangCach = function(a) { var p = a.split('-'), h = hn.split('-'); return (Number(h[0]) - Number(p[0])) * 12 + Number(h[1]) - Number(p[1]) - (Number(h[2]) < Number(p[2]) ? 1 : 0); };
    for (var i = 11, t = kyVN_(); i >= 0; i--) { moi[t] = 0; t = kyTruoc_(t); }
    nsAll.forEach(function(x) {
      var mx = x.MaXuong || '?', st = String(x.TrangThai || '').trim(), o = X[mx] || (X[mx] = { dang: 0, tam: 0, nghi: 0, cd: {}, tn: [0, 0, 0, 0], tuoi: [0, 0, 0, 0, 0], hd: {} });
      if (st === 'Nghỉ việc') { o.nghi++; return; }
      if (st === 'Tạm nghỉ') { o.tam++; return; }
      o.dang++; var cd = String(x.ChucDanh || '').trim() || 'Chưa ghi'; o.cd[cd] = (o.cd[cd] || 0) + 1;
      var hd = String(x.LoaiHopDong || '').trim() || 'Chưa ghi'; o.hd[hd] = (o.hd[hd] || 0) + 1;
      var nv = x.NgayVaoLam ? ngayVN_(x.NgayVaoLam) : '';
      if (nv && /^\d{4}-\d{2}-\d{2}$/.test(nv)) { var m = thangCach(nv); for (var k = 0; k < tn.length; k++) if (m >= tn[k][1] && m < tn[k][2]) { o.tn[k]++; break; } if (nv.slice(0, 7) in moi) moi[nv.slice(0, 7)]++; } else thieu.ngayVao++;
      var ns = Number(x.NamSinh) || 0; if (ns > 1900) { var a = nam - ns; for (var j = 0; j < tuoi.length; j++) if (a >= tuoi[j][1] && a < tuoi[j][2]) { o.tuoi[j]++; break; } } else thieu.namSinh++;
      if (!hd || /chờ|chua|chưa/i.test(hd)) thieu.hopDong++;
      if (!String(x.SoCCCD || '').trim()) thieu.cccd++;
      if (!String(x.DienThoai || '').trim()) thieu.dt++;
    });
    var vp = {}; docAnToan_('NhanSuNgoaiSX').forEach(function(x) { if (String(x.TrangThai || '').trim() === 'Nghỉ việc' || dangLam[String(x.MaNV || '').trim()]) return;   /* 08/11: người đang ở 9 xưởng không đếm lại */ var b = String(x.BoPhan || '').trim() || 'Khác'; vp[b] = (vp[b] || 0) + 1; });
    return { x: X, tnNhan: tn.map(function(a) { return a[0]; }), tuoiNhan: tuoi.map(function(a) { return a[0]; }), moi: moi, thieu: thieu, vanPhong: vp };
  });

  /* 2) ĐIỂM DANH – Sheet chỉ ghi ngày NGHỈ; ô trống = đi làm CHỈ khi xưởng đã xác nhận ngày đó */
  thu('dd', function() {
    var xn = {}, xnDung = {}, ngSet = {}; ngayLam.forEach(function(d) { ngSet[d] = 1; });
    docAnToan_('XacNhanDiemDanh').forEach(function(r) { var d = ngayVN_(r.Ngay); if (!ngSet[d]) return; var k = r.MaXuong + '|' + d; xn[k] = 1; if (r.ThoiDiem && ngayVN_(r.ThoiDiem) === d) xnDung[k] = 1; });
    var X = {}, theoNgay = {}, theoNguoi = {}, kh = {}, thu7 = [0, 0, 0, 0, 0, 0, 0], muon = {};
    var nguoiX = {}; Object.keys(dangLam).forEach(function(nv) { var mx = nsX[nv]; nguoiX[mx] = (nguoiX[mx] || 0) + 1; });
    thuTu.forEach(function(mx) { X[mx] = { nguoi: nguoiX[mx] || 0, cong: 0, vang: 0, nkl: 0, p: 0, nua: 0, muon: 0, khac: 0, ngayXN: 0, ngayXNDung: 0 }; });
    Object.keys(nguoiX).forEach(function(mx) { if (!X[mx]) X[mx] = { nguoi: nguoiX[mx], cong: 0, vang: 0, nkl: 0, p: 0, nua: 0, muon: 0, khac: 0, ngayXN: 0, ngayXNDung: 0 }; });
    Object.keys(X).forEach(function(mx) { ngayLam.forEach(function(d) { if (xn[mx + '|' + d]) { X[mx].ngayXN++; if (xnDung[mx + '|' + d]) X[mx].ngayXNDung++; } }); X[mx].cong = X[mx].nguoi * ngayLam.length; });
    docAnToan_('DiemDanhNghi').forEach(function(r) {
      var d = ngayVN_(r.Ngay); if (!ngSet[d]) return;
      var k = khTuBanGhi_(r), nv = String(r.MaNV || '').trim(), mx = r.MaXuong || nsX[nv] || '?';
      kh[k] = (kh[k] || 0) + 1;
      var o = X[mx] || (X[mx] = { nguoi: 0, cong: 0, vang: 0, nkl: 0, p: 0, nua: 0, muon: 0, khac: 0, ngayXN: 0, ngayXNDung: 0 });
      /* 08/11 (chủ dự án): người đi làm / ngày – nghỉ cả ngày (kể cả thai sản) = 1 người vắng, nửa ngày = 0,5, đi muộn vẫn tính đi làm;
         ngày xưởng nghỉ lễ riêng (NL) không tính là ngày làm của xưởng đó */
      if (k === 'NL') { (o.ngNL = o.ngNL || {})[d] = 1; return; }
      var vn = k === '0.5x' ? 0.5 : (gioCoMat_(k) === 0 ? 1 : 0);
      if (vn) { o.vangNg = (o.vangNg || 0) + vn; (o.vangNgD = o.vangNgD || {})[d] = (o.vangNgD[d] || 0) + vn; }
      if (TK_BO_VANG[k]) return;
      var v = (8 - gioCoMat_(k)) / 8; if (!(v > 0)) return;
      o.vang += v;
      if (k === 'Nkl' || k === 'Nkp') o.nkl += v; else if (k === 'P') o.p += v; else if (k === '0.5x') o.nua += v; else if (k.indexOf('x-') === 0) { o.muon++; muon[nv] = (muon[nv] || 0) + 1; } else o.khac += v;
      (theoNgay[d] = theoNgay[d] || {})[mx] = ((theoNgay[d] || {})[mx] || 0) + v;
      var p = theoNguoi[nv] || (theoNguoi[nv] = { nv: nv, ten: tenNV[nv] || r.HoTen || nv, mx: mx, vang: 0, nkl: 0, lan: 0 });
      p.vang += v; p.lan++; if (k === 'Nkl' || k === 'Nkp') p.nkl += v;
      thu7[new Date(d + 'T12:00:00Z').getUTCDay()] += v;
    });
    Object.keys(X).forEach(function(mx) { var o = X[mx], nl = o.ngNL || {}, n = 0, cong = 0;
      ngayLam.forEach(function(d) { if (nl[d]) return; n++; cong += Math.max(0, o.nguoi - ((o.vangNgD || {})[d] || 0)); });
      o.ngayLamX = n; o.tbDiLam = n ? Math.round(cong / n * 10) / 10 : null; delete o.ngNL; delete o.vangNgD; });
    var top = Object.keys(theoNguoi).map(function(k) { return theoNguoi[k]; }).sort(function(a, b) { return b.vang - a.vang; }).slice(0, 15);
    var muonDs = Object.keys(muon).filter(function(nv) { return muon[nv] >= 3; }).map(function(nv) { return { nv: nv, ten: tenNV[nv] || nv, mx: nsX[nv] || '', lan: muon[nv] }; }).sort(function(a, b) { return b.lan - a.lan; });
    return { x: X, ngay: theoNgay, top: top, kyHieu: kh, thu: thu7, muon3: muonDs };
  });

  /* 3) BÁO CƠM – tháng đang chạy tính từ đăng ký từng ngày (comTinhThang_); tháng đã tổng kết đọc SuatAnThang */
  thu('com', function() {
    var luu = docAnToan_('SuatAnThang').filter(function(r) { return String(r.Ky).replace(/^'/, '') === thang; });
    var o = { daTongKet: !!luu.length, x: [], ngay: {}, chua: [] };
    if (luu.length) { o.x = luu.map(function(r) { return { mx: r.MaXuong, ten: r.TenXuong, soNgay: Number(r.SoNgay) || 0, an: Number(r.SuatAn) || 0, khong: Number(r.KhongAn) || 0, chua: Number(r.ChuaDangKy) || 0 }; }); return o; }
    var t = comTinhThang_(thang), nguoi = {};
    o.x = t.ds; o.dsNgay = t.ngay;
    t.chiTiet.forEach(function(r) {   // [ngày, tên xưởng, họ tên, mã NV, 'Ăn…' | 'Không ăn' | 'Chưa đăng ký' | nhóm]
      var d = r[0], n = o.ngay[d] || (o.ngay[d] = { an: 0, khong: 0, chua: 0 }), s = String(r[4]);
      if (/^Ăn/.test(s)) n.an++; else if (s === 'Không ăn') n.khong++; else if (s === 'Chưa đăng ký') {
        n.chua++; var k = (r[3] || r[2]) + '|' + r[1], p = nguoi[k] || (nguoi[k] = { ten: r[2], ma: r[3], xuong: r[1], lan: 0, ngay: [] }); p.lan++; p.ngay.push(d);
      }
    });
    o.chua = Object.keys(nguoi).map(function(k) { return nguoi[k]; }).sort(function(a, b) { return b.lan - a.lan; }).slice(0, 30);
    o.soNguoiChua = Object.keys(nguoi).length;
    return o;
  });

  /* 4) CÔNG ĐOẠN – nhật ký sản xuất tháng (đã chốt / chờ duyệt / từ chối), giờ dừng, lý do dừng, hiệu suất.
     Hiệu suất như KPI: Σ(SL đạt / định mức giờ) ÷ giờ CÓ MẶT theo chấm công (không dùng cột GioLam – mỗi xưởng nhập một kiểu).
     Một người làm nhiều công đoạn trong ngày: giờ có mặt chia cho từng công đoạn theo tỷ lệ giờ chuẩn. */
  thu('cd', function() {
    var cdMa = {}; docAnToan_('CongDoan').forEach(function(c) { cdMa[c.MaCD] = c; });
    var dm = {}; docAnToan_('DinhMuc').forEach(function(x) { var v = soVN_(x.DinhMucGio); if (v > 0) dm[x.MaCD] = v; });
    var nhom = {}; docAnToan_('LyDoDung').forEach(function(r) { nhom[String(r.LyDo || '').trim()] = r.PhanLoai || ''; });
    var cc = {}; docAnToan_('DiemDanhNghi').forEach(function(r) { var d = ngayVN_(r.Ngay); if (d.slice(0, 7) === thang) cc[r.MaNV + '|' + d] = khTuBanGhi_(r); });
    var loiK = {}; docAnToan_('PhieuKCS').forEach(function(k) { var d = ngayVN_(k.Ngay); if (d.slice(0, 7) === thang) { var kk = k.MaNV + '|' + d + '|' + k.MaCD; loiK[kk] = (loiK[kk] || 0) + (Number(k.SoLuongKhongDat) || 0); } });
    var C = {}, X = {}, ly = {}, trang = {}, nd = {};
    docAnToan_('NhatKySanXuat').forEach(function(r) {
      var d = ngayVN_(r.Ngay); if (d.slice(0, 7) !== thang) return;
      var st = String(r.TrangThai || '').trim() || 'Khác', c = cdMa[r.MaCD] || {}, mx = c.MaXuong || nsX[r.MaNV] || '?';
      var tx = trang[mx] || (trang[mx] = {}); tx[st] = (tx[st] || 0) + 1;
      if (st !== 'Đã chốt') return;
      var sl = Number(r.SoLuongLamRa) || 0, gd = Number(r.GioDung) || 0, dat = Math.max(0, sl - (loiK[r.MaNV + '|' + d + '|' + r.MaCD] || 0));
      var o = C[r.MaCD] || (C[r.MaCD] = { ma: r.MaCD, ten: c.TenCD || r.MaCD, mx: mx, sl: 0, loi: 0, dung: 0, nguoi: {}, dm: dm[r.MaCD] || 0, chuan: 0, gio: 0 });
      o.sl += sl; o.loi += sl - dat; o.dung += gd; o.nguoi[r.MaNV] = 1;
      var x = X[mx] || (X[mx] = { sl: 0, dung: 0, chuan: 0, gio: 0, nguoi: {}, cdKhongDM: 0 }); x.sl += sl; x.dung += gd; x.nguoi[r.MaNV] = 1;
      if (dm[r.MaCD] > 0) { var k = r.MaNV + '|' + d, e = nd[k] || (nd[k] = { nv: r.MaNV, d: d, cd: {} }); e.cd[r.MaCD] = (e.cd[r.MaCD] || 0) + dat / dm[r.MaCD]; }
      else x.cdKhongDM++;
      if (gd > 0) { var l = String(r.LyDoDung || '').trim() || 'Không ghi lý do', y = ly[l] || (ly[l] = { ly: l, nhom: nhom[l] || '', gio: 0, lan: 0 }); y.gio += gd; y.lan++; }
    });
    var ngX = {};
    Object.keys(nd).forEach(function(k) {
      var e = nd[k], gio = gioCoMat_(cc[k] || 'x'), tong = 0, m; if (!(gio > 0)) return;
      for (m in e.cd) tong += e.cd[m]; if (!(tong > 0)) return;
      for (m in e.cd) {
        var g = gio * e.cd[m] / tong, o = C[m], mx = o.mx, x = X[mx];
        o.chuan += e.cd[m]; o.gio += g; x.chuan += e.cd[m]; x.gio += g;
        var n = (ngX[mx] = ngX[mx] || {}), z = n[e.d] || (n[e.d] = [0, 0]); z[0] += e.cd[m]; z[1] += g;
      }
    });
    var r1 = function(v) { return Math.round(v * 10) / 10; };
    var ds = Object.keys(C).map(function(k) { var o = C[k]; o.nguoi = Object.keys(o.nguoi).length; o.hs = o.gio > 0 ? r1(o.chuan / o.gio * 100) : null; o.gio = r1(o.gio); o.chuan = r1(o.chuan); return o; });
    Object.keys(X).forEach(function(mx) { var x = X[mx]; x.nguoi = Object.keys(x.nguoi).length; x.hs = x.gio > 0 ? r1(x.chuan / x.gio * 100) : null; x.gio = r1(x.gio); x.chuan = r1(x.chuan); });
    var hsNgay = {}; Object.keys(ngX).forEach(function(mx) { hsNgay[mx] = {}; Object.keys(ngX[mx]).forEach(function(d) { var z = ngX[mx][d]; if (z[1] > 0) hsNgay[mx][d] = r1(z[0] / z[1] * 100); }); });
    var nhapTre = {}; docAnToan_('PhatNhapTre').forEach(function(r) { if (ngayVN_(r.Ngay).slice(0, 7) !== thang) return; var mx = r.MaXuong || nsX[r.MaNV] || '?'; nhapTre[mx] = (nhapTre[mx] || 0) + 1; });
    return { ds: ds, x: X, lyDo: Object.keys(ly).map(function(k) { return ly[k]; }).sort(function(a, b) { return b.gio - a.gio; }), trangThai: trang, hsNgay: hsNgay, nhapTre: nhapTre };
  });

  /* 5) KPI – bảng KPIThang đã chốt, 4 tháng gần nhất (tháng đang chạy chưa chốt thì lấy tháng chốt gần nhất) */
  thu('kpi', function() {
    var all = docAnToan_('KPIThang'), kys = {}; all.forEach(function(r) { kys[String(r.Ky).replace(/^'/, '')] = 1; });
    var dsKy = Object.keys(kys).sort(), kyNay = kyVN_(), tam = thang >= kyNay;   // tháng đang chạy: bảng KPI chỉ là tạm tính giữa tháng (sản lượng chưa nhập đủ) -> so sánh bằng tháng đã chốt gần nhất
    var ky = dsKy.filter(function(k) { return k <= thang && k < kyNay; }).pop() || (dsKy.indexOf(thang) >= 0 ? thang : '');
    var giu = dsKy.filter(function(k) { return k <= ky; }).slice(-4), bac = { 'S': 6, 'A+': 5, 'A': 4, 'B': 3, 'C': 2, 'D': 1 };
    var theoKy = {}, nguoi = {};
    all.forEach(function(r) {
      var k = String(r.Ky).replace(/^'/, ''); if (giu.indexOf(k) < 0) return;
      var mx = r.MaXuong || '?', o = (theoKy[k] = theoKy[k] || {}), x = o[mx] || (o[mx] = { n: 0, tong: 0, hs: 0, cl: 0, tt: 0, at: 0, loai: {} });
      var loai = String(r.Loai || '').trim() || '?';
      x.n++; x.tong += Number(r.TongKPI) || 0; x.hs += Number(r.HieuSuatSL) || 0; x.cl += Number(r.ChatLuong) || 0; x.tt += Number(r.TuanThu) || 0; x.at += Number(r.AnToan) || 0; x.loai[loai] = (x.loai[loai] || 0) + 1;
      (nguoi[r.MaNV] = nguoi[r.MaNV] || { nv: r.MaNV, ten: r.HoTen, mx: mx, ky: {} }).ky[k] = { loai: loai, tong: Math.round((Number(r.TongKPI) || 0) * 10) / 10 };
    });
    var kt = giu.length > 1 ? giu[giu.length - 2] : '', tut = [], len = [], d2 = [];
    Object.keys(nguoi).forEach(function(nv) {
      var p = nguoi[nv], a = p.ky[ky], b = kt ? p.ky[kt] : null; if (!a) return;
      if (b && bac[a.loai] && bac[b.loai]) { var dlt = bac[a.loai] - bac[b.loai]; if (dlt <= -2) tut.push({ ten: p.ten, mx: p.mx, tu: b.loai, den: a.loai, tong: a.tong }); if (dlt >= 2) len.push({ ten: p.ten, mx: p.mx, tu: b.loai, den: a.loai, tong: a.tong }); }
      if (a.loai === 'D' && b && b.loai === 'D') d2.push({ ten: p.ten, mx: p.mx, tong: a.tong });
    });
    var tenVP = {}; docAnToan_('DanhMucViPham').forEach(function(v) { tenVP[v.MaVP] = v.TenViPham; });
    var vp = {}, vpX = {};
    docAnToan_('ViPham').forEach(function(v) { if (ngayVN_(v.Ngay).slice(0, 7) !== thang) return; var m = v.MaVP || '?', mx = nsX[v.MaNV] || '?'; vp[m] = (vp[m] || 0) + 1; (vpX[mx] = vpX[mx] || {})[m] = ((vpX[mx] || {})[m] || 0) + 1; });
    return { ky: ky, tamTinh: tam && ky !== thang, kyTruoc: kt, dsKy: giu, theoKy: theoKy, tut: tut, len: len, d2: d2, viPham: Object.keys(vp).map(function(m) { return { ma: m, ten: tenVP[m] || m, n: vp[m] }; }).sort(function(a, b) { return b.n - a.n; }), viPhamX: vpX };
  });
  if (loi.length) kq.loi = loi;
  dhCacheGhi_(khoa, kq, kq.chuaChot ? 600 : 3600);
  return kq;
}

/* ===== 15/11 (chủ dự án): NOTE cho từng mã hàng = cột "LOẠI PHÔI" trong Sheet đơn (C067 vốn ghi chú ở cột này).
   Mọi người xem tab Đơn hàng đều thấy; chỉ C019, C056, C067 (và chủ sở hữu) tạo / sửa / xóa. Một ghi chú mỗi mã, ghi đè được, có nhật ký.
   Lưu ý: nội dung cột này cũng được dùng khi phân loại sản phẩm (vd "CHỈ ĐẶT NỐI"). */
var DH_NOTE_NV = { C019: 1, C056: 1, C067: 1, C077: 1 };   // 15/11 tối: 4 tài khoản (Giám đốc, 2 Phó GĐ SX C056 + C077, chị Kim Loan) sửa Note + deadline
function dhCoNote_(me) {
  if (!me) return false;
  if (me.laOwner) return true;
  var ma = String(me.maNV || '').trim().toUpperCase();
  if (!DH_NOTE_NV[ma]) return false;
  var n = doc_('TaiKhoan').filter(function(t) { return String(t.MaNV || '').trim().toUpperCase() === ma && String(t.TrangThai).trim() === 'Đang dùng'; }).length;
  return n === 1;   // mã NV gắn đúng 1 tài khoản đang dùng (như Cấu hình gậy)
}
function luuGhiChuDon(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  if (!q.note) return sach_({ ok: false, msg: 'Chỉ C019, C056, C077, C067 được ghi Note cho mã hàng.' });
  p = p || {};
  var tab = String(p.tab || ''), dong = Number(p.dong) || 0;
  if (!tab || dong < 2) return sach_({ ok: false, msg: 'Thiếu vị trí dòng đơn – mở lại tab Đơn hàng rồi thử lại.' });
  var moi = String(p.note == null ? '' : p.note).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, 500);
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (eL) { return sach_({ ok: false, msg: 'Sheet đang được người khác ghi – chờ vài giây rồi bấm lại.' }); }
  try {
    var ss = SpreadsheetApp.openById(DH_SHEET_ID), sh = dhTabGhi_(ss, tab);
    if (!sh) return sach_({ ok: false, msg: 'Không thấy tab "' + tab + '" trong Sheet đơn hàng.' });
    if (dong > sh.getLastRow()) return sach_({ ok: false, msg: 'Dòng ' + dong + ' không còn trong Sheet (dòng bị xóa?).' });
    var meta = dhMetaTab_(sh, tab);
    if (!meta || meta.ten < 0) return sach_({ ok: false, msg: 'Không nhận ra cột tên hàng của tab "' + tab + '".' });
    if (meta.phoi == null || meta.phoi < 0) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột LOẠI PHÔI để ghi Note.' });
    var c = meta.phoi + 1, r = sh.getRange(dong, 1, 1, Math.max(c, meta.ten + 1)).getValues()[0];
    var ten = String(r[meta.ten] == null ? '' : r[meta.ten]).replace(/\s+/g, ' ').trim();
    if (p.ten != null && plChuan_(ten) !== plChuan_(String(p.ten))) return sach_({ ok: false, msg: 'Dòng ' + dong + ' đã đổi trong Sheet – mở lại tab Đơn hàng rồi ghi lại.' });
    var cu = String(r[c - 1] == null ? '' : r[c - 1]).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
    if (p.cu != null && String(p.cu).replace(/\s+/g, ' ').trim() !== cu.replace(/\s+/g, ' ') && !p.boQua)
      return sach_({ ok: false, xungDot: true, hienTai: cu, msg: 'Người khác vừa sửa Note của mã này thành: "' + cu.slice(0, 120) + '".' });
    if (cu === moi) return sach_({ ok: true, khongDoi: true, msg: 'Không có thay đổi.', note: cu });
    if (sh.getRange(dong, c).getFormula()) return sach_({ ok: false, msg: 'Ô ' + dhTenCot_(c) + dong + ' đang là CÔNG THỨC – web không ghi đè.' });
    sh.getRange(dong, c).setValue(moi ? chuAnToan_(moi) : '');   // 16/11 rà soát: chặn công thức (=, +, -, @) như cột Chú thích
    SpreadsheetApp.flush();
    try { ghiLog_(q.me, 'Note mã hàng', ten.slice(0, 80), 'tab ' + tab + ' · dòng ' + dong, ('"' + cu + '" → "' + moi + '"').slice(0, 400)); } catch (eLog) {}
    dhXoaCacheDon_();
    return sach_({ ok: true, msg: moi ? 'Đã lưu Note.' : 'Đã xóa Note.', note: moi, ai: q.me.ten || q.me.tk, luc: Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm') });
  } catch (e) {
    return sach_({ ok: false, msg: 'Không ghi được vào Sheet: ' + (e && e.message || e) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/* ===== 15/11 (chủ dự án): Phôi 2 nhánh cho gậy 2 khúc – đọc ô ghi chung 2 dòng ("Chuôi: 10 / Ngọn: 8"; hẹn "Chuôi: 20/11/2026 / Ngọn: 22/11/2026").
   o.p2 = {c, n, hc, hn}; o.qua.PHOI = số cặp đã xong (min chuôi, ngọn); o.hen.PHOI = hẹn sớm nhất của nhánh chưa xong. Ô 1 số / 1 ngày như cũ: không tạo p2 (web hiểu là cả 2 nhánh). */
function dhP2Dong_(v) {
  var s = String(v == null ? '' : v); if (!/chu[ôo]i|ng[ọo]n/i.test(s)) return null;
  var o = {}; s.split(/\n|;/).forEach(function(d) { var m = d.match(/^\s*(chu[ôo]i|ng[ọo]n)\s*[:\-]?\s*(.*)$/i); if (m) o[/^chu/i.test(m[1]) ? 'c' : 'n'] = m[2].trim(); });
  return (o.c != null || o.n != null) ? o : null;
}
function dhP2Ngay_(t, nam) { var m = String(t || '').match(/(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{4}))?/); if (!m) return ''; var d = +m[1], mo = +m[2]; if (!(d >= 1 && d <= 31 && mo >= 1 && mo <= 12)) return ''; return m[3] ? m[3] + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2) : dhNgay_(d + '/' + mo, nam); }   // 16/11 rà soát: không ghi năm -> năm gần hôm nay nhất
/* 16/11 (chủ dự án): chuôi bán lẻ (và gậy 1 khúc) chỉ cần nhánh chuôi, ngọn bán lẻ chỉ cần nhánh ngọn – Phôi tính đủ theo đúng nhánh,
   không lấy số nhỏ hơn của 2 nhánh (nhánh còn lại để trống thì trước đây thành 0). Gọi sau khi đã phân loại (x.pl). */
function dhP2Loai_(x) {
  var P = x && x.p2, L = x && x.pl && x.pl.loai; if (!P || !(L === 'CHUOI' || L === 'GAY1K' || L === 'NGON')) return x;
  var k = L === 'NGON' ? 'n' : 'c', v = P[k], h = P['h' + k], q = {}, hn = {}, i;
  for (i in (x.qua || {})) q[i] = x.qua[i]; for (i in (x.hen || {})) hn[i] = x.hen[i];
  if (v != null) q.PHOI = v; else delete q.PHOI;
  if (h) hn.PHOI = h;
  x.qua = q; x.hen = hn; return x;
}
function dhP2Gan_(o, vSL, vHen, nam) {
  var a = dhP2Dong_(vSL), b = dhP2Dong_(vHen); if (!a && !b) return;
  var sl = Number(o.sl) || 0, cu = o.qua && o.qua.PHOI, cuH = o.hen && o.hen.PHOI;
  var so = function(x) { if (x == null || x === '' || x === '–') return null; var n = dhSo_(String(x).replace(/\./g, '')); return Math.min(sl || n, Math.max(0, n)); };
  var P = { c: a ? so(a.c) : (cu != null ? cu : null), n: a ? so(a.n) : (cu != null ? cu : null), hc: b ? dhP2Ngay_(b.c, nam) : (cuH || ''), hn: b ? dhP2Ngay_(b.n, nam) : (cuH || '') };
  o.p2 = P; o.qua = o.qua || {};
  if (P.c != null || P.n != null) o.qua.PHOI = Math.min(P.c == null ? 0 : P.c, P.n == null ? 0 : P.n); else delete o.qua.PHOI;
  var hs = [['c', P.hc], ['n', P.hn]].filter(function(x) { return x[1] && (P[x[0]] == null || P[x[0]] < sl); }).map(function(x) { return x[1]; }).sort();
  if (!hs.length) hs = [P.hc, P.hn].filter(Boolean).sort();
  if (hs.length) (o.hen = o.hen || {}).PHOI = hs[0]; else if (o.hen) delete o.hen.PHOI;
}

/* ===== 15/11 (chủ dự án): GẮN "ƯU TIÊN" CHO CẢ ĐƠN – chỉ Giám đốc, 2 Phó GĐ sản xuất, Đinh Kim Loan (theo mã NV).
   Lưu ở sheet ẩn DonUuTien trong file KPI (KHÔNG ghi vào Sheet đơn hàng); khóa = mã đơn | tab kênh. Đơn có cờ -> bậc 2 (sau đơn lẻ, trước đơn thường).
   Chữ "ưu tiên" gõ thẳng trong Sheet đơn vẫn được tính như cũ. */
var DH_UU_NV = ['C019', 'C056', 'C077', 'C067'];   // C019 Giám đốc · C056 Phó GĐ SX (chủ dự án) · C077 Phó GĐ SX · C067 Đinh Kim Loan
var DH_UU_SHEET = 'DonUuTien', DH_UU_COT = ['Khoa', 'NguoiGan', 'MaNV', 'ThoiDiem'];
function dhCoUu_(me) { if (!me || DH_UU_NV.indexOf(String(me.maNV || '').trim().toUpperCase()) < 0) return false; var ma = String(me.maNV).trim().toUpperCase(); return doc_('TaiKhoan').filter(function(t) { return String(t.MaNV || '').trim().toUpperCase() === ma && String(t.TrangThai).trim() === 'Đang dùng'; }).length === 1; }   // 16/11 rà soát: mã NV gắn đúng 1 tài khoản đang dùng (như dhCoNote_)
function dhUuWebDoc_() { var m = {}; docAnToan_(DH_UU_SHEET).forEach(function(r) { var k = String(r.Khoa || '').replace(/^'/, ''); if (k) m[k] = { ai: String(r.NguoiGan || ''), luc: String(r.ThoiDiem || '') }; }); return m; }
function luuUuTienDon(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  if (!dhCoUu_(q.me)) return sach_({ ok: false, msg: 'Chỉ Giám đốc, Phó GĐ sản xuất và chị Kim Loan được gắn ưu tiên.' });
  p = p || {}; var ma = String(p.maDon || '').trim().slice(0, 80), tab = String(p.tab || '').trim().slice(0, 60);
  if (!ma || !tab || ma === '(không mã)') return sach_({ ok: false, msg: 'Đơn không có mã – không gắn ưu tiên được.' });
  var k = ma + '|' + tab, lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (eL) { return sach_({ ok: false, msg: 'Đang có người lưu – thử lại sau vài giây.' }); }
  try {
    var sh = ss_().getSheetByName(DH_UU_SHEET);
    if (!sh) { sh = ss_().insertSheet(DH_UU_SHEET); sh.getRange(1, 1, 1, DH_UU_COT.length).setValues([DH_UU_COT]).setFontWeight('bold'); sh.setFrozenRows(1); sh.getRange(2, 1, sh.getMaxRows() - 1, DH_UU_COT.length).setNumberFormat('@'); try { sh.hideSheet(); } catch (eH) {} xoaCache_(DH_UU_SHEET); }
    docAnToan_(DH_UU_SHEET).filter(function(r) { return String(r.Khoa || '').replace(/^'/, '') === k; }).map(function(r) { return r._row; }).sort(function(a, b) { return b - a; }).forEach(function(r) { sh.deleteRow(r); });
    xoaCache_(DH_UU_SHEET);
    if (p.bat) them_(DH_UU_SHEET, { Khoa: k, NguoiGan: (q.me.ten || q.me.tk || '').slice(0, 60), MaNV: String(q.me.maNV || ''), ThoiDiem: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm') });
    ghiLog_(q.me, 'Ưu tiên đơn', k.slice(0, 120), '', p.bat ? 'gắn' : 'bỏ');
    return sach_({ ok: true, msg: p.bat ? 'Đã gắn ưu tiên cho đơn ' + ma + '.' : 'Đã bỏ ưu tiên đơn ' + ma + '.' });
  } finally { lock.releaseLock(); }
}

/* 16/11 rà soát: đã bỏ luuDeadlineDon (15/11 tối) – web sửa deadline bằng luuBangDon (nút Lưu chung trong bảng đơn). */

/* ===== 15/11 tối (chủ dự án + quan-ly-van-hanh): TAB "ĐẾN HẠN 10 NGÀY" NGAY TRONG SHEET "Trạng thái đơn hàng" =====
   - 7h sáng (và khi bấm Làm mới trên web): ĐỒNG BỘ TRƯỚC rồi dựng lại tab – mọi dòng còn thiếu có hạn (deadline / hạn mới / hạn ngầm đơn lẻ)
     từ hôm nay tới +10 ngày, ghi kèm KÊNH. Mọi người nhập ngay trong tab (Sheet không phân quyền – chủ dự án chốt: chỉ giới hạn trên web).
   - Ô sửa được: DEADLINE, HẠN MỚI, NOTE (LOẠI PHÔI), SL + HẸN từng bộ phận – là bản chép đúng ô ở tab kênh.
   - Tìm dòng gốc bằng MÃ DÒNG WEB (cột phụ cuối tab kênh, web tự cấp) – chèn / xóa dòng không làm chép sai dòng.
   - Đồng bộ 2 chiều, so 3 chiều với bản gốc (sheet ẩn DonHang10Goc trong file KPI): chỉ tab 10 đổi -> chép về tab kênh; chỉ tab kênh đổi -> cập nhật tab 10;
     cả hai đổi khác nhau -> GIỮ tab kênh, tô đỏ + ghi chú ô ở tab 10 ("Bạn nhập X, tab kênh là Y"). SL giảm -> tô vàng (không chặn).
   - Chạy: ngay khi có người sửa tab 10 (trigger onEdit cài đặt) + mỗi 10 phút 6h–22h (lưới an toàn); mọi lần ghi dùng chung khóa. */
/* 17/11 tối (chủ dự án): tab ĐẾN HẠN 10 NGÀY KHÔNG còn nằm trong Sheet "Trạng thái đơn hàng" – web tự tạo file riêng
   "Đơn đến hạn 10 ngày (web)" (id ở ScriptProperties DH10_SS_ID, chỉ chủ sở hữu thấy; muốn ai sửa thì chia sẻ file này – không lộ dữ liệu khác).
   Lần dựng đầu: đồng bộ số vừa nhập ở tab cũ trong Sheet đơn rồi XÓA tab cũ. Sửa ở file mới vẫn chép về tab kênh như cũ. */
var DH10_FILE = 'Đơn đến hạn 10 ngày (web)', DH10_PROP = 'DH10_SS_ID';
function dh10SS_(tao) {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty(DH10_PROP);
  if (id) return SpreadsheetApp.openById(id);
  if (!tao) return null;
  var s10 = SpreadsheetApp.create(DH10_FILE); s10.getSheets()[0].setName(DH10_TEN); p.setProperty(DH10_PROP, s10.getId()); return s10;
}
function dh10Tab_(ss) {   // tab 10 đang dùng: file riêng; chưa có thì tab cũ trong Sheet đơn (trước 17/11)
  var s10 = null; try { s10 = dh10SS_(false); } catch (e) { s10 = null; }
  var sh = s10 && s10.getSheetByName(DH10_TEN); if (sh) return sh;
  return ss.getSheetByName(DH10_TEN);
}
var DH10_TEN = 'ĐẾN HẠN 10 NGÀY', DH10_GOC = 'DonHang10Goc', DH10_GOC_COT = ['Hang', 'Tab', 'Ma', 'DuLieu'], DH10_MA_COT = 'MÃ DÒNG WEB', DH10_NGAY = 10;
var DH10_INFO = ['KÊNH', 'MÃ ĐƠN', 'LOẠI HÀNG CẦN SẢN XUẤT', 'SL ĐẶT', 'CÒN THIẾU', 'HẠN DÙNG', 'CÒN (NGÀY)'];
function dh10Truong_() { var f = [['dl', 'DEADLINE'], ['hanMoi', 'HẠN MỚI HT ĐƠN CŨ'], ['phoi', 'NOTE (LOẠI PHÔI)']]; DH_BP.forEach(function(b) { f.push(['q:' + b[0], 'SL ' + b[1].toUpperCase()]); f.push(['h:' + b[0], 'HẸN ' + b[1].toUpperCase()]); }); return f; }
function dh10CotKenh_(meta, k) { if (k === 'dl') return meta.dl; if (k === 'hanMoi') return meta.hanMoi; if (k === 'phoi') return meta.phoi; var a = k.split(':'); var m = a[0] === 'q' ? meta.qty : meta.hen; return m && m[a[1]] != null ? m[a[1]] : -1; }
function dh10Chuan_(v) { if (v == null) return ''; if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? '' : 'D' + Utilities.formatDate(v, TZ_VN, 'yyyy-MM-dd HH:mm'); return String(v).replace(/\s+/g, ' ').trim(); }
function dh10CotMa_(sh, hr, tao) {   // -> số cột 1-based của MÃ DÒNG WEB (tạo ở cuối nếu chưa có và tao = true), 0 nếu không có
  var last = Math.max(1, sh.getLastColumn()), h = sh.getRange(hr, 1, 1, last).getValues()[0].map(function(x) { return String(x == null ? '' : x).trim().toUpperCase(); });
  var i = h.indexOf(DH10_MA_COT); if (i >= 0) return i + 1; if (!tao) return 0;
  sh.getRange(hr, last + 1).setValue(DH10_MA_COT); try { sh.getRange(hr, last + 1).setFontWeight('bold'); sh.setColumnWidth(last + 1, 90); } catch (e) {} return last + 1;
}
function dh10Khoa_() { var l = LockService.getScriptLock(); l.waitLock(25000); return l; }
/* Đồng bộ 2 chiều (gọi khi đã giữ khóa). Trả {chep, capNhat, xungDot, mat} */
function dhTab10DongBo_(ss) {
  ss = ss || SpreadsheetApp.openById(DH_SHEET_ID);
  var sh10 = dh10Tab_(ss), kq = { chep: 0, capNhat: 0, xungDot: 0, mat: 0, giam: 0 }; if (!sh10) return kq;
  var goc = docAnToan_(DH10_GOC); if (!goc.length) return kq;
  var v10 = sh10.getDataRange().getValues(), nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy')), theoTab = {}, doiGoc = false, ghiKenh = false;
  /* 16/11 rà soát: tìm dòng ở tab 10 theo cột MÃ DÒNG WEB (người dùng sắp xếp / lọc / chèn / xóa dòng tab 10 vẫn khớp đúng đơn);
     tab 10 dựng trước 16/11 chưa có cột này -> theo số dòng như cũ */
  var cMa10 = (v10[0] || []).map(function(x) { return String(x == null ? '' : x).trim().toUpperCase(); }).indexOf(DH10_MA_COT), hang10 = {};
  if (cMa10 >= 0) v10.forEach(function(row, i) { var m = String(row[cMa10] || '').trim(); if (i && m) hang10[m] = hang10[m] ? -1 : i + 1; });
  goc.forEach(function(g) { (theoTab[g.Tab] = theoTab[g.Tab] || []).push(g); });
  Object.keys(theoTab).forEach(function(tab) {
    var sh = dhTimTab_(ss, tab), meta = sh ? dhMetaTab_(sh, tab) : null, cMa = (sh && meta) ? dh10CotMa_(sh, meta.hdr, false) : 0;
    var nr = sh ? sh.getLastRow() : 0, ma = {}, khoi = null;
    if (cMa && nr > meta.hdr) sh.getRange(meta.hdr + 1, cMa, nr - meta.hdr, 1).getValues().forEach(function(r, i) { var m = String(r[0] || '').trim(); if (m) ma[m] = ma[m] ? -1 : meta.hdr + 1 + i; });   // -1: mã trùng (dòng bị sao chép) -> không chép
    var nc = 0; theoTab[tab].forEach(function(g) { var d = {}; try { d = JSON.parse(String(g.DuLieu || '{}')); } catch (e) {} g._d = d; Object.keys(d.f || {}).forEach(function(k) { nc = Math.max(nc, d.f[k][0] + 1); }); });
    var khoiC = (sh && nr >= 1) ? sh.getRange(1, 1, nr, Math.max(nc, 1)).getValues() : [];   // 16/11 rà soát: đọc cả tab 1 lần (trước: mỗi dòng 1 lần đọc – tốn hạn mức chạy)
    theoTab[tab].forEach(function(g) {
      var hang = cMa10 >= 0 ? (hang10[String(g.Ma)] || 0) : (Number(g.Hang) || 0), rowT = hang > 0 ? v10[hang - 1] : null, dong = ma[String(g.Ma)], d = g._d;
      if (!rowT || !d.f) return;
      if (!(dong > 0)) { kq.mat++; try { sh10.getRange(hang, 1).setBackground('#f8d7da').setNote('Không thấy dòng gốc ở tab ' + tab + ' (đã xóa / đổi?) – số nhập ở dòng này CHƯA được chép. Chờ làm mới 7h hoặc nhập thẳng ở tab kênh.'); } catch (e) {} return; }
      var rowC = khoiC[dong - 1] || [];
      Object.keys(d.f).forEach(function(k) {
        var cK = d.f[k][0], snap = d.f[k][1], cT = d.f[k][2], rawT = rowT[cT], rawC = rowC[cK], t = dh10Chuan_(rawT), c = dh10Chuan_(rawC);
        if (t === c) { if (t !== snap) { d.f[k][1] = t; doiGoc = true; } return; }
        var o10 = sh10.getRange(hang, cT + 1);
        if (t !== snap && c === snap) {   // chỉ tab 10 đổi -> chép về tab kênh
          sh.getRange(dong, cK + 1).setValue(typeof rawT === 'string' ? chuAnToan_(rawT) : rawT); ghiKenh = true; kq.chep++; d.f[k][1] = t; doiGoc = true;
          if (/^q:/.test(k) && Number(rawT) < Number(rawC)) { kq.giam++; try { o10.setBackground('#fff3cd').setNote('SL giảm từ ' + rawC + ' xuống ' + rawT + ' – ' + Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm') + '. Kiểm lại nếu nhập nhầm.'); } catch (e) {} }
          else { try { o10.setBackground(null).setNote(''); } catch (e) {} }
        } else if (c !== snap && t === snap) {   // chỉ tab kênh / web đổi -> cập nhật tab 10
          o10.setValue(typeof rawC === 'string' ? chuAnToan_(rawC) : rawC); kq.capNhat++; d.f[k][1] = c; doiGoc = true;
        } else {   // cả hai đổi, khác nhau -> giữ tab kênh, báo ngay trên ô
          o10.setValue(typeof rawC === 'string' ? chuAnToan_(rawC) : rawC); kq.xungDot++; d.f[k][1] = c; doiGoc = true;
          try { o10.setBackground('#f8d7da').setNote('Bạn nhập "' + String(rawT) + '", tab ' + tab + ' cùng lúc là "' + String(rawC) + '" – web giữ số ở tab kênh. Nhập lại nếu số của bạn đúng.'); } catch (e) {}
        }
      });
    });
  });
  if (ghiKenh) dhXoaCacheDon_();
  if (doiGoc) { var shG = ss_().getSheetByName(DH10_GOC); if (shG && goc.length) { shG.getRange(2, 1, goc.length, DH10_GOC_COT.length).setValues(goc.map(function(g) { return [String(g.Hang), g.Tab, g.Ma, JSON.stringify(g._d || {})]; })); xoaCache_(DH10_GOC); } }
  if (kq.chep || kq.xungDot || kq.giam) try { ghiLog_({ tk: 'HE_THONG', ten: 'Hệ thống' }, 'Đồng bộ tab ĐẾN HẠN 10 NGÀY', 'chép ' + kq.chep + ' · cập nhật ' + kq.capNhat + ' · xung đột ' + kq.xungDot + ' · SL giảm ' + kq.giam, '', ''); } catch (e) {}
  PropertiesService.getScriptProperties().setProperty('DH10_DB', Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm') + '|' + JSON.stringify(kq));
  return kq;
}
/* Dựng lại tab (đồng bộ trước để không mất số vừa nhập) */
function dhTab10Tao_() {
  var ss = SpreadsheetApp.openById(DH_SHEET_ID), kq0 = {};
  kq0 = dhTab10DongBo_(ss);   // 16/11 rà soát: đồng bộ lỗi thì DỪNG, không xóa tab (trước nuốt lỗi rồi dựng lại -> mất số vừa nhập)
  var hn = homNayVN_(), den = dhCongNgay_(hn, DH10_NGAY), d = dhDocDon_(true), nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy'));
  var ds = d.don.filter(function(o) { var h = o.dl || dhDlNgam_(o); return o.thieu > 0 && !o.phu && !o.dung && h && h >= hn && h <= den; }).map(function(o) { return { o: o, han: o.dl || dhDlNgam_(o) }; });
  ds.sort(function(a, b) { return a.han.localeCompare(b.han) || String(a.o.tab).localeCompare(String(b.o.tab)) || (a.o.dong - b.o.dong); });
  var F = dh10Truong_(), dau = DH10_INFO.concat(F.map(function(f) { return f[1]; })).concat([DH10_MA_COT]), ra = [dau], goc = [], theoTab = {}, so = 0;
  ds.forEach(function(x) { (theoTab[x.o.tab] = theoTab[x.o.tab] || []).push(x); });
  var info = {};
  Object.keys(theoTab).forEach(function(tab) {
    var sh = dhTimTab_(ss, tab), meta = sh ? dhMetaTab_(sh, tab) : null; if (!sh || !meta) return;
    var cMa = dh10CotMa_(sh, meta.hdr, true), cols = F.map(function(f) { return dh10CotKenh_(meta, f[0]); }), nc = Math.max(cMa, Math.max.apply(null, cols) + 1, meta.ten + 1);
    var nrT = sh.getLastRow(), khoi = sh.getRange(1, 1, Math.max(nrT, 1), nc).getValues(), demMa = {};   // 16/11 rà soát: đọc 1 lần + đếm mã trùng (dòng bị sao chép)
    khoi.forEach(function(r0, i) { if (i < meta.hdr) return; var m0 = String(r0[cMa - 1] || '').trim(); if (m0) demMa[m0] = (demMa[m0] || 0) + 1; });
    theoTab[tab].forEach(function(x) {
      var r = khoi[x.o.dong - 1] || [], m = String(r[cMa - 1] || '').trim();
      if (plChuan_(String(r[meta.ten] == null ? '' : r[meta.ten])) !== plChuan_(x.o.ten)) return;   // Sheet vừa đổi -> bỏ, lần sau làm mới
      if (!m || demMa[m] > 1) { if (m) demMa[m]--; m = 'W' + (new Date().getTime()).toString(36).toUpperCase() + (so++).toString(36).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase(); sh.getRange(x.o.dong, cMa).setValue(m); }
      info[tab + '|' + x.o.dong] = { r: r, cols: cols, ma: m };
    });
  });
  ds.forEach(function(x) {
    var I = info[x.o.tab + '|' + x.o.dong]; if (!I) return;
    var dong = [DH_NHAN_TAB[x.o.tab] || x.o.tab, x.o.maDon || '', x.o.ten, x.o.sl, x.o.thieu, x.han.slice(8, 10) + '/' + x.han.slice(5, 7) + (x.o.dl ? '' : ' (hạn ngầm)'), Math.round((new Date(x.han + 'T00:00:00Z') - new Date(hn + 'T00:00:00Z')) / 864e5)], f = {};
    F.forEach(function(t, j) { var c = I.cols[j]; if (c >= 0) { dong.push(I.r[c]); f[t[0]] = [c, dh10Chuan_(I.r[c]), DH10_INFO.length + j]; } else dong.push(''); });
    dong.push(I.ma); ra.push(dong); goc.push([String(ra.length), x.o.tab, I.ma, JSON.stringify({ f: f })]);
  });
  var s10 = dh10SS_(true), sh10 = s10.getSheetByName(DH10_TEN); if (!sh10) sh10 = s10.insertSheet(DH10_TEN);
  var cu10 = ss.getSheetByName(DH10_TEN); if (cu10) { try { ss.deleteSheet(cu10); } catch (eX) {} }   // 17/11 tối: xóa tab cũ trong Sheet đơn (đã đồng bộ ở trên)
  sh10.clearContents(); try { sh10.getRange(1, 1, Math.max(sh10.getMaxRows(), 2), Math.max(sh10.getMaxColumns(), dau.length)).setBackground(null).clearNote(); } catch (e) {}
  try { sh10.getRange(1, 1, ra.length, dau.length).setNumberFormats(ra.map(function(row) { return row.map(function(v) { return typeof v === 'string' ? '@' : (Object.prototype.toString.call(v) === '[object Date]' ? 'dd/mm/yyyy' : '0.####'); }); })); } catch (eF) {}   // 16/11 rà soát: ô chữ giữ dạng chữ ("05/12", "1/2 cây" không bị Sheet đổi thành ngày rồi chép ngược về tab kênh)
  sh10.getRange(1, 1, ra.length, dau.length).setValues(ra);
  try { sh10.setFrozenRows(1); sh10.getRange(1, 1, 1, dau.length).setFontWeight('bold').setBackground('#1f3a5f').setFontColor('#ffffff'); if (ra.length > 1) sh10.getRange(2, 1, ra.length - 1, DH10_INFO.length).setBackground('#eef1f4'); } catch (e) {}
  try { sh10.getRange(1, 1).setNote('Web tạo lúc ' + Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm') + '. Cột xám chỉ để xem. Sửa DEADLINE / HẠN MỚI / NOTE / SL / HẸN ở đây → web tự chép về đúng dòng ở tab kênh (ngay khi sửa, chậm nhất 10 phút).'); } catch (e) {}
  var shG = ss_().getSheetByName(DH10_GOC);
  if (!shG) { shG = ss_().insertSheet(DH10_GOC); try { shG.hideSheet(); } catch (e) {} }
  shG.clearContents(); shG.getRange(1, 1, 1, DH10_GOC_COT.length).setValues([DH10_GOC_COT]); try { shG.getRange(2, 1, Math.max(1, shG.getMaxRows() - 1), DH10_GOC_COT.length).setNumberFormat('@'); } catch (e) {}
  if (goc.length) shG.getRange(2, 1, goc.length, DH10_GOC_COT.length).setValues(goc);
  xoaCache_(DH10_GOC); dhXoaCacheDon_();
  PropertiesService.getScriptProperties().setProperty('DH10_TAO', Utilities.formatDate(new Date(), TZ_VN, 'dd/MM HH:mm') + '|' + goc.length);
  try { dhCaiTab10b_(); } catch (eT) {}
  return { n: goc.length, dongBo: kq0 };
}
function dhTab10TT_() { var p = PropertiesService.getScriptProperties(), a = String(p.getProperty('DH10_TAO') || '').split('|'), b = String(p.getProperty('DH10_DB') || '').split('|'); var kq = {}; try { kq = JSON.parse(b[1] || '{}'); } catch (e) {} var url = ''; try { var s10 = dh10SS_(false); if (s10) url = s10.getUrl(); } catch (e) {} return { tao: a[0] || '', n: Number(a[1]) || 0, dongBo: b[0] || '', kq: kq, url: url, file: DH10_FILE }; }
/* Trigger (hàm toàn cục – trigger không gọi được hàm kết thúc bằng _) */
function DH_TAB10_TAO(e) { if (!noiBo_(e)) return chanWeb_('DH_TAB10_TAO'); var l; try { l = dh10Khoa_(); dhTab10Tao_(); } catch (e) { try { ghiLog_({ tk: 'HE_THONG', ten: 'Hệ thống' }, 'Tạo tab ĐẾN HẠN 10 NGÀY lỗi', String(e && e.message || e).slice(0, 200), '', ''); } catch (e2) {} } finally { try { l && l.releaseLock(); } catch (e3) {} } }
function DH_TAB10_DONG_BO(e) { if (!noiBo_(e)) return chanWeb_('DH_TAB10_DONG_BO'); var h = Number(Utilities.formatDate(new Date(), TZ_VN, 'H')); if (h < 6 || h >= 22) return; var l = LockService.getScriptLock(); if (!l.tryLock(5000)) return; try { var p10 = PropertiesService.getScriptProperties(); if (p10.getProperty('DH10_CAN_TAO') === '1') { p10.deleteProperty('DH10_CAN_TAO'); dhTab10Tao_(); } else dhTab10DongBo_(); } catch (e) {} finally { l.releaseLock(); } }   /* 16/11 khuya: vừa hủy / bớt mã -> dựng lại tab 10 (bỏ dòng hủy) */
function DH_TAB10_SUA(e) { if (!noiBo_(e)) return; try { if (!e || !e.range || e.range.getSheet().getName() !== DH10_TEN || e.range.getRow() < 2) return; } catch (x) { return; }   /* 17/11 tối: có 2 trigger cùng hàm – Sheet đơn (nhật ký sửa tay cột khóa) + file riêng tab 10 ngày */ var l = LockService.getScriptLock(); if (!l.tryLock(10000)) return; try { dhTab10DongBo_(); } catch (x2) {} finally { l.releaseLock(); } }
function dhCaiTab10_() {
  var p = PropertiesService.getScriptProperties(); if (p.getProperty('DH10_CAI') === '1') return;
  var co = {}; ScriptApp.getProjectTriggers().forEach(function(t) { co[t.getHandlerFunction()] = 1; });
  if (!co.DH_TAB10_TAO) ScriptApp.newTrigger('DH_TAB10_TAO').timeBased().atHour(7).everyDays(1).inTimezone(TZ_VN).create();
  if (!co.DH_TAB10_DONG_BO) ScriptApp.newTrigger('DH_TAB10_DONG_BO').timeBased().everyMinutes(10).create();
  if (!co.DH_TAB10_SUA) ScriptApp.newTrigger('DH_TAB10_SUA').forSpreadsheet(DH_SHEET_ID).onEdit().create();
  p.setProperty('DH10_CAI', '1');
}
function dhCaiTab10b_() {   // 17/11 tối: trigger sửa của file riêng tab 10 ngày (cài 1 lần sau khi file được tạo)
  var p = PropertiesService.getScriptProperties(), id = p.getProperty(DH10_PROP); if (!id || p.getProperty('DH10_CAI2') === id) return;
  ScriptApp.newTrigger('DH_TAB10_SUA').forSpreadsheet(id).onEdit().create(); p.setProperty('DH10_CAI2', id);
}
/* Web: 4 tài khoản bấm "Làm mới ngay" */
function lamMoiTab10(token) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  if (!dhCoUu_(q.me)) return sach_({ ok: false, msg: 'Chỉ Giám đốc, 2 Phó GĐ sản xuất và chị Kim Loan làm mới được tab này.' });
  var l; try { l = dh10Khoa_(); } catch (e) { return sach_({ ok: false, msg: 'Đang có người ghi Sheet – thử lại sau vài giây.' }); }
  try { var r = dhTab10Tao_(); try { dhCaiTab10_(); } catch (e2) {} ghiLog_(q.me, 'Làm mới tab ĐẾN HẠN 10 NGÀY', r.n + ' dòng', '', ''); return sach_({ ok: true, msg: 'Đã làm mới tab "ĐẾN HẠN 10 NGÀY" (file "' + DH10_FILE + '"): ' + r.n + ' dòng' + (r.dongBo && r.dongBo.chep ? ' (trước đó đã chép ' + r.dongBo.chep + ' ô về tab kênh)' : '') + '.', tab10: dhTab10TT_() }); }
  catch (e) { return sach_({ ok: false, msg: 'Không làm mới được: ' + (e && e.message || e) }); } finally { l.releaseLock(); }
}

/* ===== 15/11 đêm (chủ dự án): các cột còn lại của Sheet đơn nhập được trên web, lưu ngược vào Sheet =====
   p = { tab, dong, ten, bp, boQua, hong: {moi, cu}, giao: {moi, cu}, kho: {moi, cu}, tra: {moi, cu}, ct: {moi, cu} }
   - hong ("Hỏng cần làm bù" đứng sau cột bộ phận): TP / PP bộ phận đó (chủ sở hữu nhập thay được). Phôi không có cột hỏng trong Sheet.
   - giao ("TỔNG SP CÓ THỂ GIAO: của Tuyết Anh"), kho ("Hàng còn lại trong kho và đóng gói, có thể giao"), tra ("HÀNG ĐI – ĐÃ TRẢ KHÁCH"): CHỈ TP / PP Đóng gói (+ chủ sở hữu).
   - ct ("CHÚ THÍCH CÁC BỘ PHẬN"): mọi TP / PP có bộ phận + 4 tài khoản ban điều hành.
   Ô đang là CÔNG THỨC thì bỏ qua (báo lại), ô khác vẫn ghi. Kiểm số web đang thấy để phát hiện người khác vừa sửa. */
function luuCotPhuDon(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  p = p || {};
  var tab = String(p.tab || ''), dong = Number(p.dong) || 0, toan = (q.sua || []).indexOf('*') >= 0, actor = String(p.bp || q.bp || '').toUpperCase();
  if (!tab || dong < 2) return sach_({ ok: false, msg: 'Thiếu vị trí dòng đơn – mở lại tab Đơn hàng rồi thử lại.' });
  var coHong = p.hong && p.hong.moi != null, coDG = ['giao', 'kho', 'tra'].filter(function(k) { return p[k] && p[k].moi != null; }), coCT = p.ct && p.ct.moi != null;
  if (!coHong && !coDG.length && !coCT) return sach_({ ok: true, khongDoi: true, msg: 'Không có thay đổi.' });
  var uu = dhCoUu_(q.me);   // 16/11 (chủ dự án): 4 tài khoản ban điều hành nhập thay Đóng gói (hỏng ĐG + 3 cột ĐG)
  if (coHong && !toan && !(uu && actor === 'DG') && (!q.bp || actor !== q.bp)) return sach_({ ok: false, msg: 'Chỉ nhập "Hỏng cần làm bù" cho bộ phận của mình.' });
  if (coHong && !DH_BP_TEN[actor]) return sach_({ ok: false, msg: 'Bộ phận không hợp lệ.' });
  if (coDG.length && !toan && !uu && q.bp !== 'DG') return sach_({ ok: false, msg: 'Các cột "Có thể giao", "Còn trong kho", "Đã trả khách" chỉ trưởng / phó phòng Đóng gói và ban điều hành nhập.' });
  if (coCT && !toan && !q.bp && !dhCoUu_(q.me)) return sach_({ ok: false, msg: 'Tài khoản chưa gắn bộ phận nên không ghi chú thích được.' });
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (eL) { return sach_({ ok: false, msg: 'Sheet đang được người khác ghi – chờ vài giây rồi bấm lại.' }); }
  try {
    var ss = SpreadsheetApp.openById(DH_SHEET_ID), sh = dhTabGhi_(ss, tab);
    if (!sh) return sach_({ ok: false, msg: 'Không thấy tab "' + tab + '" trong Sheet đơn hàng.' });
    if (dong > sh.getLastRow()) return sach_({ ok: false, msg: 'Dòng ' + dong + ' không còn trong Sheet (dòng bị xóa?).' });
    var meta = dhMetaTab_(sh, tab);
    if (!meta || meta.ten < 0 || meta.sl < 0) return sach_({ ok: false, msg: 'Không nhận ra cột tên hàng / SL đặt của tab "' + tab + '".' });
    var viec = [], ten = { giao: 'Có thể giao', kho: 'Còn trong kho + ĐG', tra: 'Đã trả khách' };
    if (coHong) { var cH = meta.hong && meta.hong[actor]; if (cH == null) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột "Hỏng cần làm bù" của ' + DH_BP_TEN[actor] + '.' }); viec.push(['so', cH, p.hong, 'Hỏng ' + DH_BP_TEN[actor]]); }
    for (var i = 0; i < coDG.length; i++) { var c0 = meta[coDG[i]]; if (c0 == null || c0 < 0) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột "' + ten[coDG[i]] + '".' }); viec.push(['so', c0, p[coDG[i]], ten[coDG[i]]]); }
    if (coCT) { if (meta.ct == null || meta.ct < 0) return sach_({ ok: false, msg: 'Tab "' + tab + '" không có cột CHÚ THÍCH CÁC BỘ PHẬN.' }); viec.push(['chu', meta.ct, p.ct, 'Chú thích']); }
    var cMax = Math.max.apply(null, viec.map(function(v) { return v[1]; }).concat([meta.ten, meta.sl])) + 1, rg = sh.getRange(dong, 1, 1, cMax), row = rg.getValues()[0], fx = rg.getFormulas()[0];
    var tenS = String(row[meta.ten] == null ? '' : row[meta.ten]).replace(/\s+/g, ' ').trim(), slDat = dhSo_(row[meta.sl]);
    if (p.ten != null && plChuan_(tenS) !== plChuan_(String(p.ten))) return sach_({ ok: false, msg: 'Dòng ' + dong + ' đã đổi trong Sheet – mở lại tab Đơn hàng rồi nhập lại.' });
    var ghi = [], doi = [], boFx = [], lech = [];
    viec.forEach(function(v) {
      var c = v[1], cuS = row[c], x = v[2];
      if (fx[c]) { boFx.push(v[3]); return; }
      if (v[0] === 'so') {
        var s0 = String(x.moi).trim(), moi = s0 === '' ? '' : Math.round(Number(s0)), cu = dhSo_(cuS);
        if (s0 !== '' && (!isFinite(moi) || moi < 0 || moi > 100000)) { lech.push(v[3] + ': số không hợp lệ'); return; }
        if (x.cu != null && !p.boQua && Number(x.cu) !== cu) { lech.push(v[3] + ' vừa đổi thành ' + dhSoVN_(cu)); return; }
        if ((moi === '' ? 0 : moi) === cu && !(moi === '' && String(cuS == null ? '' : cuS).trim() !== '')) return;
        ghi.push([c + 1, moi]); doi.push(v[3] + ': ' + dhSoVN_(cu) + ' → ' + (moi === '' ? '–' : dhSoVN_(moi)));
      } else {
        var m = String(x.moi == null ? '' : x.moi).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, 500), cuC = String(cuS == null ? '' : cuS).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
        if (x.cu != null && !p.boQua && String(x.cu).replace(/\s+/g, ' ').trim() !== cuC.replace(/\s+/g, ' ')) { lech.push('Chú thích vừa được người khác sửa'); return; }
        if (m === cuC) return;
        ghi.push([c + 1, m ? chuAnToan_(m) : '']); doi.push('Chú thích: "' + m.slice(0, 60) + '"');
      }
    });
    if (lech.length && !p.boQua) return sach_({ ok: false, xungDot: /vừa/.test(lech.join()), msg: lech.join('; ') + '. ' + (/vừa/.test(lech.join()) ? 'Bấm OK để ghi đè bằng số bạn nhập.' : '') });
    ghi.forEach(function(g) { var r = sh.getRange(dong, g[0]); r.setValue(g[1]); if (typeof g[1] === 'number') r.setNumberFormat('0.####'); });
    if (ghi.length) { SpreadsheetApp.flush(); dhXoaCacheDon_(); try { ghiLog_(q.me, 'Cột phụ đơn', tenS.slice(0, 80), 'tab ' + tab + ' · dòng ' + dong, doi.join(' | ').slice(0, 400)); } catch (eLog) {} }
    var r2 = sh.getRange(dong, 1, 1, cMax).getValues()[0], kq = { hong: {} };
    Object.keys(meta.hong || {}).forEach(function(k) { if (meta.hong[k] < cMax) { var z = dhSo_(r2[meta.hong[k]]); if (z > 0) kq.hong[k] = z; } });
    ['giao', 'kho', 'tra'].forEach(function(k) { if (meta[k] != null && meta[k] >= 0 && meta[k] < cMax) kq[k] = Math.max(0, dhSo_(r2[meta[k]])); });
    if (meta.ct != null && meta.ct >= 0 && meta.ct < cMax) kq.ct = String(r2[meta.ct] == null ? '' : r2[meta.ct]).replace(/\s+/g, ' ').trim().slice(0, 500);
    if (meta.thieu != null && meta.thieu >= 0 && meta.thieu < cMax) kq.thieu = Math.max(0, dhSo_(r2[meta.thieu]));
    return sach_({ ok: true, khongDoi: !ghi.length && !boFx.length, coHong: coHong ? actor : '', kq: kq,
      msg: (ghi.length ? 'Đã lưu: ' + doi.join('; ') + '.' : 'Không có thay đổi.') + (boFx.length ? ' Ô ' + boFx.join(', ') + ' trong Sheet là CÔNG THỨC (tự tính) nên web không ghi đè.' : '') });
  } catch (e) { return sach_({ ok: false, msg: 'Không ghi được vào Sheet: ' + (e && e.message || e) });
  } finally { try { lock.releaseLock(); } catch (e2) {} }
}

/* ===== 16/11 (chủ dự án): SỬA THẲNG TRONG BẢNG ĐƠN, 1 NÚT "LƯU" CHUNG =====
   p = { boQua, ds: [{ tab, dong, ten, sl: {moi, cu}, dl: {moi:'yyyy-mm-dd'|'', cu}, hong: {moi, cu} (Đóng gói), giao, kho, tra: {moi, cu} }] }
   - sl (SL đặt), dl (deadline – ghi vào cột HẠN MỚI nếu dòng đang dùng hạn mới, không thì DEADLINE): 4 tài khoản ban điều hành (+ chủ sở hữu).
   - hong (Hỏng cần làm bù của ĐÓNG GÓI), giao / kho / tra: TP / PP Đóng gói + 4 tài khoản (+ chủ sở hữu).
   Một khóa, mở Sheet một lần; ô là CÔNG THỨC thì bỏ qua (báo lại); số web đang thấy khác Sheet -> hỏi ghi đè (xungDot). */
function luuBangDon(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  p = p || {};
  var toan = (q.sua || []).indexOf('*') >= 0, uu = dhCoUu_(q.me), coSL = toan || uu, coDG = toan || uu || q.bp === 'DG';
  var ds = Array.isArray(p.ds) ? p.ds.slice(0, 300) : [];
  if (!ds.length) return sach_({ ok: true, khongDoi: true, msg: 'Chưa đổi ô nào.' });
  var TEN = { sl: 'SL đặt', dl: 'Deadline', hong: 'Hỏng ĐG', giao: 'Có thể giao', kho: 'Còn trong kho + ĐG', tra: 'Đã trả khách' };
  for (var i = 0; i < ds.length; i++) {
    var x = ds[i] || {};
    if ((x.sl || x.dl) && !coSL) return sach_({ ok: false, msg: 'Chỉ Giám đốc, 2 Phó GĐ sản xuất và chị Kim Loan được sửa SL đặt / deadline.' });
    if ((x.hong || x.giao || x.kho || x.tra) && !coDG) return sach_({ ok: false, msg: 'Các cột của Đóng gói chỉ trưởng / phó phòng Đóng gói và ban điều hành nhập.' });
    if (x.dl && x.dl.moi && !dhNgayThat_(x.dl.moi)) return sach_({ ok: false, msg: 'Ngày không hợp lệ.' });
  }
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (eL) { return sach_({ ok: false, msg: 'Sheet đang được người khác ghi – chờ vài giây rồi bấm lại.' }); }
  try {
    var ss = SpreadsheetApp.openById(DH_SHEET_ID), nam = Number(Utilities.formatDate(new Date(), TZ_VN, 'yyyy'));
    /* 28/11: dòng kênh đang lấy 3 cột Đóng gói từ tab ĐƠN ƯU TIÊN -> sửa 3 cột đó thì ghi vào đúng dòng tab ưu tiên */
    try { var mUu = {}; (dhDocDon_(false).don || []).forEach(function(o) { if (o.dgUu && !o.phu) mUu[o.tab + '|' + o.dong] = o.dgUu; });
      var themUu = []; ds.forEach(function(x) { var u = x && mUu[String(x.tab) + '|' + Number(x.dong)]; if (!u) return; var y = { tab: u[0], dong: u[1], ten: x.ten }, co = 0;
        ['giao', 'kho', 'tra'].forEach(function(k) { if (x[k] != null) { y[k] = x[k]; delete x[k]; co = 1; } }); if (co) themUu.push(y); });
      ds = ds.concat(themUu); } catch (eUu) {}
    var theoTab = {}; ds.forEach(function(x) { var t = String(x && x.tab || ''); if (t) (theoTab[t] = theoTab[t] || []).push(x); });
    var ghi = [], doi = [], boFx = [], lech = [], loi = [], dlDoi = [];
    Object.keys(theoTab).forEach(function(tab) {
      var sh = dhTabGhi_(ss, tab); if (!sh) { loi.push('không thấy tab "' + tab + '"'); return; }
      var meta = dhMetaTab_(sh, tab); if (!meta || meta.ten < 0 || meta.sl < 0) { loi.push('tab "' + tab + '" không nhận ra cột tên hàng / SL đặt'); return; }
      var cot = function(k) { if (k === 'sl') return meta.sl; if (k === 'hong') return meta.hong && meta.hong.DG != null ? meta.hong.DG : -1; return meta[k] == null ? -1 : meta[k]; };
      var cMax = Math.max.apply(null, [meta.ten, meta.sl, meta.dl == null ? -1 : meta.dl, meta.hanMoi == null ? -1 : meta.hanMoi, cot('hong'), cot('giao'), cot('kho'), cot('tra')]) + 1, last = sh.getLastRow();
      theoTab[tab].forEach(function(x) {
        var dong = Number(x.dong) || 0; if (dong < 2 || dong > last) { lech.push(tab + ' dòng ' + dong + ' không còn'); return; }
        var rg = sh.getRange(dong, 1, 1, cMax), row = rg.getValues()[0], fx = rg.getFormulas()[0], tenS = String(row[meta.ten] == null ? '' : row[meta.ten]).replace(/\s+/g, ' ').trim();
        if (x.ten != null && plChuan_(tenS) !== plChuan_(String(x.ten))) { lech.push(tab + ' dòng ' + dong + ' đã đổi mã hàng'); return; }
        ['sl', 'hong', 'giao', 'kho', 'tra'].forEach(function(k) {
          var v = x[k]; if (!v || v.moi == null) return; var c = cot(k);
          if (c < 0) { loi.push('tab "' + tab + '" không có cột ' + TEN[k]); return; }
          if (fx[c]) { boFx.push(TEN[k] + ' (' + tab + ' dòng ' + dong + ')'); return; }
          var s0 = String(v.moi).trim(), moi = s0 === '' ? '' : Math.round(Number(s0)), cu = dhSo_(row[c]);
          if (s0 !== '' && (!isFinite(moi) || moi < 0 || moi > 100000)) { loi.push(TEN[k] + ' dòng ' + dong + ': số không hợp lệ'); return; }
          if (k === 'sl' && moi === '') { loi.push('SL đặt dòng ' + dong + ' không được để trống'); return; }
          if (v.cu != null && !p.boQua && Number(v.cu) !== cu && !(k !== 'sl' && Number(v.cu) === Math.min(cu, dhSo_(row[meta.sl])))) {   /* 16/11 rà soát: web giới hạn số ≤ SL đặt khi hiện -> không báo xung đột mãi */ lech.push(TEN[k] + ' ' + tenS.slice(0, 30) + ' vừa đổi thành ' + dhSoVN_(cu)); return; }
          if ((moi === '' ? 0 : moi) === cu && !(moi === '' && String(row[c] == null ? '' : row[c]).trim() !== '')) return;
          ghi.push([sh, dong, c + 1, moi]); doi.push(tab + ' d' + dong + ' ' + TEN[k] + ': ' + dhSoVN_(cu) + ' → ' + (moi === '' ? '–' : dhSoVN_(moi)));
        });
        if (x.dl && x.dl.moi != null) {
          if (meta.dl == null || meta.dl < 0) { loi.push('tab "' + tab + '" không có cột DEADLINE'); return; }
          var coHM = meta.hanMoi != null && meta.hanMoi >= 0 && dhNgay_(row[meta.hanMoi], nam), c2 = coHM ? meta.hanMoi : meta.dl, cuNay = dhNgay_(row[c2], nam) || '', dl = String(x.dl.moi || '');
          if (fx[c2]) { boFx.push('Deadline (' + tab + ' dòng ' + dong + ')'); return; }
          if (x.dl.cu != null && !p.boQua && String(x.dl.cu).slice(5) !== cuNay.slice(5)) { lech.push('Deadline ' + tenS.slice(0, 30) + ' vừa đổi trong Sheet'); return; }
          if (dl.slice(5) === cuNay.slice(5) && (!!dl === !!cuNay)) return;
          ghi.push([sh, dong, c2 + 1, dl ? "'" + dl.slice(8, 10) + '/' + dl.slice(5, 7) + '/' + dl.slice(0, 4) : '']); doi.push(tab + ' d' + dong + ' Deadline → ' + (dl ? dl.slice(8, 10) + '/' + dl.slice(5, 7) : 'trống')); dlDoi.push({ tab: tab, dong: dong, ten: tenS, maDon: x.maDon || '', cu: cuNay, moi: dl });   // 22/11: thông báo Bán hàng
        }
      });
    });
    if (loi.length) return sach_({ ok: false, msg: 'Chưa lưu gì: ' + loi.slice(0, 4).join('; ') + '.' });
    if (lech.length && !p.boQua) return sach_({ ok: false, xungDot: true, msg: lech.slice(0, 4).join('; ') + (lech.length > 4 ? ' … (' + lech.length + ' chỗ)' : '') + '. Bấm OK để vẫn ghi số bạn nhập, Hủy để tải lại.' });
    ghi.forEach(function(g) { var r = g[0].getRange(g[1], g[2]); r.setValue(g[3]); if (typeof g[3] === 'number') r.setNumberFormat('0.####'); });
    if (ghi.length) { SpreadsheetApp.flush(); dhXoaCacheDon_(); try { ghiLog_(q.me, 'Sửa bảng đơn', ghi.length + ' ô', '', doi.join(' | ').slice(0, 450)); } catch (eLog) {} try { if (typeof dthGhiWeb_ === 'function') dthGhiWeb_(dlDoi, q.me); } catch (eDH) {} }
    return sach_({ ok: true, n: ghi.length, khongDoi: !ghi.length,
      msg: (ghi.length ? 'Đã lưu ' + ghi.length + ' ô vào Sheet.' : 'Không có thay đổi.') + (boFx.length ? ' Ô ' + boFx.slice(0, 3).join(', ') + (boFx.length > 3 ? '…' : '') + ' là CÔNG THỨC trong Sheet nên web không ghi đè.' : '') });
  } catch (e) { return sach_({ ok: false, msg: 'Không ghi được vào Sheet: ' + (e && e.message || e) });
  } finally { try { lock.releaseLock(); } catch (e2) {} }
}

/* ===== 21/11 (chủ dự án + quan-ly-van-hanh): HẠN RIÊNG TỪNG MÃ – mục tiêu NỘI BỘ để 1 mã đi sớm hơn deadline cả đơn.
   Lưu ở sheet ẩn HanRiengMa (file KPI), KHÔNG đổi deadline Sheet đơn (hạn hứa khách). Khóa = mã đơn | tab | tên chuẩn.
   Người đặt như gắn ★ (dhCoUu_ + chủ sở hữu). Bắt buộc lý do; không cho đặt muộn hơn deadline dòng. Mã đã xong (thiếu 0) / hủy: tự hết tác dụng.
   Mô phỏng: dòng có hạn riêng lên bậc 1 (như trễ / ★) và xếp theo hạn riêng -> các đơn khác tự tính lại ngày dự kiến. ===== */
var DH_HR_SHEET = 'HanRiengMa', DH_HR_COT = ['Khoa', 'Han', 'LyDo', 'NguoiGan', 'MaNV', 'ThoiDiem', 'HanCu'];
function dhHrKhoa_(maDon, tab, ten) { return String(maDon || '').trim() + '|' + String(tab || '').trim() + '|' + plChuan_(ten); }
function dhHanRiengDoc_() { var m = {}; docAnToan_(DH_HR_SHEET).forEach(function(r) { var k = String(r.Khoa || '').replace(/^'/, ''), h = ngayVN_(r.Han); if (k && h) m[k] = { han: h, ly: String(r.LyDo || ''), ai: String(r.NguoiGan || ''), luc: String(r.ThoiDiem || '') }; }); return m; }
function dhGanHanRieng_(ds) { var m = dhHanRiengDoc_(); if (!Object.keys(m).length) return; (ds || []).forEach(function(o) { if (!(o.thieu > 0) || o.phu) return; var h = m[dhHrKhoa_(o.maDon, o.tab, o.ten)]; if (h) o.hanRieng = h; }); }
function luuHanRieng(token, p) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  if (!dhCoUu_(q.me) && !q.me.laOwner) return sach_({ ok: false, msg: 'Chỉ Ban điều hành (Giám đốc, Phó GĐ sản xuất, chị Kim Loan) được đặt hạn riêng.' });
  p = p || {}; var ma = String(p.maDon || '').trim().slice(0, 80), tab = String(p.tab || '').trim().slice(0, 60), ten = String(p.ten || '').trim().slice(0, 200);
  var han = String(p.han || '').trim(), ly = String(p.ly || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, 200);
  if (!ma || ma === '(không mã)' || !tab || !ten) return sach_({ ok: false, msg: 'Thiếu mã đơn / tab / tên hàng.' });
  if (han && !/^\d{4}-\d\d-\d\d$/.test(han)) return sach_({ ok: false, msg: 'Ngày không hợp lệ.' });
  var o = null; try { o = (dhDocDon_(false).don || []).filter(function(x) { return !x.phu && String(x.maDon || '') === ma && x.tab === tab && plChuan_(x.ten) === plChuan_(ten); })[0]; } catch (e) {}
  if (han) {
    if (!o || !(o.thieu > 0)) return sach_({ ok: false, msg: 'Không thấy mã này còn phải làm trong đơn ' + ma + ' (có thể đã xong / hủy).' });
    if (!ly) return sach_({ ok: false, msg: 'Ghi ngắn lý do đặt hạn riêng.' });
    if (han < homNayVN_()) return sach_({ ok: false, msg: 'Hạn riêng phải từ hôm nay trở đi.' });
    if (o.dl && han >= o.dl) return sach_({ ok: false, msg: 'Hạn riêng phải SỚM hơn deadline của dòng (' + o.dl.split('-').reverse().join('/') + ') – không thì không có tác dụng.' });
  }
  var k = dhHrKhoa_(ma, tab, ten), lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (eL) { return sach_({ ok: false, msg: 'Đang có người lưu – thử lại sau vài giây.' }); }
  try {
    var sh = ss_().getSheetByName(DH_HR_SHEET);
    if (!sh) { sh = ss_().insertSheet(DH_HR_SHEET); sh.getRange(1, 1, 1, DH_HR_COT.length).setValues([DH_HR_COT]).setFontWeight('bold'); sh.setFrozenRows(1); sh.getRange(2, 1, sh.getMaxRows() - 1, DH_HR_COT.length).setNumberFormat('@'); try { sh.hideSheet(); } catch (eH) {} xoaCache_(DH_HR_SHEET); }
    var cu = docAnToan_(DH_HR_SHEET).filter(function(r) { return String(r.Khoa || '').replace(/^'/, '') === k; }), hanCu = cu.length ? ngayVN_(cu[cu.length - 1].Han) : '';
    cu.map(function(r) { return r._row; }).sort(function(a, b) { return b - a; }).forEach(function(r) { sh.deleteRow(r); });
    xoaCache_(DH_HR_SHEET);
    if (han) them_(DH_HR_SHEET, { Khoa: k, Han: han, LyDo: ly, NguoiGan: (q.me.ten || q.me.tk || '').slice(0, 60), MaNV: String(q.me.maNV || ''), ThoiDiem: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'), HanCu: hanCu });
    ghiLog_(q.me, 'Hạn riêng mã', k.slice(0, 160), hanCu, han ? han + ' · ' + ly : 'bỏ');   // lịch sử: ai, lúc nào, hạn cũ -> mới, lý do
    try { CacheService.getScriptCache().remove('DBK_MP'); } catch (eC) {}
    return sach_({ ok: true, hanRieng: han ? { han: han, ly: ly, ai: (q.me.ten || q.me.tk || ''), luc: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm') } : null,
      msg: han ? 'Đã đặt hạn riêng ' + han.split('-').reverse().join('/') + ' cho ' + ten + ' (đơn ' + ma + '). Deadline với khách không đổi.' : 'Đã bỏ hạn riêng của ' + ten + '.' });
  } finally { lock.releaseLock(); }
}

/* ===== THEO DÕI HÀNG LẺ + POD (05/12/2026, chủ dự án) =====
   Làn đơn lẻ (Web lẻ Thường · Web lẻ Custom · POD) có người phụ trách riêng: Lâm (PP In UV, C160) → Thắng (PP Hoàn thiện, C477) → Linh (PP Đóng gói, C191) → gửi khách.
   Mỗi CÂY có 1 tem QR (link web ?hl=<mã cây>). Ai quét = bộ phận đó nhận: Lâm quét = đã in UV · Thắng quét = Hoàn thiện nhận · Linh quét = Đóng gói nhận;
   Linh quét ở chế độ "Gửi khách" = đã giao khách. Hỏng → làm lại tại công đoạn (giữ hạn). Mọi lần quét ghi nối vào sheet HangLeTheoDoi (CSDL KPI).
   Web tự ghi ngược số lũy kế vào cột UV / Hoàn thiện / Đóng gói / Hàng đi của dòng đơn trong Sheet đơn (chỉ tăng, không ghi đè ô công thức).
   Quyền (chủ dự án chốt 05/12): chỉ 3 người trên + chủ sở hữu. */
var HL_SHEET = 'HangLeTheoDoi', HL_COT = ['Luc', 'Id', 'Tab', 'MaDon', 'Ten', 'Sku', 'Cay', 'HanhDong', 'BoPhan', 'VeCD', 'Nguoi', 'HoTen', 'GhiChu', 'VanDon'];
var HL_MAU_GUI = '#c6efce', HL_MAU_COT = 40;   // 06/12 (chủ dự án): màu dòng đã gửi khách trên Sheet đơn + tab HT
var HL_NGUOI = { C160: 'UV', C477: 'HT', C191: 'DG' }, HL_THU = { CHO: 0, UV: 1, HT: 2, DG: 3, GUI: 4 }, HL_TEN = { CHO: 'Chưa in', UV: 'Đã in UV', HT: 'Đang Hoàn thiện', DG: 'Đóng gói đã nhận', GUI: 'Đã gửi khách', LAI: 'Làm lại' };
function hlLaTab_(t) { t = String(t || '').toUpperCase().trim(); return t === 'WEB LẺ CUSTOM' || t === 'WEB LẺ ĐƠN THƯỜNG' || /^POD/.test(t); }
function hlQuyen_(token, xem) {
  var me = docPhien_(token);
  if (!me) return { loi: sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' }) };
  if (me.vaiTro === 'BH') return xem ? { me: me, bp: '', chu: false, xem: true } : { loi: sach_({ ok: false, msg: 'Tài khoản Bán hàng chỉ xem được tab Hàng lẻ + POD.' }) };   // 05/12 tối: Bán hàng chỉ xem
  var bp = hlBpCua_(me.maNV);
  if (!me.laOwner && !bp) return { loi: sach_({ ok: false, msg: 'Tab Hàng lẻ chỉ mở cho Lâm (In UV), Thắng (Hoàn thiện), Linh (Đóng gói), người quét thay và ban điều hành phụ trách.' }) };
  return { me: me, bp: bp, chu: !!me.laOwner };
}
/* 06/12 (chủ dự án): NGƯỜI QUÉT THAY khi Lâm / Thắng / Linh nghỉ. Mặc định 3 trưởng phòng: TP In UV C083, TP Hoàn thiện C043, TP Đóng gói C069 (Tuyết Anh).
   Ban điều hành thêm / bớt mã NV trên web (ô "👥 Người quét thay") – lưu Script Properties HL_THAY = {MaNV: 'UV'|'HT'|'DG'}. Nhật ký quét luôn ghi đúng tên người quét thật. */
var HL_THAY_MD = { C083: 'UV', C043: 'HT', C069: 'DG' };
function hlThayDs_() {
  var v = null; try { v = PropertiesService.getScriptProperties().getProperty('HL_THAY'); } catch (e) {}
  if (v === null || v === undefined || v === '') { var o = {}; Object.keys(HL_THAY_MD).forEach(function(k) { o[k] = HL_THAY_MD[k]; }); return o; }
  try { var x = JSON.parse(v); return (x && typeof x === 'object') ? x : {}; } catch (e2) { return {}; }
}
function hlBpCua_(ma) {
  ma = String(ma || '').trim().toUpperCase(); if (!ma) return '';
  if (HL_NGUOI[ma]) return HL_NGUOI[ma];
  var t = hlThayDs_()[ma]; return (t === 'UV' || t === 'HT' || t === 'DG') ? t : '';
}
function hlThayKq_() {
  var ten = {}, tk = {};
  try { doc_('NhanSu').forEach(function(r) { ten[String(r.MaNV || '').trim().toUpperCase()] = String(r.HoTen || ''); }); } catch (e) {}
  try { doc_('TaiKhoan').forEach(function(r) { var m = String(r.MaNV || '').trim().toUpperCase(); if (m && String(r.TrangThai).trim() === 'Đang dùng') tk[m] = String(r.TenDangNhap || ''); }); } catch (e) {}
  var ds = [], t = hlThayDs_();
  Object.keys(HL_NGUOI).forEach(function(m) { ds.push({ ma: m, bp: HL_NGUOI[m], ten: ten[m] || '', tk: tk[m] || '', chinh: 1 }); });
  Object.keys(t).forEach(function(m) { if (!HL_NGUOI[m]) ds.push({ ma: m, bp: t[m], ten: ten[m] || '', tk: tk[m] || '', chinh: 0 }); });
  return sach_({ ok: true, ds: ds });
}
function hlThayLay(token) {
  var q = hlQuyen_(token); if (q.loi) return q.loi;
  if (!q.chu) return sach_({ ok: false, msg: 'Chỉ ban điều hành xem / sửa danh sách người quét thay.' });
  return hlThayKq_();
}
/* bp = 'UV' | 'HT' | 'DG' để thêm / đổi; bp rỗng để bỏ */
function hlThayLuu(token, ma, bp) {
  var q = hlQuyen_(token); if (q.loi) return q.loi;
  if (!q.chu) return sach_({ ok: false, msg: 'Chỉ ban điều hành sửa danh sách người quét thay.' });
  ma = String(ma || '').trim().toUpperCase(); bp = String(bp || '').trim().toUpperCase();
  if (!/^[A-Z]{1,4}\d{1,6}$/.test(ma)) return sach_({ ok: false, msg: 'Mã nhân viên không hợp lệ (vd. C083).' });
  if (HL_NGUOI[ma]) return sach_({ ok: false, msg: ma + ' là người phụ trách chính, không cần thêm.' });
  if (bp && !/^(UV|HT|DG)$/.test(bp)) return sach_({ ok: false, msg: 'Bộ phận phải là In UV / Hoàn thiện / Đóng gói.' });
  if (bp && !doc_('NhanSu').some(function(r) { return String(r.MaNV || '').trim().toUpperCase() === ma; })) return sach_({ ok: false, msg: 'Không thấy mã ' + ma + ' trong danh sách nhân sự.' });
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var t = hlThayDs_(); if (bp) t[ma] = bp; else delete t[ma];
    PropertiesService.getScriptProperties().setProperty('HL_THAY', JSON.stringify(t));
  } finally { lock.releaseLock(); }
  try { them_('NhatKyThaoTac', { ThoiDiem: new Date(), TenDangNhap: q.me.tk, HoTen: q.me.ten || '', HanhDong: 'Hàng lẻ: người quét thay', ChiTiet: ma, GiaTriCu: '', GiaTriMoi: bp || '(bỏ)' }); } catch (e) {}
  return hlThayKq_();
}
function hlBam_(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h.toString(36); }
function hlId_(o, k) { return hlBam_(String(o.tab).toUpperCase().trim() + '|' + String(o.maDon || '').trim() + '|' + String(o.ten || '').trim()) + '-' + k; }
function hlSheet_() {
  var ss = ss_(), sh = ss.getSheetByName(HL_SHEET);
  if (!sh) { sh = ss.insertSheet(HL_SHEET); sh.getRange(1, 1, 1, HL_COT.length).setValues([HL_COT]); try { sh.setFrozenRows(1); } catch (e) {} xoaCache_(HL_SHEET); }
  return sh;
}
function hlNgay_(v) { if (v instanceof Date) return Utilities.formatDate(v, TZ_VN, 'yyyy-MM-dd HH:mm'); return String(v || '').slice(0, 16); }
function hlCustom_(o) { return [o.phoi, o.chuThich].map(function(x) { return String(x || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean).filter(function(x, i, a) { return a.indexOf(x) === i; }).join(' · ').slice(0, 300); }
/* Trạng thái mọi cây đơn lẻ đang mở (+ cây đã gửi 7 ngày gần nhất từ nhật ký) */
function hlTinh_() {
  var d = dhDocDon_(false), cay = {}, ds = [], hn = homNayVN_();
  (d.don || []).forEach(function(o) {
    if (!hlLaTab_(o.tab) || !(o.sl > 0) || o.dung) return;
    var n = Math.max(1, Math.round(o.sl)), han = o.dl || dhDlNgam_(o) || '', loai = '';
    try { loai = plPhanLoai_(o.ten, o.ghiChu).loai || ''; } catch (eL) {}
    for (var k = 1; k <= n; k++) {
      var st = (o.daTra || 0) >= k ? 'GUI' : ((o.qua || {}).DG || 0) >= k ? 'DG' : ((o.qua || {}).HT || 0) >= k ? 'HT' : ((o.qua || {}).UV || 0) >= k ? 'UV' : 'CHO';
      var x = { id: hlId_(o, k), tab: o.tab, kenh: o.kenh, ma: o.maDon || '', ten: o.ten, sku: o.sku || '', k: k, n: n, st: st, doan: 1, luc: '', ngayDat: o.ngayDat || o.ngayDoan || '', han: han, custom: hlCustom_(o), dong: o.dong, mo: 1, loai: loai };
      cay[x.id] = x; ds.push(x);
    }
  });
  var nk = doc_(HL_SHEET).slice().sort(function(a, b) { return hlNgay_(a.Luc) < hlNgay_(b.Luc) ? -1 : 1; }), tu7 = dhCongNgay_(hn, -7);
  nk.forEach(function(r) {
    var id = String(r.Id || ''), x = cay[id], hd = String(r.HanhDong || ''), luc = hlNgay_(r.Luc);
    if (!x) {   // dòng đã rời Sheet (giao xong chuyển HT) – chỉ giữ để hiện tab Đã gửi 7 ngày
      if (hd !== 'GUI' || luc.slice(0, 10) < tu7) return;
      x = cay[id] = { id: id, tab: r.Tab, kenh: DH_NHAN_TAB[r.Tab] || r.Tab, ma: r.MaDon, ten: r.Ten, sku: r.Sku, k: Number(String(r.Cay).split('/')[0]) || 1, n: Number(String(r.Cay).split('/')[1]) || 1, st: 'GUI', luc: luc, han: '', custom: '', mo: 0 };
      ds.push(x);
    }
    x.doan = 0; x.luc = luc; x.nguoi = String(r.HoTen || r.Nguoi || '');
    if (hd === 'NHAN' || hd === 'SUA') { x.st = String(r.BoPhan || x.st); delete x.lai; delete x.lyDo; }
    else if (hd === 'GUI') { x.st = 'GUI'; x.vanDon = String(r.VanDon || ''); delete x.lai; }
    else if (hd === 'HONG') { x.lai = String(r.VeCD || 'UV'); x.lyDo = String(r.GhiChu || ''); x.soLai = (x.soLai || 0) + 1; }
  });
  ds = ds.filter(function(x) { return x.st !== 'GUI' || (x.luc && x.luc.slice(0, 10) >= tu7); });
  ds.forEach(function(x) { x.tre = !!(x.han && x.st !== 'GUI' && x.han < hn); });
  return { ds: ds, luc: d.luc };
}
/* 05/12 tối (chủ dự án: 3 bạn bán hàng lẻ làm việc trực tiếp với khách cần nắm tình trạng đơn): tài khoản Bán hàng (BH) CHỈ XEM + tra cứu.
   Chỉ layHangLe và hlXem đặt __CHO_BH – mọi hàm ghi (hlQuet, hlThayLuu, …) vẫn bị docPhien_ chặn với BH. Bản cho BH bỏ tên người quét và số dòng Sheet. */
function layHangLe(token) {
  __CHO_BH = true;
  var q = hlQuyen_(token, true); if (q.loi) return q.loi;
  var t = hlTinh_(), url = '';
  if (q.xem) return sach_({ ok: true, xem: true, ds: t.ds.map(function(x) { var y = {}; for (var k in x) if (k !== 'nguoi' && k !== 'dong') y[k] = x[k]; return y; }), luc: t.luc, url: '', bp: '', chu: false, ten: q.me.ten || '', hn: homNayVN_() });
  try { url = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  return sach_({ ok: true, ds: t.ds, luc: t.luc, url: url, bp: q.bp, chu: q.chu, ten: q.me.ten || '', hn: homNayVN_() });
}
/* cheDo: NHAN (bộ phận của người quét; chủ sở hữu chọn opt.bp) · GUI (Linh / chủ sở hữu) · HONG (opt.ve = UV/HT/DG, opt.lyDo) · SUA (chủ sở hữu đặt lại trạng thái opt.bp) */
function hlQuet(token, ids, cheDo, opt) {
  var q = hlQuyen_(token); if (q.loi) return q.loi;
  opt = opt || {}; cheDo = String(cheDo || 'NHAN').toUpperCase();
  ids = (ids || []).map(function(s) { var m = String(s || '').match(/(?:hl=)?([0-9a-z]{3,9}-\d{1,3})\s*$/i); return m ? m[1].toLowerCase() : ''; }).filter(Boolean).filter(function(x, i, a) { return a.indexOf(x) === i; }).slice(0, 200);
  if (!ids.length) return sach_({ ok: false, msg: 'Không đọc được mã cây trên tem.' });
  var bp = q.chu ? String(opt.bp || q.bp || '').toUpperCase() : q.bp;
  if (cheDo === 'NHAN' && !HL_THU[bp]) return sach_({ ok: false, msg: 'Chọn bộ phận nhận (UV / Hoàn thiện / Đóng gói).' });
  if (cheDo === 'GUI' && !(q.chu || q.bp === 'DG')) return sach_({ ok: false, msg: 'Chỉ Đóng gói xác nhận gửi khách.' });
  if (cheDo === 'SUA' && !q.chu) return sach_({ ok: false, msg: 'Chỉ ban điều hành sửa trạng thái.' });
  if (cheDo === 'HONG' && (!{ UV: 1, HT: 1, DG: 1 }[String(opt.ve || '').toUpperCase()] || !String(opt.lyDo || '').trim())) return sach_({ ok: false, msg: 'Chọn công đoạn làm lại và ghi lý do hỏng.' });
  khoa_(); hlSheet_();
  var t = hlTinh_(), map = {}; t.ds.forEach(function(x) { map[x.id] = x; });
  var now = new Date(), luc = Utilities.formatDate(now, TZ_VN, 'yyyy-MM-dd HH:mm'), ghi = [], kq = [], dongDoi = {};
  ids.forEach(function(id) {
    var x = map[id];
    if (!x || (!x.mo && cheDo !== 'GUI')) { kq.push({ id: id, ok: false, msg: 'Không thấy cây này trong đơn lẻ đang mở (đã giao xong hoặc tem cũ).' }); return; }
    var canh = '', hd = cheDo, bpGhi = '';
    if (cheDo === 'NHAN' || cheDo === 'SUA') {
      bpGhi = bp;
      if (cheDo === 'NHAN' && !x.lai && x.st === bp) { kq.push(hlKq_(x, false, 'Đã nhận rồi (' + HL_TEN[bp] + (x.luc ? ' lúc ' + x.luc.slice(11) + ' ' + x.luc.slice(8, 10) + '/' + x.luc.slice(5, 7) : '') + ').', true)); return; }
      if (cheDo === 'NHAN' && x.st === 'GUI') { kq.push(hlKq_(x, false, 'Cây này đã gửi khách.')); return; }
      if (cheDo === 'NHAN' && !x.lai && HL_THU[bp] > HL_THU[x.st] + 1) canh = 'Nhảy bước: cây đang "' + HL_TEN[x.st] + '"';
      if (cheDo === 'NHAN' && !x.lai && HL_THU[bp] < HL_THU[x.st]) canh = 'Cây đã qua "' + HL_TEN[x.st] + '" – ghi quay lại ' + HL_TEN[bp];
      x.st = bp; delete x.lai;
    } else if (cheDo === 'GUI') {
      if (x.st === 'GUI') { kq.push(hlKq_(x, false, 'Đã ghi gửi khách rồi.', true)); return; }
      if (x.st !== 'DG') canh = 'Gửi khi chưa ghi Đóng gói nhận';
      x.st = 'GUI';
    } else if (cheDo === 'HONG') { x.lai = String(opt.ve).toUpperCase(); }
    ghi.push({ Luc: luc, Id: id, Tab: x.tab, MaDon: x.ma, Ten: x.ten, Sku: x.sku, Cay: x.k + '/' + x.n, HanhDong: hd, BoPhan: bpGhi, VeCD: cheDo === 'HONG' ? x.lai : '', Nguoi: q.me.tk || '', HoTen: q.me.ten || '', GhiChu: String(opt.lyDo || opt.ghiChu || '').slice(0, 200), VanDon: cheDo === 'GUI' ? String(opt.vanDon || '').slice(0, 60) : '' });
    x.luc = luc; if (x.dong) dongDoi[x.tab + '|' + x.dong] = 1;
    kq.push(hlKq_(x, true, canh));
  });
  if (ghi.length) themNhieu_(HL_SHEET, ghi);
  var sheet = '', chuyen = [];
  try { sheet = hlGhiSheet_(t.ds, dongDoi); } catch (e) { sheet = 'Chưa ghi được Sheet đơn: ' + String(e && e.message || e).slice(0, 150); }
  if (cheDo === 'GUI') { try { chuyen = hlChuyenHT_(t.ds, kq.filter(function(k) { return k.ok; }).map(function(k) { var x = map[k.id]; return x.tab + '|' + x.ma; }), q.me); } catch (e2) { sheet += (sheet ? ' · ' : '') + 'Chưa chuyển được sang tab HT: ' + String(e2 && e2.message || e2).slice(0, 150); } }
  return sach_({ ok: true, kq: kq, n: ghi.length, sheet: sheet, chuyen: chuyen, luc: luc });
}
function hlKq_(x, ok, msg, trung) { return { id: x.id, ok: ok, trung: !!trung, msg: msg || '', ma: x.ma, sku: x.sku, ten: x.ten, custom: x.custom, k: x.k, n: x.n, st: x.st, lai: x.lai || '', ten2: HL_TEN[x.lai ? 'LAI' : x.st], kenh: x.kenh, han: x.han || '', tre: !!x.tre }; }
/* Ghi ngược số lũy kế vào Sheet đơn cho các dòng vừa đổi: UV / HT / DG = số cây đã tới công đoạn đó trở đi; Hàng đi = số cây đã gửi. Chỉ tăng. */
function hlGhiSheet_(ds, dongDoi) {
  var keys = Object.keys(dongDoi); if (!keys.length) return '';
  var ss = SpreadsheetApp.openById(DH_SHEET_ID), meta = {}, loi = [], so = 0;
  keys.forEach(function(kd) {
    var tab = kd.split('|')[0], dong = Number(kd.split('|')[1]), sh = dhTabGhi_(ss, tab); if (!sh || dong < 2) return;
    var m = meta[tab] || (meta[tab] = dhMetaTab_(sh, tab)); if (!m) return;
    var cay = ds.filter(function(x) { return x.tab === tab && x.dong === dong; }); if (!cay.length) return;
    var den = function(st) { return cay.filter(function(x) { var s = x.lai ? x.lai : x.st, r = HL_THU[s]; if (x.lai) r = HL_THU[x.lai] - 1; return r >= HL_THU[st]; }).length; };
    var ten0 = String(sh.getRange(dong, m.ten + 1).getValue() || '').replace(/\s+/g, ' ').trim();
    if (plChuan_(ten0) !== plChuan_(cay[0].ten)) { loi.push('dòng ' + dong + ' tab ' + tab + ' đã đổi'); return; }
    [['UV', m.qty && m.qty.UV], ['HT', m.qty && m.qty.HT], ['DG', m.qty && m.qty.DG], ['GUI', m.tra]].forEach(function(p) {
      if (p[1] == null || p[1] < 0) return;
      var o = sh.getRange(dong, p[1] + 1); if (o.getFormula && o.getFormula()) return;
      var cu = dhSo_(o.getValue()) || 0, moi = den(p[0]);
      if (moi > cu) { o.setValue(moi); so++; }
    });
    if (cay.length && cay.every(function(x) { return x.st === 'GUI'; })) hlTo_(sh, dong, 1);   // 06/12: dòng đã gửi đủ -> tô xanh cho Kim Loan dễ thấy
  });
  if (so) { try { dhXoaCacheDon_(); } catch (e) {} }
  return loi.length ? 'Sheet đơn: ' + loi.join('; ') : '';
}

/* 06/12 (chủ dự án): đơn lẻ đã GỬI KHÁCH ĐỦ mọi cây (mọi dòng của mã đơn trong tab, không dòng tạm dừng) -> chép cả đơn sang tab HT-<năm> (theo tên cột, tô xanh) rồi xóa khỏi tab kênh
   – đúng cách Kim Loan vẫn làm tay (DH_TAB_HT). Ghi nhật ký HanhDong = CHUYEN_HT. */
function hlTabHT_(ss) {
  var nam = Utilities.formatDate(new Date(), TZ_VN, 'yyyy'), ds = ss.getSheets().filter(function(sh) { return DH_TAB_HT.test(String(sh.getName()).trim()); });
  return ds.filter(function(sh) { return String(sh.getName()).indexOf(nam) >= 0; })[0] || ds.sort(function(a, b) { return a.getName() < b.getName() ? 1 : -1; })[0] || null;
}
/* 06/12 (kết quả 🔎 trên Sheet thật: WEB LẺ ĐƠN THƯỜNG khóa J:J, POD-A.BÁCH khóa A:H – tài khoản chạy web không sửa được):
   vùng khóa mà tài khoản chạy web KHÔNG sửa được -> [{a1, c1, c2}] (cả trang: c1 = 1, c2 = 9999) */
function hlChuCot_(n) { var t = ''; while (n > 0) { var m = (n - 1) % 26; t = String.fromCharCode(65 + m) + t; n = Math.floor((n - 1) / 26); } return t; }
function hlKhoa_(sh) {
  var out = [];
  try {
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function(p) { if (!p.canEdit()) out.push({ a1: 'cả trang', c1: 1, c2: 9999 }); });
    sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function(p) { if (p.canEdit()) return; var r = p.getRange(); out.push({ a1: r.getA1Notation(), c1: r.getColumn(), c2: r.getColumn() + r.getNumColumns() - 1 }); });
  } catch (e) {}
  return out;
}
/* Tô xanh dòng đã gửi; vướng vùng khóa thì tô phần cột sau vùng khóa cuối cùng */
function hlTo_(sh, dong, n) {
  var het = Math.min(Math.max(1, sh.getLastColumn()), HL_MAU_COT);
  try { sh.getRange(dong, 1, n, het).setBackground(HL_MAU_GUI); return; } catch (e) {}
  var tu = 1; hlKhoa_(sh).forEach(function(k) { if (k.c2 + 1 > tu) tu = k.c2 + 1; });
  if (tu <= het) { try { sh.getRange(dong, tu, n, het - tu + 1).setBackground(HL_MAU_GUI); } catch (e2) {} }
}
function hlChuyenHT_(ds, donKeys, me) {
  donKeys = donKeys.filter(function(k, i, a) { return k && a.indexOf(k) === i; }); if (!donKeys.length) return [];
  var d = dhDocDon_(false), ss = SpreadsheetApp.openById(DH_SHEET_ID), ht = hlTabHT_(ss), out = [], xoa = {}, nk = [];
  if (!ht) return ['Không thấy tab HT-<năm> trong Sheet đơn – chưa chuyển.'];
  var khHT = hlKhoa_(ht); if (khHT.length) return ['Tab ' + ht.getName() + ' đang khóa vùng ' + khHT.map(function(k) { return k.a1; }).join(', ') + ' – chưa chuyển (dòng đã tô xanh để chuyển tay).'];
  var htMeta = dhMetaTab_(ht, ht.getName()); if (!htMeta) return ['Không đọc được tiêu đề tab ' + ht.getName() + '.'];
  var htCot = Math.max(1, ht.getLastColumn()), htHdr = ht.getRange(htMeta.hdr, 1, 1, htCot).getValues()[0].map(function(x) { return plChuan_(String(x == null ? '' : x)); });
  var khoa = {}, cayCua = {}; ds.forEach(function(x) { var k = x.tab + '|' + x.dong; (cayCua[k] = cayCua[k] || []).push(x); });
  donKeys.forEach(function(dk) {
    var tab = dk.split('|')[0], ma = dk.slice(tab.length + 1);
    var dong = (d.don || []).filter(function(o) { return o.tab === tab && (o.maDon || '') === ma && o.sl > 0; });
    if (!dong.length || dong.some(function(o) { return o.dung; })) return;
    var du = dong.every(function(o) { var c = cayCua[o.tab + '|' + o.dong] || []; return c.length >= Math.max(1, Math.round(o.sl)) && c.every(function(x) { return x.st === 'GUI'; }); });
    if (!du) return;
    var src = dhTabGhi_(ss, tab); if (!src) return;
    if (!(tab in khoa)) khoa[tab] = hlKhoa_(src);
    if (khoa[tab].length) { out.push(ma + ': tab ' + tab + ' đang khóa vùng ' + khoa[tab].map(function(k) { return k.a1; }).join(', ') + ' (tài khoản chạy web không được sửa) – chưa chuyển sang HT, dòng đã tô xanh để chuyển tay.'); return; }
    var m = dhMetaTab_(src, tab); if (!m) return;
    var sCot = Math.max(1, src.getLastColumn()), sHdr = src.getRange(m.hdr, 1, 1, sCot).getValues()[0].map(function(x) { return plChuan_(String(x == null ? '' : x)); });
    var map = htHdr.map(function(h, i) { if (i === 0) return 0; if (!h) return -1; var j = sHdr.indexOf(h); return j; });
    var rows = [], sai = false;
    dong.slice().sort(function(a, b) { return a.dong - b.dong; }).forEach(function(o, i) {
      var v = src.getRange(o.dong, 1, 1, sCot).getValues()[0];
      if (plChuan_(String(v[m.ten] || '')) !== plChuan_(o.ten)) { sai = true; return; }
      var r = map.map(function(j) { return j >= 0 ? v[j] : ''; });
      if (i === 0 && !String(r[0] || '').trim()) r[0] = ma;
      rows.push(r);
    });
    if (sai || !rows.length) { out.push(ma + ': dòng trong Sheet vừa đổi – chưa chuyển, để Kim Loan chuyển tay.'); return; }
    var r0 = ht.getLastRow() + 1;
    ht.getRange(r0, 1, rows.length, htCot).setValues(rows);
    hlTo_(ht, r0, rows.length);
    dong.forEach(function(o) { (xoa[tab] = xoa[tab] || []).push(o.dong); });
    nk.push({ Luc: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'), Id: '', Tab: tab, MaDon: ma, Ten: dong.length + ' dòng', HanhDong: 'CHUYEN_HT', BoPhan: ht.getName(), Nguoi: me.tk || '', HoTen: me.ten || '' });
    out.push(ma + ' → ' + ht.getName());
  });
  Object.keys(xoa).forEach(function(tab) { var src = dhTabGhi_(ss, tab); xoa[tab].sort(function(a, b) { return b - a; }).forEach(function(r) { try { src.deleteRow(r); } catch (eX) { out.push('Đã chép sang HT nhưng chưa xóa được dòng ' + r + ' ở tab ' + tab + ' – xóa tay: ' + String(eX && eX.message || eX).slice(0, 80)); } }); });
  if (nk.length) { themNhieu_(HL_SHEET, nk); try { dhXoaCacheDon_(); } catch (e) {} }
  return out;
}
/* 06/12 (chủ dự án): MỌI tài khoản đăng nhập quét tem đều XEM được thông tin cây (chỉ xem, không ghi) */
function hlXem(token, ma) {
  __CHO_BH = true;   // 05/12 tối: Bán hàng xem thông tin cây (chỉ đọc)
  var me = docPhien_(token);
  if (!me) return sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' });
  var m = String(ma || '').match(/(?:hl=)?([0-9a-z]{3,9}-\d{1,3})\s*$/i), id = m ? m[1].toLowerCase() : '';
  if (!id) return sach_({ ok: false, msg: 'Tem không đúng định dạng.' });
  var x = hlTinh_().ds.filter(function(y) { return y.id === id; })[0];
  var ls = doc_(HL_SHEET).filter(function(r) { return String(r.Id) === id; }).map(function(r) { return { luc: hlNgay_(r.Luc), hd: String(r.HanhDong), bp: String(r.BoPhan || ''), ve: String(r.VeCD || ''), ai: String(r.HoTen || r.Nguoi || ''), gc: String(r.GhiChu || '') }; }).slice(-12);
  if (me.vaiTro === 'BH') ls = ls.map(function(l) { var y = {}; for (var k in l) if (k !== 'ai') y[k] = l[k]; return y; });   // Bán hàng: không cần tên người quét
  if (!x) return sach_({ ok: true, khong: true, ls: ls, msg: 'Cây này không còn trong đơn lẻ đang mở (đã giao xong và chuyển HT, hoặc tem cũ).' });
  return sach_({ ok: true, x: { ma: x.ma, sku: x.sku, ten: x.ten, custom: x.custom, kenh: x.kenh, k: x.k, n: x.n, han: x.han, tre: x.tre, st: x.lai ? 'LAI' : x.st, tt: x.lai ? 'Làm lại tại ' + ({ UV: 'In UV', HT: 'Hoàn thiện', DG: 'Đóng gói' }[x.lai]) : HL_TEN[x.st], lyDo: x.lyDo || '' }, ls: ls });
}

/* 06/12 (chủ dự án hỏi "có thực sự thao tác được trên Sheet không hay bị chặn"): KIỂM TRA KHÔNG SỬA GÌ – tài khoản chạy web, tab kênh lẻ + HT-<năm>,
   cột sẽ ghi, vùng / trang bị khóa và tài khoản chạy web có được sửa không (canEdit), có xóa dòng được không (dòng giao với vùng khóa). Chỉ ban điều hành. */
function hlKiemTraGhi(token) {
  var q = hlQuyen_(token); if (q.loi) return q.loi;
  if (!q.chu) return sach_({ ok: false, msg: 'Chỉ ban điều hành chạy kiểm tra.' });
  var ss = SpreadsheetApp.openById(DH_SHEET_ID), kq = [], ai = '';
  try { ai = Session.getEffectiveUser().getEmail() || ''; } catch (e) {}
  var tabs = ss.getSheets().filter(function(sh) { return hlLaTab_(String(sh.getName()).trim()); }), ht = hlTabHT_(ss);
  if (ht) tabs.push(ht);
  tabs.forEach(function(sh) {
    var ten = String(sh.getName()).trim(), m = dhMetaTab_(sh, ten), r = { tab: ten, cot: {}, khoa: [], loi: [] };
    if (!m) { if (sh.getLastRow() > 3) r.loi.push('không đọc được dòng tiêu đề'); else r.trong = 1; kq.push(r); return; }   // tab chưa có đơn (vd POD-ECOMSTONE): bỏ qua
    var hdr = sh.getRange(m.hdr, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
    [['UV', m.qty && m.qty.UV], ['Hoàn thiện', m.qty && m.qty.HT], ['Đóng gói', m.qty && m.qty.DG], ['Hàng đi', m.tra]].forEach(function(p) { r.cot[p[0]] = p[1] == null || p[1] < 0 ? '' : String(hdr[p[1]] || ''); if (!r.cot[p[0]] && ten === sh.getName() && hlLaTab_(ten)) r.loi.push('không thấy cột ' + p[0]); });
    try {
      sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function(p) { r.khoa.push({ loai: 'cả tab', mo: p.getDescription() || '', sua: p.canEdit() }); });
      sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function(p) { var g = p.getRange(); r.khoa.push({ loai: g ? g.getA1Notation() : 'vùng', mo: p.getDescription() || '', sua: p.canEdit() }); });
    } catch (e) { r.loi.push('không đọc được vùng khóa: ' + String(e && e.message || e).slice(0, 80)); }
    var kh = hlKhoa_(sh), cotGhi = [m.qty && m.qty.UV, m.qty && m.qty.HT, m.qty && m.qty.DG, m.tra].filter(function(c) { return c != null && c >= 0; });
    var chan = cotGhi.filter(function(c) { return kh.some(function(k) { return c + 1 >= k.c1 && c + 1 <= k.c2; }); });
    r.ghi = chan.length ? 0 : 1; r.xoa = kh.length ? 0 : 1;   // 06/12: tách ghi số (4 cột) và chuyển HT (xóa cả dòng)
    if (chan.length) r.loi.push('KHÔNG ghi được số vào cột ' + chan.map(function(c) { return hlChuCot_(c + 1); }).join(', ') + ' (nằm trong vùng khóa)');
    if (kh.length && hlLaTab_(ten)) r.loi.push('ghi số được, nhưng KHÔNG tự chuyển đơn đã gửi sang HT được (xóa dòng vướng vùng khóa ' + kh.map(function(k) { return k.a1; }).join(', ') + ') – dòng vẫn tô xanh để chuyển tay');
    if (kh.length && !hlLaTab_(ten)) r.loi.push('vùng khóa ' + kh.map(function(k) { return k.a1; }).join(', ') + ' – web không chép dòng vào được');
    kq.push(r);
  });
  if (!ht) kq.push({ tab: 'HT-' + Utilities.formatDate(new Date(), TZ_VN, 'yyyy'), cot: {}, khoa: [], loi: ['không có tab HT-<năm> → không tự chuyển được'] });
  return sach_({ ok: true, ai: ai, kq: kq, dat: kq.every(function(r) { return !r.loi.length; }) });
}

/* 06/12 (chủ dự án): BIÊN BẢN GIAO NHẬN THEO NGÀY – các lần quét trong khoảng ngày (tu..den 'yyyy-MM-dd'), kèm kênh / custom của cây nếu còn mở. */
function hlNhatKy(token, tu, den) {
  var q = hlQuyen_(token); if (q.loi) return q.loi;
  tu = String(tu || homNayVN_()).slice(0, 10); den = String(den || tu).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tu) || !/^\d{4}-\d{2}-\d{2}$/.test(den) || den < tu) return sach_({ ok: false, msg: 'Ngày không hợp lệ.' });
  var info = {}; try { hlTinh_().ds.forEach(function(x) { info[x.id] = x; }); } catch (e) {}
  var ds = doc_(HL_SHEET).map(function(r) {
    var luc = hlNgay_(r.Luc), id = String(r.Id || ''), x = info[id] || {};
    return { luc: luc, id: id, tab: String(r.Tab || ''), kenh: DH_NHAN_TAB[r.Tab] || String(r.Tab || ''), ma: String(r.MaDon || ''), ten: String(r.Ten || ''), sku: String(r.Sku || ''), cay: String(r.Cay || ''),
      hd: String(r.HanhDong || ''), bp: String(r.BoPhan || ''), ve: String(r.VeCD || ''), ai: String(r.HoTen || r.Nguoi || ''), gc: String(r.GhiChu || ''), vd: String(r.VanDon || ''), custom: x.custom || '' };
  }).filter(function(r) { var d = r.luc.slice(0, 10); return d >= tu && d <= den; }).sort(function(a, b) { return a.luc < b.luc ? -1 : 1; });
  return sach_({ ok: true, ds: ds, tu: tu, den: den });
}

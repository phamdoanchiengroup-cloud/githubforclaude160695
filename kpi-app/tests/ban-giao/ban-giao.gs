/* ===== BÀN GIAO GIỮA CÁC XƯỞNG – kênh Dealer / Kho / Nội địa / OEM (06/12/2026, chủ dự án) =====
   Chủ dự án: "các xưởng đang bàn giao theo mã sản phẩm kèm số lượng, sau đó đóng gói sẽ chia theo các đơn. Thực tế luôn sản xuất nhiều hơn
   số lượng đặt… nên hiện tại chỉ là bản bàn giao để nắm số lượng giữa các xưởng, chưa liên kết trạng thái đơn hàng. Trừ kênh Dealers thì khi
   BP Hoàn Thiện giao BP Đóng gói sẽ ghi rõ những sản phẩm đó thuộc đơn nào." -> KHÔNG ghi Sheet đơn, KHÔNG đổi trạng thái đơn.
   Chuyên gia (product-manager) góp ý v1: mã SP chọn từ danh mục (mã lạ gắn cờ) · chép phiếu gần nhất · bên nhận Xác nhận / Từ chối, phiếu chờ > 24 giờ tô vàng ·
   phiếu Trả lại xưởng trước / Hỏng – phế · giờ tạo + giờ nhận thật, ngày phiếu lùi tối đa 2 ngày · bảng chênh lệch trong kỳ từng xưởng (nhận − giao − hỏng).
   Mỗi dòng hàng = 1 dòng sheet BanGiaoXuong (CSDL KPI). Quyền: TP / PP xưởng (phiếu liên quan xưởng mình) + ban điều hành (mọi xưởng). */
var BGX_SHEET = 'BanGiaoXuong', BGX_COT = ['Id', 'Dong', 'Loai', 'Ngay', 'TuXuong', 'DenXuong', 'Kenh', 'MaSP', 'Ten', 'SoLuong', 'MaDon', 'GhiChu', 'MaLa',
  'NguoiGiao', 'HoTenGiao', 'LucTao', 'TrangThai', 'SoNhan', 'NguoiNhan', 'HoTenNhan', 'LucNhan', 'GhiChuNhan'];
var BGX_KENH = ['Dealer', 'Kho', 'Nội địa', 'OEM'], BGX_LOAI = { GIAO: 'Giao xưởng sau', TRA: 'Trả lại xưởng trước', HONG: 'Hỏng / phế' };
function bgxQuyen_(token) {
  var me = docPhien_(token);
  if (!me) return { loi: sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' }) };
  var chu = !!me.laOwner || me.vaiTro === 'ADMIN', x = String(me.xuong || '').trim();
  if (!chu && !(me.vaiTro === 'TP' && x)) return { loi: sach_({ ok: false, msg: 'Bàn giao xưởng mở cho trưởng / phó phòng các xưởng và ban điều hành.' }) };
  return { me: me, chu: chu, x: chu ? '' : x };
}
function bgxXuong_() {
  var ten = {}; doc_('PhongBan').forEach(function(p) { if (p.MaXuong) ten[String(p.MaXuong).trim()] = String(p.TenXuong || p.MaXuong); });
  var ds = DH_XUONG_TT.filter(function(m) { return ten[m]; }).map(function(m) { return { ma: m, ten: ten[m] }; });
  return ds.length ? ds : DH_XUONG_TT.map(function(m) { return { ma: m, ten: m }; });
}
function bgxSheet_() {
  var ss = ss_(), sh = ss.getSheetByName(BGX_SHEET);
  if (!sh) { sh = ss.insertSheet(BGX_SHEET); sh.getRange(1, 1, 1, BGX_COT.length).setValues([BGX_COT]); try { sh.setFrozenRows(1); sh.getRange('D:D').setNumberFormat('@'); } catch (e) {} }
  return sh;
}
function bgxDoc_() {
  var sh = ss_().getSheetByName(BGX_SHEET); if (!sh) return [];
  var v = sh.getDataRange().getValues(), h = v[0] || [], out = [];
  for (var i = 1; i < v.length; i++) {
    var o = { _row: i + 1 }; h.forEach(function(c, j) { o[c] = v[i][j]; }); if (!o.Id) continue;
    o.Ngay = (o.Ngay instanceof Date) ? Utilities.formatDate(o.Ngay, TZ_VN, 'yyyy-MM-dd') : String(o.Ngay || '').slice(0, 10);
    ['LucTao', 'LucNhan'].forEach(function(k) { if (o[k] instanceof Date) o[k] = Utilities.formatDate(o[k], TZ_VN, 'yyyy-MM-dd HH:mm'); else o[k] = String(o[k] || ''); });
    out.push(o);
  }
  return out;
}
/* Danh mục mã SP từ đơn đang mở của 4 kênh: {ma, ten, kenh: {Kenh: [mã đơn…]}} – mã = SKU nếu có, không thì tên hàng */
function bgxDanhMuc_() {
  var d = {}; try { d = dhDocDon_(false) || {}; } catch (e) { return []; }
  var m = {};
  (d.don || []).forEach(function(o) {
    var k = o.kenh === 'A Đông' ? 'Nội địa' : o.kenh; if (BGX_KENH.indexOf(k) < 0 || o.dung || !(o.sl > 0)) return;
    var ma = String(o.sku || o.ten || '').trim(); if (!ma) return;
    var x = m[ma] = m[ma] || { ma: ma, ten: String(o.ten || ''), kenh: {} };
    var a = x.kenh[k] = x.kenh[k] || []; if (o.maDon && a.indexOf(o.maDon) < 0) a.push(String(o.maDon));
  });
  return Object.keys(m).sort().map(function(k) { return m[k]; });
}
function bgxPhieu_(rows) {   // gộp dòng -> phiếu
  var p = {}, ds = [];
  rows.forEach(function(r) {
    var x = p[r.Id]; if (!x) { x = p[r.Id] = { id: r.Id, loai: r.Loai, ngay: r.Ngay, tu: r.TuXuong, den: r.DenXuong, kenh: r.Kenh, gc: '', ai: r.HoTenGiao || r.NguoiGiao, aiTk: r.NguoiGiao, luc: r.LucTao, tt: r.TrangThai, aiNhan: r.HoTenNhan || r.NguoiNhan, lucNhan: r.LucNhan, gcNhan: r.GhiChuNhan || '', ds: [] }; ds.push(x); }
    x.ds.push({ d: Number(r.Dong) || 0, ma: String(r.MaSP || ''), ten: String(r.Ten || ''), sl: Number(r.SoLuong) || 0, don: String(r.MaDon || ''), gc: String(r.GhiChu || ''), la: r.MaLa ? 1 : 0, nhan: r.SoNhan === '' || r.SoNhan == null ? null : Number(r.SoNhan) });
  });
  ds.forEach(function(x) { x.ds.sort(function(a, b) { return a.d - b.d; }); });
  return ds.sort(function(a, b) { return a.luc < b.luc ? 1 : -1; });
}
function layBGX(token, tu, den) {
  var q = bgxQuyen_(token); if (q.loi) return q.loi;
  var hn = homNayVN_(); den = /^\d{4}-\d{2}-\d{2}$/.test(String(den || '')) ? String(den) : hn; tu = /^\d{4}-\d{2}-\d{2}$/.test(String(tu || '')) ? String(tu) : congNgay_(den, -6);
  var rows = bgxDoc_().filter(function(r) { return !q.x || r.TuXuong === q.x || r.DenXuong === q.x; });
  var trongKy = rows.filter(function(r) { return (r.Ngay >= tu && r.Ngay <= den) || r.TrangThai === 'CHO'; });
  return sach_({ ok: true, hn: hn, tu: tu, den: den, chu: q.chu, x: q.x, ten: q.me.ten || '', xuong: bgxXuong_(), kenh: BGX_KENH, loai: BGX_LOAI, phieu: bgxPhieu_(trongKy), dm: bgxDanhMuc_() });
}
/* p = {loai, ngay, tu, den, kenh, gc, ds: [{ma, ten, sl, don, gc}]} */
function taoBGX(token, p) {
  var q = bgxQuyen_(token); if (q.loi) return q.loi; p = p || {};
  var hn = homNayVN_(), loai = String(p.loai || 'GIAO').toUpperCase(), ngay = String(p.ngay || hn), tu = String(p.tu || q.x || ''), den = loai === 'HONG' ? 'PHE' : String(p.den || ''), kenh = String(p.kenh || '');
  var xs = bgxXuong_().map(function(x) { return x.ma; }), loi = function(m) { return sach_({ ok: false, msg: m }); };
  if (!BGX_LOAI[loai]) return loi('Loại phiếu không hợp lệ.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay) || ngay > hn || ngay < congNgay_(hn, -2)) return loi('Ngày phiếu chỉ được hôm nay hoặc lùi tối đa 2 ngày.');
  if (xs.indexOf(tu) < 0) return loi('Chọn xưởng giao.');
  if (q.x && tu !== q.x) return loi('Chỉ lập phiếu cho xưởng của mình.');
  if (loai !== 'HONG' && (xs.indexOf(den) < 0 || den === tu)) return loi('Chọn xưởng nhận (khác xưởng giao).');
  if (BGX_KENH.indexOf(kenh) < 0) return loi('Chọn kênh.');
  var ds = (p.ds || []).map(function(x) { return { ma: String(x.ma || '').trim().slice(0, 80), ten: String(x.ten || '').trim().slice(0, 150), sl: Number(x.sl), don: String(x.don || '').trim().slice(0, 40), gc: String(x.gc || '').trim().slice(0, 150) }; }).filter(function(x) { return x.ma || x.sl; });
  if (!ds.length) return loi('Phiếu chưa có dòng hàng.');
  if (ds.length > 80) return loi('Tối đa 80 dòng mỗi phiếu.');
  var dm = {}; bgxDanhMuc_().forEach(function(x) { dm[x.ma] = x; });
  var canDon = kenh === 'Dealer' && loai === 'GIAO' && tu === 'HT' && den === 'DG';
  for (var i = 0; i < ds.length; i++) {
    var x = ds[i];
    if (!x.ma) return loi('Dòng ' + (i + 1) + ': thiếu mã sản phẩm.');
    if (!(x.sl >= 1 && x.sl <= 100000 && Math.floor(x.sl) === x.sl)) return loi('Dòng ' + (i + 1) + ': số lượng phải là số nguyên ≥ 1.');
    if (canDon && !x.don) return loi('Dòng ' + (i + 1) + ': kênh Dealer – Hoàn thiện giao Đóng gói phải ghi mã đơn.');
    if (!x.ten && dm[x.ma]) x.ten = dm[x.ma].ten;
    x.la = dm[x.ma] ? '' : 1;
  }
  var id = 'BG' + hn.slice(2).replace(/-/g, '') + '-' + Utilities.getUuid().slice(0, 5).toUpperCase(), luc = new Date();
  var auto = loai === 'HONG';   // phiếu hỏng không có bên nhận
  var hang = ds.map(function(x, i) { var r = { Id: id, Dong: i + 1, Loai: loai, Ngay: ngay, TuXuong: tu, DenXuong: den, Kenh: kenh, MaSP: chuAnToan_(x.ma), Ten: chuAnToan_(x.ten), SoLuong: x.sl, MaDon: chuAnToan_(x.don), GhiChu: chuAnToan_(x.gc || (i === 0 ? String(p.gc || '').slice(0, 150) : '')), MaLa: x.la,
    NguoiGiao: q.me.tk, HoTenGiao: q.me.ten || '', LucTao: luc, TrangThai: auto ? 'NHAN' : 'CHO', SoNhan: auto ? x.sl : '', NguoiNhan: '', HoTenNhan: '', LucNhan: auto ? luc : '', GhiChuNhan: '' };
    return BGX_COT.map(function(c) { return r[c]; }); });
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { var sh = bgxSheet_(); sh.getRange(sh.getLastRow() + 1, 1, hang.length, BGX_COT.length).setValues(hang); } finally { lock.releaseLock(); }
  var r = layBGX(token, p.xemTu, p.xemDen); if (r && typeof r === 'object') r.moi = id; return r;
}
/* Bên nhận: kq = {ok: true|false, nhan: {dòng: số thực nhận}, gc}. Từ chối thì không ghi số nhận. Người lập (hoặc ban điều hành) hủy phiếu còn chờ: kq = {huy: true} */
function nhanBGX(token, id, kq) {
  var q = bgxQuyen_(token); if (q.loi) return q.loi; kq = kq || {};
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = bgxSheet_(), h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0], rows = bgxDoc_().filter(function(r) { return r.Id === id; });
    if (!rows.length) return sach_({ ok: false, msg: 'Không thấy phiếu ' + id + '.' });
    var r0 = rows[0]; if (r0.TrangThai !== 'CHO') return sach_({ ok: false, msg: 'Phiếu đã được xử lý trước đó.' });
    var c = function(k) { return h.indexOf(k) + 1; }, luc = new Date();
    if (kq.huy) {
      if (!q.chu && !(r0.TuXuong === q.x && String(r0.NguoiGiao).toLowerCase() === String(q.me.tk).toLowerCase())) return sach_({ ok: false, msg: 'Chỉ người lập phiếu hoặc ban điều hành hủy được.' });
      rows.forEach(function(r) { sh.getRange(r._row, c('TrangThai')).setValue('HUY'); sh.getRange(r._row, c('NguoiNhan')).setValue(q.me.tk); sh.getRange(r._row, c('HoTenNhan')).setValue(q.me.ten || ''); sh.getRange(r._row, c('LucNhan')).setValue(luc); });
    } else {
      if (!q.chu && r0.DenXuong !== q.x) return sach_({ ok: false, msg: 'Chỉ xưởng nhận xác nhận được phiếu này.' });
      var nhan = kq.nhan || {};
      for (var i = 0; i < rows.length; i++) { var v = nhan[rows[i].Dong]; if (kq.ok && v !== undefined && v !== '' && !(Number(v) >= 0 && Number(v) <= 100000 && Math.floor(Number(v)) === Number(v))) return sach_({ ok: false, msg: 'Số nhận dòng ' + rows[i].Dong + ' không hợp lệ.' }); }
      rows.forEach(function(r) {
        var v = nhan[r.Dong], so = (v === undefined || v === '') ? Number(r.SoLuong) : Number(v);
        sh.getRange(r._row, c('TrangThai'), 1, 6).setValues([[kq.ok ? 'NHAN' : 'TUCHOI', kq.ok ? so : '', q.me.tk, q.me.ten || '', luc, chuAnToan_(String(kq.gc || '').slice(0, 200))]]);
      });
    }
  } finally { lock.releaseLock(); }
  return layBGX(token, kq.xemTu, kq.xemDen);
}

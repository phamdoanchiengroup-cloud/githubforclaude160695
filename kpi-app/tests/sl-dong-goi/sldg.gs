/* ===== SẢN LƯỢNG ĐÓNG GÓI THEO PCS (06/12/2026, chủ dự án) =====
   Sổ theo dõi riêng của TP Đóng gói Tuyết Anh (C069): mỗi ngày tự nhập số đóng gói được – ngọn, chuôi, nối, gậy, combo.
   Quy đổi pcs (chủ dự án chốt 05/12): ngọn / chuôi / nối = 1 · gậy (chuôi + ngọn) = 2 · combo (gậy + nối) = 3.
   Định mức tháng = số ngày làm việc của tháng (bỏ Chủ nhật + ngày lễ chung) × 620 pcs/ngày. KHÔNG đọc Sheet đơn (số trên Sheet chưa sát thực tế).
   Lưu ở sheet SanLuongDongGoi (CSDL KPI), mỗi ngày 1 dòng. Quyền: Tuyết Anh + ban điều hành. */
var SLDG_SHEET = 'SanLuongDongGoi', SLDG_COT = ['Ngay', 'Ngon', 'Chuoi', 'Noi', 'Gay', 'Combo', 'Pcs', 'GhiChu', 'Nguoi', 'HoTen', 'Luc'];
var SLDG_DM_NGAY = 620, SLDG_NGUOI = { C069: 1 }, SLDG_HE = { Ngon: 1, Chuoi: 1, Noi: 1, Gay: 2, Combo: 3 };
function sldgQuyen_(token) {
  var me = docPhien_(token);
  if (!me) return { loi: sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' }) };
  if (!me.laOwner && !SLDG_NGUOI[String(me.maNV || '').trim().toUpperCase()]) return { loi: sach_({ ok: false, msg: 'Sổ sản lượng Đóng gói chỉ mở cho TP Đóng gói và ban điều hành.' }) };
  return { me: me };
}
function sldgSheet_() {
  var ss = ss_(), sh = ss.getSheetByName(SLDG_SHEET);
  if (!sh) { sh = ss.insertSheet(SLDG_SHEET); sh.getRange(1, 1, 1, SLDG_COT.length).setValues([SLDG_COT]); try { sh.setFrozenRows(1); sh.getRange('A:A').setNumberFormat('@'); } catch (e) {} }
  return sh;
}
function sldgPcs_(o) { var t = 0; Object.keys(SLDG_HE).forEach(function(k) { t += (Number(o[k]) || 0) * SLDG_HE[k]; }); return t; }
function sldgDoc_(sh) {
  var v = sh.getDataRange().getValues(), h = v[0] || [], ds = [];
  for (var i = 1; i < v.length; i++) {
    var o = { _row: i + 1 }; h.forEach(function(c, j) { o[c] = v[i][j]; });
    o.Ngay = (o.Ngay instanceof Date) ? Utilities.formatDate(o.Ngay, TZ_VN, 'yyyy-MM-dd') : String(o.Ngay || '').trim().slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(o.Ngay)) ds.push(o);
  }
  return ds;
}
/* Ngày làm việc trong tháng: thứ 2 – thứ 7, bỏ ngày lễ chung (cùng bảng ngày lễ của chấm công) */
function sldgNgayLam_(thang) {
  var ds = [], d = new Date(thang + '-01T12:00:00Z');
  while (Utilities.formatDate(d, 'GMT', 'yyyy-MM') === thang) {
    var x = Utilities.formatDate(d, 'GMT', 'yyyy-MM-dd'); if (laNgayLamViec_(x)) ds.push(x);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return ds;
}
function laySLDG(token, thang) {
  var q = sldgQuyen_(token); if (q.loi) return q.loi;
  var hn = homNayVN_(); thang = /^\d{4}-\d{2}$/.test(String(thang || '')) ? String(thang) : hn.slice(0, 7);
  var sh = ss_().getSheetByName(SLDG_SHEET), tat = sh ? sldgDoc_(sh) : [];
  var ds = tat.filter(function(o) { return o.Ngay.slice(0, 7) === thang; }).map(function(o) {
    return { ngay: o.Ngay, ngon: Number(o.Ngon) || 0, chuoi: Number(o.Chuoi) || 0, noi: Number(o.Noi) || 0, gay: Number(o.Gay) || 0, combo: Number(o.Combo) || 0, pcs: sldgPcs_(o), gc: String(o.GhiChu || ''), ai: String(o.HoTen || o.Nguoi || '') };
  }).sort(function(a, b) { return a.ngay < b.ngay ? -1 : 1; });
  var thangCo = {}; tat.forEach(function(o) { thangCo[o.Ngay.slice(0, 7)] = 1; });
  return sach_({ ok: true, thang: thang, hn: hn, ds: ds, ngayLam: sldgNgayLam_(thang), dmNgay: SLDG_DM_NGAY, thangCo: Object.keys(thangCo).sort(), sua: 1 });
}
/* o = {ngon, chuoi, noi, gay, combo, gc}; tất cả = 0 và không ghi chú -> xóa dòng ngày đó */
function luuSLDG(token, ngay, o) {
  var q = sldgQuyen_(token); if (q.loi) return q.loi;
  ngay = String(ngay || '').trim(); o = o || {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay)) return sach_({ ok: false, msg: 'Ngày không hợp lệ.' });
  var hn = homNayVN_(); if (ngay > hn) return sach_({ ok: false, msg: 'Không nhập trước cho ngày chưa tới.' });
  if (ngay < congNgay_(hn, -62)) return sach_({ ok: false, msg: 'Chỉ sửa được trong 2 tháng gần nhất.' });
  var r = { Ngay: ngay }, loi = '';
  [['ngon', 'Ngon'], ['chuoi', 'Chuoi'], ['noi', 'Noi'], ['gay', 'Gay'], ['combo', 'Combo']].forEach(function(p) {
    var v = String(o[p[0]] == null ? '' : o[p[0]]).trim(), n = v === '' ? 0 : Number(v);
    if (!(n >= 0 && n <= 20000 && Math.floor(n) === n)) loi = 'Số lượng phải là số nguyên từ 0 đến 20.000.';
    r[p[1]] = n;
  });
  if (loi) return sach_({ ok: false, msg: loi });
  r.Pcs = sldgPcs_(r); r.GhiChu = chuAnToan_(String(o.gc || '').slice(0, 200)); r.Nguoi = q.me.tk; r.HoTen = q.me.ten || ''; r.Luc = new Date();
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = sldgSheet_(), h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    SLDG_COT.forEach(function(c) { if (h.indexOf(c) < 0) { h.push(c); sh.getRange(1, h.length).setValue(c); } });
    var cu = sldgDoc_(sh).filter(function(x) { return x.Ngay === ngay; });
    var xoa = !r.Pcs && !r.GhiChu;
    cu.slice(xoa ? 0 : 1).sort(function(a, b) { return b._row - a._row; }).forEach(function(x) { sh.deleteRow(x._row); });
    if (!xoa) {
      var hang = h.map(function(c) { return r.hasOwnProperty(c) ? r[c] : ''; });
      if (cu.length) sh.getRange(cu[0]._row, 1, 1, hang.length).setValues([hang]); else sh.appendRow(hang);
    }
  } finally { lock.releaseLock(); }
  return laySLDG(token, ngay.slice(0, 7));
}

/* ================== TÍNH SẴN PHÂN TÍCH ĐỊNH MỨC (29/11, chủ dự án) ==================
   Đo thật (trang Tốc độ web): phanTichDinhMuc chờ TB 36 s (máy chủ 36 s) – đọc nhật ký 3 tháng + tính KPI mọi người 2 lần.
   Bộ nhớ tạm cũ (nho_) mất mỗi khi có người ghi dữ liệu -> gần như lần nào cũng tính lại.
   Cách mới: lịch chạy ngầm mỗi giờ (7h–21h) tính sẵn tháng này + tháng trước (bản đủ mọi xưởng) và lưu vào sheet ẩn DinhMucTinhSan
   (JSON nén gzip + base64). Người xem nhận bản tính sẵn ngay (trưởng phòng: lọc đúng xưởng mình), kèm giờ tính + nút ↻ tính lại.
   Bản tính sẵn tự bỏ khi định mức đổi (dấu = định mức hiện hành + lịch sử định mức + ngày áp) hoặc cũ quá 75 phút. */
var DMTS_SHEET = 'DinhMucTinhSan', DMTS_COT = ['Ky', 'Luc', 'Dau', 'DuLieu'], DMTS_HAM = 'TINH_SAN_DINH_MUC', DMTS_PHUT = 75;
var DMTS_ME = { laOwner: true, vaiTro: 'ADMIN', xuong: '', tk: '__tinhsan', ten: 'Tính sẵn' };
function dmtsDau_() {
  var a = doc_('DinhMuc').map(function(r) { return [r.MaCD, r.DinhMucGio, ngayVN_(r.HieuLucTu)]; });
  var b = docAnToan_('LichSuDinhMuc').map(function(r) { return [r.MaCD, r.DinhMucGio, ngayVN_(r.TuNgay), ngayVN_(r.DenNgay)]; });
  var raw = JSON.stringify([a, b, typeof ngayApDM_ === 'function' ? ngayApDM_() : '', kyVN_()]);
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, raw, Utilities.Charset.UTF_8));
}
function dmtsSheet_() {
  var sh = ss_().getSheetByName(DMTS_SHEET);
  if (!sh) { sh = ss_().insertSheet(DMTS_SHEET); sh.getRange(1, 1, 1, DMTS_COT.length).setValues([DMTS_COT]).setFontWeight('bold'); sh.getRange(1, 1, 50, DMTS_COT.length).setNumberFormat('@'); try { sh.hideSheet(); } catch (e) {} }
  return sh;
}
/* Đọc bản tính sẵn của 1 tháng: { ky, luc (ms), dau, kq } hoặc null */
function dmtsDoc_(ky) {
  var sh = ss_().getSheetByName(DMTS_SHEET); if (!sh || sh.getLastRow() < 2) return null;
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, DMTS_COT.length).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === ky) {
    try { var kq = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(String(v[i][3])), 'application/x-gzip')).getDataAsString('UTF-8'));
      return { ky: ky, luc: Number(v[i][1]) || 0, dau: String(v[i][2]), kq: kq, dong: i + 2 }; } catch (e) { return null; }
  }
  return null;
}
/* Tính bản đủ mọi xưởng (thay chủ sở hữu) rồi lưu */
function dmtsTinhLuu_(ky, dau) {
  var kq = phanTichDinhMucGoc_(null, 'thang', ky, DMTS_ME);
  if (!kq || !kq.ok) return null;
  delete kq.__ms; delete kq.phanDoi;   // dấu riêng của từng lượt gọi – sach_ gắn lại khi trả
  var nen = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(kq), 'application/json')).getBytes()), luc = Date.now();
  if (nen.length > 49000) return { ky: ky, luc: luc, dau: dau, kq: kq };   // quá 1 ô Sheet: vẫn trả, không lưu
  try {
    var sh = dmtsSheet_(), cu = dmtsDoc_(ky), dong = cu ? cu.dong : sh.getLastRow() + 1;
    sh.getRange(dong, 1, 1, DMTS_COT.length).setValues([[ky, String(luc), dau, nen]]);
  } catch (e) {}
  return { ky: ky, luc: luc, dau: dau, kq: kq };
}
/* Bản cho 1 người xem: trưởng phòng chỉ thấy xưởng mình + số đổi hạng của xưởng mình */
function dmtsLoc_(o, me) {
  var kq = JSON.parse(JSON.stringify(o.kq)), dh = kq.doiHang;
  if (me.vaiTro === 'TP') { kq.ds = (kq.ds || []).filter(function(k) { return k.maXuong === me.xuong; }); kq.doiHang = dh && dh.x ? (dh.x[me.xuong] || null) : null; }
  else if (dh) delete dh.x;
  kq.tinhSan = { luc: Utilities.formatDate(new Date(o.luc), TZ_VN, 'HH:mm dd/MM'), phut: Math.max(0, Math.round((Date.now() - o.luc) / 60000)) };
  return kq;
}
/* Gọi từ phanTichDinhMuc (kiểu tháng): trả bản đã lọc, hoặc null để chạy cách cũ */
function dmtsLay_(ky, me, lamMoi) {
  if (!/^\d{4}-\d{2}$/.test(String(ky || ''))) return null;
  try {
    var dau = dmtsDau_(), o = lamMoi ? null : dmtsDoc_(ky);
    if (!o || o.dau !== dau || Date.now() - o.luc > DMTS_PHUT * 60000) o = dmtsTinhLuu_(ky, dau);
    return o ? dmtsLoc_(o, me) : null;
  } catch (e) { return null; }
}
/* Lịch chạy ngầm mỗi giờ: 7h–21h, tính tháng này + tháng trước */
function TINH_SAN_DINH_MUC() {
  var gio = Number(Utilities.formatDate(new Date(), TZ_VN, 'H'));
  if (gio < 7 || gio > 21) return;
  var dau = dmtsDau_(), ky = kyVN_();
  [ky, kyTruoc_(ky)].forEach(function(k) { try { dmtsTinhLuu_(k, dau); } catch (e) {} });
}
function dmtsCaiLich_() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('DMTS_LICH') === '1') return;
  if (!ScriptApp.getProjectTriggers().some(function(t) { return t.getHandlerFunction() === DMTS_HAM; })) ScriptApp.newTrigger(DMTS_HAM).timeBased().everyHours(1).create();
  p.setProperty('DMTS_LICH', '1');
}

/* ================== XUẤT SỐ ĐO TỐC ĐỘ RA SHEET (29/11, chủ dự án) ==================
   Số đo ở Thống kê › Tốc độ web nằm trong Script Properties (TD_yyyyMMdd) – Claude không đọc được. Nút "Xuất ra Sheet" (chủ sở hữu)
   ghi đè sheet TocDoWeb: mỗi dòng = 1 ngày × 1 thao tác (hoặc bước đăng nhập theo vai trò), để tải về phân tích phần nào chậm. */
var TDX_SHEET = 'TocDoWeb';
function xuatTocDoSheet(token) {
  var me = docPhien_(token); if (!me) return sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' });
  if (!me.laOwner) return sach_({ ok: false, msg: 'Chỉ chủ sở hữu được xuất số đo.' });
  var p = PropertiesService.getScriptProperties(), d = new Date(homNayVN_() + 'T12:00:00Z'), ngan = ['<0,5s', '0,5-1s', '1-2s', '2-3s', '3-5s', '5-8s', '8-15s', '>=15s'];
  var dau = ['Ngay', 'Loai', 'ThaoTac', 'VaiTro', 'Luot', 'TrungBinh_ms', 'ChamNhat_ms', 'MayChuTB_ms', 'LuotCoSoMayChu'].concat(ngan.map(function(x) { return 'Ngan_' + x; })), rows = [];
  for (var i = 0; i < TD_GIU; i++) {
    var x = Utilities.formatDate(d, 'GMT', 'yyyyMMdd'), v = p.getProperty('TD_' + x), ng = x.slice(0, 4) + '-' + x.slice(4, 6) + '-' + x.slice(6);
    d.setUTCDate(d.getUTCDate() - 1); if (!v) continue;
    var o; try { o = JSON.parse(v); } catch (e) { continue; }
    var dong = function(loai, ten, vt, a) { if (!a || !a[0]) return; rows.push([ng, loai, ten, vt, a[0], Math.round(a[1] / a[0]), a[2], a[4] ? Math.round(a[3] / a[4]) : '', a[4]].concat(ngan.map(function(_, j) { return a[5 + j] || 0; }))); };
    Object.keys(o.f || {}).forEach(function(fn) { dong('ThaoTac', fn, '', o.f[fn]); });
    Object.keys(o.v || {}).forEach(function(kv) { var z = kv.split('|'); dong('BuocDangNhap', z[0], z[1] || '', o.v[kv]); });
  }
  var sh = ss_().getSheetByName(TDX_SHEET) || ss_().insertSheet(TDX_SHEET);
  sh.clearContents(); sh.getRange(1, 1, 1, dau.length).setValues([dau]).setFontWeight('bold'); sh.setFrozenRows(1);
  if (rows.length) sh.getRange(2, 1, rows.length, dau.length).setValues(rows);
  ghiLog_(me, 'Xuất số đo tốc độ web ra Sheet', TDX_SHEET, '', rows.length + ' dòng');
  return sach_({ ok: true, msg: 'Đã ghi ' + rows.length + ' dòng vào sheet "' + TDX_SHEET + '" (14 ngày gần nhất).', dong: rows.length });
}

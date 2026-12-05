
/* ===== 29/11 (chủ dự án): EMAIL BUỔI SÁNG 7h30 (thứ 2 – thứ 7) KÈM BÁO CÁO ĐẦY ĐỦ NHƯ BẢN GỬI GIÁM ĐỐC SẢN XUẤT =====
   Thân email giữ bản tóm tắt cũ (dhGuiEmail_); đính kèm PDF + bản HTML của "Báo cáo lãnh đạo" (Đơn hàng › Báo cáo lãnh đạo › Mở bản PDF).
   Để số KHỚP web: máy chủ chạy lại ĐÚNG mã báo cáo của web (mảnh QuyTrinh.html: dhBC / dhBCPDFVe) trên đúng dữ liệu
   các hàm web đang gọi (layDonHangXuong, layDonHoanThien, layDongGoiNgay, layThayDoiDon) – không viết lại công thức. */
function bcsPhienChu_() {
  var tk = doc_('TaiKhoan').filter(function(x) { return String(x.VaiTro).trim() === 'OWNER' && String(x.TrangThai).trim() === 'Đang dùng'; })[0];
  if (!tk) throw new Error('Không thấy tài khoản chủ sở hữu đang dùng.');
  var t = taoPhien_(tk), o = JSON.parse(docChuoiPhien_(t));   // phiên tạm của máy chủ, xóa ngay sau khi đọc xong
  o.hanDen = new Date().getTime() + 600000; var s = JSON.stringify(o);   // lỡ bị ngắt giữa chừng: phiên tự hết hạn sau 10 phút
  try { CacheService.getScriptCache().put('P_' + t, s, 600); } catch (e) {}
  try { PropertiesService.getScriptProperties().setProperty('P_' + t, s); } catch (e) {}
  return t;
}
function bcsXoaPhien_(t) {
  try { CacheService.getScriptCache().remove('P_' + t); } catch (e) {}
  try { PropertiesService.getScriptProperties().deleteProperty('P_' + t); } catch (e) {}
}
/* Dữ liệu y như trình duyệt nhận (qua JSON) khi bấm "Mở bản PDF" */
function bcsDuLieu_() {
  var t = bcsPhienChu_(), j = function(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }, r = {};
  try {
    r.don = j(layDonHangXuong(t, false));
    if (!r.don || !r.don.ok) throw new Error((r.don && r.don.msg) || 'Không đọc được Sheet đơn hàng.');
    r.ht = j(layDonHoanThien(t, false));
    r.dg = j(layDongGoiNgay(t, 200));
    try { r.td = j(layThayDoiDon(t)); } catch (e) { r.td = null; }
    /* 05/12 (chủ dự án): bản Phó TGĐ cần bảng nhân sự của tháng báo cáo – gọi đúng hàm web gọi khi bấm "Báo cáo Phó TGĐ" */
    try { var x = j(layThongKe(t, bcsThangBC_(), false)); r.ns = x && x.ok ? x : { loi: (x && x.msg) || 'Không tải được số nhân sự.' }; }
    catch (e) { r.ns = { loi: 'Không tải được số nhân sự: ' + (e && e.message || e) }; }
  } finally { bcsXoaPhien_(t); }
  return r;
}
/* Tháng báo cáo mặc định – giống dhBCThMacDinh của web: ngày 1–5 lấy tháng trước, còn lại tháng này */
function bcsThangBC_() {
  var hn = homNayVN_(), y = +hn.slice(0, 4), m = +hn.slice(5, 7);
  if (+hn.slice(8, 10) <= 5) { m--; if (!m) { m = 12; y--; } }
  return y + '-' + ('0' + m).slice(-2);
}
/* Chạy mã báo cáo của web trong vùng riêng (không có trình duyệt) -> chuỗi HTML báo cáo */
function bcsVeBaoCao_(R, src, o) {   // o = { ptgd: 1, ns } -> bản Phó Tổng Giám đốc (05/12)
  src = src || HtmlService.createHtmlOutputFromFile('QuyTrinh').getContent();
  var a = src.indexOf('<script>'), b = src.lastIndexOf('</script>');
  if (a < 0 || b < a) throw new Error('Không đọc được mã báo cáo (QuyTrinh).');
  var js = src.slice(a + 8, b), out = [];
  var rong = function() { return null; }, el = function() {
    var o = { style: { setProperty: rong }, classList: { add: rong, remove: rong, toggle: rong, contains: function() { return false; } }, dataset: {},
      appendChild: function(x) { return x; }, insertBefore: function(x) { return x; }, removeChild: rong, remove: rong, setAttribute: rong, getAttribute: rong,
      addEventListener: rong, removeEventListener: rong, querySelector: rong, querySelectorAll: function() { return []; }, closest: rong,
      getBoundingClientRect: function() { return { top: 0, left: 0, width: 0, height: 0 }; } };
    return o; };
  var doc = el(); doc.getElementById = rong; doc.createElement = el; doc.createTextNode = el; doc.body = el(); doc.head = el(); doc.documentElement = el();
  var E = { document: doc, localStorage: { getItem: rong, setItem: rong, removeItem: rong }, navigator: { userAgent: '' }, location: { href: '' },
    setTimeout: rong, clearTimeout: rong, setInterval: rong, clearInterval: rong, requestAnimationFrame: rong,
    matchMedia: function() { return { matches: false, addEventListener: rong, addListener: rong }; },
    esc: function(s) { return String(s == null ? '' : s).replace(/[&<>"'`]/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); },
    toast: rong, call: rong, ME: { laOwner: true } };
  E.window = E;
  var ten = Object.keys(E);
  var chay = new Function(ten.join(','), js + '\n;return function(R, w, o) {' +
    ' DH = R.don; dhHanMoi_(R.don); DH.dongMap = {}; ((R.don.nhan || {}).dong || []).forEach(function(d) { DH.dongMap[d[0]] = d; });' +
    ' dhHTMo(R.ht); if (R.ht && R.ht.ok) DHHT = R.ht;' +
    ' if (R.dg && R.dg.ok) DHDG = R.dg;' +
    ' DHTD = (R.td && R.td.ok) ? R.td : null;' +
    ' dhBCPDFVe(w, o); };');
  var ve = chay.apply(null, ten.map(function(k) { return E[k]; }));
  ve(R, { document: { open: rong, close: rong, write: function(s) { out.push(s); } } }, o);
  var h = out.join('');
  if (h.length < 2000) throw new Error('Báo cáo tạo ra rỗng.');
  /* bản gửi đi: bỏ dải "sửa trước khi in" và ô sửa tay của bản web */
  return h.replace(/ contenteditable(="[^"]*")?/g, '');
}
/* Trình chuyển PDF của Apps Script không hiểu grid / flex: thêm CSS dự phòng cho bản PDF (bản HTML giữ nguyên) */
var BCS_CSS_PDF = '<style>.cu{display:none!important}' +
  '.so,.nx,.qd,.xg,.hai{display:block!important}.so>div,.qd>div{display:inline-block!important;width:31%!important;margin:0 1% 6px 0;vertical-align:top}' +
  '.nx>div,.hai>div{display:inline-block!important;width:48%!important;margin:0 1% 6px 0;vertical-align:top}.xg>div{display:inline-block!important;width:31%!important;margin:0 1% 6px 0;vertical-align:top}' +
  '.hb .r{display:block!important;margin:2px 0}.hb .r>span{display:inline-block;vertical-align:middle}.hb .r>span:first-child{width:36%}.hb .bar{width:38%}.hb .r>span.s{width:24%}' +
  '.hb .bar>span{display:block!important;white-space:nowrap;font-size:0}.hb .bar i{display:inline-block!important}' +
  '.cot,.cot2{display:block!important;white-space:nowrap;font-size:0}.cot>div,.cot2>div{display:inline-block!important;vertical-align:bottom}</style>';
function bcsDinhKem_(hn) {
  var t0 = new Date().getTime();
  var R = bcsDuLieu_();   // 05/12 (chủ dự án): đính kèm bản Phó Tổng Giám đốc (rút gọn, có nhân sự) thay bản Giám đốc sản xuất
  var h = bcsVeBaoCao_(R, null, { ptgd: 1, ns: R.ns }).replace('</style>', '.cu{display:none!important}</style>'), ten = 'Bao-cao-Pho-TGD-' + hn, kq = { tep: [], loi: '' };
  try { kq.tep.push(HtmlService.createHtmlOutput(h.replace('</style>', '</style>' + BCS_CSS_PDF)).getAs('application/pdf').setName(ten + '.pdf')); }
  catch (e) { kq.loi = 'Không tạo được PDF: ' + (e && e.message || e); }
  kq.tep.push(Utilities.newBlob(h, 'text/html', ten + '.html'));
  kq.giay = Math.round((new Date().getTime() - t0) / 1000);   // thời gian tạo báo cáo (theo dõi giới hạn 6 phút)
  return kq;
}

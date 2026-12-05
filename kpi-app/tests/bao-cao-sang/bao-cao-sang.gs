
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

/* ===== 05/12 (chủ dự án: "gửi mail báo cáo … tình trạng đơn hàng và thay đổi so với hôm trước theo mẫu báo cáo gửi phó TGD", hàng ngày 7h30) =====
   Mỗi ngày lưu 1 dòng số đơn hàng vào tab "LichSuNgay" của Sheet "Tóm tắt đơn hàng cho trợ lý (web)" (ghi đè dòng của hôm nay):
   lượt cập nhật mỗi giờ (dttCapNhat_) + lúc gửi email. Email 7h30 so với dòng gần nhất TRƯỚC hôm nay (thường là ~22h hôm trước).
   Số tính giống thân email: bỏ dòng tạm dừng, gom theo mã đơn + tab, còn thiếu = tổng "SX còn thiếu", trễ = deadline < hôm nay. */
var BCS_LS_TAB = 'LichSuNgay', BCS_LS_COT = ['Ngay', 'Luc', 'SoDon', 'ConThieu', 'DonTre', 'SpTre', 'ChiTiet'], BCS_LS_GIU = 60;
function bcsChupTu_(d, hn) {
  var don = {}, kenh = {}, t = { don: 0, thieu: 0, tre: 0, treSp: 0 };
  (d.don || []).forEach(function(o) {
    if (o.dung || !(o.thieu > 0)) return;
    var k = o.maDon + '|' + o.tab, g = don[k] || (don[k] = { ma: String(o.maDon || ''), kenh: o.kenh || o.tab, thieu: 0, dl: '' });
    g.thieu += o.thieu; if (o.dl && (!g.dl || o.dl < g.dl)) g.dl = o.dl;
  });
  var ds = {};
  Object.keys(don).forEach(function(k) {
    var g = don[k], tre = g.dl && g.dl < hn ? 1 : 0, x = kenh[g.kenh] || (kenh[g.kenh] = { don: 0, thieu: 0, tre: 0 });
    x.don++; x.thieu += g.thieu; x.tre += tre; t.don++; t.thieu += g.thieu; if (tre) { t.tre++; t.treSp += g.thieu; }
    ds[k] = [g.thieu, tre, g.kenh];
  });
  return { ngay: hn, luc: Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'), t: t, kenh: kenh, don: ds };
}
function bcsLsSheet_() {
  var ss = dttSS_(), sh = ss.getSheetByName(BCS_LS_TAB);
  if (!sh) { sh = ss.insertSheet(BCS_LS_TAB); sh.getRange(1, 1, 1, BCS_LS_COT.length).setValues([BCS_LS_COT]); }
  return sh;
}
function bcsLuuChup_(c) {
  var sh = bcsLsSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, 1).getDisplayValues() : [], hang = -1;
  for (var i = 0; i < v.length; i++) if (v[i][0] === c.ngay) { hang = i + 2; break; }
  var js = JSON.stringify({ kenh: c.kenh, don: c.don });
  if (js.length > 48000) js = JSON.stringify({ kenh: c.kenh, don: {}, cat: 1 });   // ô Sheet tối đa 50.000 ký tự: quá nhiều đơn thì chỉ giữ số theo kênh
  var row = [c.ngay, c.luc, c.t.don, c.t.thieu, c.t.tre, c.t.treSp, js];
  if (hang < 0) { hang = n + 1; }
  sh.getRange(hang, 1, 1, row.length).setNumberFormat('@').setValues([row.map(String)]);
  var thua = sh.getLastRow() - 1 - BCS_LS_GIU; if (thua > 0) sh.deleteRows(2, thua);   // giữ ~2 tháng
}
function bcsChupTruoc_(hn) {   // dòng gần nhất có ngày < hôm nay
  var sh = bcsLsSheet_(), n = sh.getLastRow(); if (n < 2) return null;
  var v = sh.getRange(2, 1, n - 1, BCS_LS_COT.length).getDisplayValues(), tot = null;
  v.forEach(function(r) { if (r[0] && r[0] < hn && (!tot || r[0] > tot[0])) tot = r; });
  if (!tot) return null;
  try { var j = JSON.parse(tot[6]); return { ngay: tot[0], luc: tot[1], t: { don: +tot[2], thieu: +tot[3], tre: +tot[4], treSp: +tot[5] }, kenh: j.kenh || {}, don: j.don || {}, cat: !!j.cat }; } catch (e) { return null; }
}
/* Phần "So với hôm trước" trong thân email (HTML, style nội dòng như thân email) */
function bcsSoSanhHtml_(nay, truoc, e, so) {
  var tieuDe = function(t) { return '<div style="font-size:12px;font-weight:600;color:#0b4f4a;border-left:3px solid #0b7a73;padding-left:8px;margin:14px 0 6px">' + t + '</div>'; };
  var ngVN = function(x) { return x ? x.slice(8, 10) + '/' + x.slice(5, 7) + '/' + x.slice(0, 4) + (x.length > 10 ? ' ' + x.slice(11, 16) : '') : ''; };
  if (!truoc) return tieuDe('SO VỚI HÔM TRƯỚC') + '<div style="font-size:12.5px;color:#5b6670">Chưa có số của hôm trước (web bắt đầu lưu số mỗi ngày từ hôm nay) – từ lần gửi sau sẽ có phần so sánh.</div>';
  var cl = function(a, b, xauKhiTang) { var x = a - b; if (!x) return '<span style="color:#889">0</span>'; var xau = xauKhiTang ? x > 0 : x < 0; return '<b style="color:' + (xau ? '#b42a25' : '#17643a') + '">' + (x > 0 ? '+' : '−') + so(Math.abs(x)) + '</b>'; };
  var ks = {}; Object.keys(nay.kenh).concat(Object.keys(truoc.kenh)).forEach(function(k) { ks[k] = 1; });
  var td = 'style="text-align:right;padding:5px 4px"', h = tieuDe('SO VỚI HÔM TRƯỚC (' + e(ngVN(truoc.luc)) + ' → ' + e(ngVN(nay.luc)) + ')');
  h += '<table style="width:100%;border-collapse:collapse;font-size:12.5px"><tr style="color:#5b6670;font-size:11px;text-align:right"><td style="text-align:left;padding:4px">Kênh – sp còn thiếu</td><td>Hôm trước</td><td>Nay</td><td>Chênh</td><td style="padding-right:4px">Đơn trễ</td></tr>' +
    Object.keys(ks).sort(function(a, b) { return ((nay.kenh[b] || {}).thieu || 0) - ((nay.kenh[a] || {}).thieu || 0) || a.localeCompare(b); }).map(function(k) {
      var a = nay.kenh[k] || { don: 0, thieu: 0, tre: 0 }, b = truoc.kenh[k] || { don: 0, thieu: 0, tre: 0 };
      return '<tr style="border-top:1px solid #e1e7e6"><td style="padding:5px 4px">' + e(k) + '</td><td ' + td + '>' + so(b.thieu) + '</td><td ' + td + '>' + so(a.thieu) + '</td><td ' + td + '>' + cl(a.thieu, b.thieu, true) + '</td><td ' + td + '>' + a.tre + (a.tre !== b.tre ? ' (' + cl(a.tre, b.tre, true) + ')' : '') + '</td></tr>'; }).join('') +
    '<tr style="border-top:2px solid #0b7a73;font-weight:700"><td style="padding:5px 4px">Tổng</td><td ' + td + '>' + so(truoc.t.thieu) + '</td><td ' + td + '>' + so(nay.t.thieu) + '</td><td ' + td + '>' + cl(nay.t.thieu, truoc.t.thieu, true) + '</td><td ' + td + '>' + nay.t.tre + (nay.t.tre !== truoc.t.tre ? ' (' + cl(nay.t.tre, truoc.t.tre, true) + ')' : '') + '</td></tr>' +
    '<tr style="border-top:1px solid #e1e7e6"><td style="padding:5px 4px">Số đơn còn phải làm</td><td ' + td + '>' + so(truoc.t.don) + '</td><td ' + td + '>' + so(nay.t.don) + '</td><td ' + td + '>' + cl(nay.t.don, truoc.t.don, true) + '</td><td></td></tr></table>';
  /* đơn mới vào / đơn xong (ra khỏi danh sách còn thiếu) / đơn mới trễ */
  if (truoc.cat) return h + '<div style="font-size:12px;color:#5b6670;margin-top:4px">Hôm trước quá nhiều đơn nên không lưu chi tiết từng đơn – chỉ so theo kênh.</div>';
  var moi = [], xong = [], moiTre = [], ma = function(k) { return k.split('|')[0]; };
  Object.keys(nay.don).forEach(function(k) { var a = nay.don[k], b = truoc.don[k]; if (!b) moi.push([k, a[0], a[2]]); else if (a[1] && !b[1]) moiTre.push([k, a[0], a[2]]); });
  Object.keys(truoc.don).forEach(function(k) { if (!nay.don[k]) xong.push([k, truoc.don[k][0], truoc.don[k][2]]); });
  var tong = function(ds) { return ds.reduce(function(s, x) { return s + x[1]; }, 0); };
  var dong = function(nhan, mau, ds, ghi) {
    ds.sort(function(a, b) { return b[1] - a[1]; });
    var top = ds.slice(0, 6).map(function(x) { return '<b>' + e(ma(x[0])) + '</b> (' + e(x[2]) + ', ' + so(x[1]) + ')'; }).join(' · ');
    return '<div style="font-size:12.5px;margin:4px 0;line-height:1.55"><span style="color:' + mau + ';font-weight:600">' + nhan + ': ' + ds.length + ' đơn · ' + so(tong(ds)) + ' sp</span>' + (ds.length ? ' – ' + top + (ds.length > 6 ? ' · …' : '') : '') + (ghi ? ' <span style="color:#5b6670">' + ghi + '</span>' : '') + '</div>'; };
  h += dong('Đơn mới vào', '#b87500', moi, '') + dong('Đơn đã xong / ra khỏi danh sách', '#17643a', xong, '(gồm cả đơn hủy, chuyển HT)') + dong('Đơn mới bị trễ', '#b42a25', moiTre, '');
  return h;
}

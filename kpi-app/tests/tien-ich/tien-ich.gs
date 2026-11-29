
/* ===== 29/11 (chủ dự án chọn làm cả 14 tiện ích): TIỆN ÍCH CHO TP / PP / CHỦ SỞ HỮU =====
   Ghim · Ghi chú giao ca · Khen tại chỗ · Chuỗi ngày đạt + kỷ lục xưởng · Tổng kết tuần · "Hôm qua nhà máy" · Hỏi bằng câu tự nhiên ·
   Email báo việc cần quyết (tắt sẵn, chủ sở hữu bật). Dữ liệu mới: sheet GiaoCa, LoiKhen trong CSDL KPI; ghim lưu Script Properties theo tài khoản. */
var TI_GC_COT = ['Id', 'Luc', 'Ngay', 'MaXuong', 'Tk', 'NguoiGhi', 'VanDe', 'ViecDo', 'CanCaSau'];
var TI_KH_COT = ['Id', 'Luc', 'Ngay', 'Tk', 'NguoiKhen', 'MaNV', 'HoTen', 'MaXuong', 'LyDo'];
function tiSheet_(ten, cot) {
  var ss = ss_(), sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setBackground('#12313a').setFontColor('#ffffff');
    sh.setFrozenRows(1); sh.getRange(2, 1, sh.getMaxRows() - 1, cot.length).setNumberFormat('@');
  }
  return sh;
}
function tiChu_(v, n) { v = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim(); if (/^[=+\-@]/.test(v)) v = "'" + v; return v.slice(0, n || 300); }   // chặn công thức khi ghi Sheet
function tiNgay_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ_VN, 'yyyy-MM-dd HH:mm') : String(v == null ? '' : v); }   // Sheet có thể tự đổi chữ thành ngày
function tiGio_() { return Utilities.formatDate(new Date(), TZ_VN, 'yyyy-MM-dd HH:mm'); }
function tiMe_(token) { var me = docPhien_(token); return me ? { me: me } : { loi: sach_({ ok: false, hetHan: true, msg: 'Phiên đăng nhập đã hết hạn.' }) }; }
function tiQuanLy_(me) { return me.vaiTro === 'ADMIN' || me.vaiTro === 'TP'; }
function tiNgayLam_(x, cs) { var w = new Date(x + 'T12:00:00Z').getUTCDay(), nghi = {}; (cs.nghi || []).forEach(function(n) { nghi[n[0]] = 1; }); return (cs.lam || []).indexOf(x) >= 0 || (w !== 0 && !nghi[x]); }

/* ---------- Ghim (mỗi tài khoản tối đa 12: tab / mã đơn) ---------- */
function tiGhimDoc_(tk) { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('TI_GHIM_' + String(tk).toLowerCase()) || '[]'); } catch (e) { return []; } }
function tiGhim(token, ds) {
  var q = tiMe_(token); if (q.loi) return q.loi;
  var sach = (Array.isArray(ds) ? ds : []).slice(0, 12).map(function(g) { return { l: g && g.l === 'don' ? 'don' : 'tab', k: tiChu_(g && g.k, 60), t: tiChu_(g && g.t, 60) }; }).filter(function(g) { return g.k; });
  PropertiesService.getScriptProperties().setProperty('TI_GHIM_' + String(q.me.tk).toLowerCase(), JSON.stringify(sach));
  return sach_({ ok: true, ghim: sach });
}

/* ---------- Giao ca: TP / PP ghi cho xưởng mình; ban điều hành xem mọi xưởng ---------- */
function tiGhiGiaoCa(token, p) {
  var q = tiMe_(token); if (q.loi) return q.loi; var me = q.me; p = p || {};
  if (!tiQuanLy_(me)) return sach_({ ok: false, msg: 'Chỉ trưởng / phó phòng và ban điều hành ghi giao ca.' });
  var x = me.vaiTro === 'TP' ? String(me.xuong || '') : tiChu_(p.xuong, 20);
  if (!x || !docAnToan_('PhongBan').some(function(r) { return String(r.MaXuong) === x; })) return sach_({ ok: false, msg: 'Chọn xưởng.' });
  var vd = tiChu_(p.vanDe), vdo = tiChu_(p.viecDo), can = tiChu_(p.canCaSau);
  if (!vd && !vdo && !can) return sach_({ ok: false, msg: 'Ghi ít nhất 1 dòng.' });
  var l = LockService.getScriptLock(); l.waitLock(20000);
  try { tiSheet_('GiaoCa', TI_GC_COT).appendRow(['GC' + new Date().getTime(), tiGio_(), homNayVN_(), x, me.tk, tiChu_(me.ten, 60), vd, vdo, can]); }
  finally { l.releaseLock(); }
  try { delete __DOC_CACHE['GiaoCa']; } catch (e) {}
  ghiLog_(me, 'Giao ca', tenXuong_(x), '', [vd, vdo, can].join(' | ').slice(0, 200));
  return sach_({ ok: true, msg: 'Đã lưu giao ca – ca sau và ban điều hành thấy ở Tổng quan.' });
}

/* ---------- Khen tại chỗ: TP / PP khen người xưởng mình, ban điều hành khen bất kỳ ai (không cộng điểm KPI) ---------- */
function tiKhen(token, maNV, lyDo) {
  var q = tiMe_(token); if (q.loi) return q.loi; var me = q.me;
  if (!tiQuanLy_(me)) return sach_({ ok: false, msg: 'Chỉ trưởng / phó phòng và ban điều hành gửi lời khen.' });
  var nv = doc_('NhanSu').filter(function(r) { return String(r.MaNV) === String(maNV); })[0];
  if (!nv) return sach_({ ok: false, msg: 'Không thấy nhân viên ' + maNV + '.' });
  if (me.vaiTro === 'TP' && String(nv.MaXuong) !== String(me.xuong)) return sach_({ ok: false, msg: 'Trưởng / phó phòng chỉ khen người trong xưởng mình.' });
  if (String(nv.MaNV) === String(me.maNV)) return sach_({ ok: false, msg: 'Không tự khen mình được 🙂' });
  var ly = tiChu_(lyDo, 200); if (ly.length < 4) return sach_({ ok: false, msg: 'Ghi lý do khen (ít nhất vài chữ).' });
  var l = LockService.getScriptLock(); l.waitLock(20000);
  try { tiSheet_('LoiKhen', TI_KH_COT).appendRow(['KH' + new Date().getTime(), tiGio_(), homNayVN_(), me.tk, tiChu_(me.ten, 60), String(nv.MaNV), tiChu_(nv.HoTen, 60), String(nv.MaXuong || ''), ly]); }
  finally { l.releaseLock(); }
  try { delete __DOC_CACHE['LoiKhen']; } catch (e) {}
  ghiLog_(me, 'Khen', nv.MaNV + ' ' + nv.HoTen, '', ly);
  return sach_({ ok: true, msg: 'Đã gửi lời khen tới ' + nv.HoTen + '.' });
}

/* ---------- Chuỗi ngày đạt + kỷ lục (sản lượng bước xuất từng xưởng, theo nhật ký KPI) ----------
   "Ngày đạt" = ngày làm việc có sản lượng ≥ trung bình 30 ngày làm trước đó của CHÍNH xưởng đó (mỗi xưởng tự so với mình,
   không phạt xưởng ghi theo lớp như Sơn). Kỷ lục = ngày cao nhất 120 ngày gần nhất. Tính tới hết hôm qua; lưu tạm 3 giờ. */
function tiChuoi_() {
  var hn = homNayVN_(), K = 'TI_CHUOI_' + hn, c = CacheService.getScriptCache(), s = null;
  try { s = c.get(K); } catch (e) {}
  if (s) return JSON.parse(s);
  var cs = dhCongSuat_(), den = congNgay_(hn, -1), tu = congNgay_(hn, -170), xu = dhSanLuongXuong_(tu, den), ngay = [];
  for (var d = tu; d <= den; d = congNgay_(d, 1)) if (tiNgayLam_(d, cs)) ngay.push(d);
  var out = { den: den, x: {} };
  DH_XUONG_TT.forEach(function(X) {
    var o = xu[X]; if (!o) return;
    var v = ngay.map(function(d) { return Math.round(o.ngay[d] || 0); }), dat = [];
    for (var i = 0; i < v.length; i++) { var tr = v.slice(Math.max(0, i - 30), i).filter(function(n) { return n > 0; }), tb = tr.length ? tr.reduce(function(a, b) { return a + b; }, 0) / tr.length : 0; dat.push(tr.length >= 10 && v[i] > 0 && v[i] >= tb); }
    var chuoi = 0; for (var j = v.length - 1; j >= 0 && dat[j]; j--) chuoi++;
    var dai = 0, cur = 0; dat.forEach(function(b) { cur = b ? cur + 1 : 0; if (cur > dai) dai = cur; });
    var w = Math.max(0, v.length - 120), kl = 0, klN = '';
    for (var k = w; k < v.length; k++) if (v[k] > kl) { kl = v[k]; klN = ngay[k]; }
    var hq = v.length ? v[v.length - 1] : 0, truocMax = 0; for (var m = w; m < v.length - 1; m++) if (v[m] > truocMax) truocMax = v[m];
    var tr30 = v.slice(-31, -1).filter(function(n) { return n > 0; });
    out.x[X] = { ten: o.ten, chuoi: chuoi, dai: dai, kl: kl, klN: klN, hq: hq, hqN: ngay[ngay.length - 1] || den, phaKL: hq > 0 && hq > truocMax && truocMax > 0, tb30: tr30.length ? Math.round(tr30.reduce(function(a, b) { return a + b; }, 0) / tr30.length) : 0,
      tuan: tiTuan_(ngay, v) };
  });
  try { c.put(K, JSON.stringify(out), 10800); } catch (e) {}
  return out;
}
/* tổng tuần trước (thứ 2 – thứ 7) và tuần trước nữa + ngày cao nhất tuần trước */
function tiTuan_(ngay, v) {
  var hn = homNayVN_(), w = new Date(hn + 'T12:00:00Z').getUTCDay(), t2 = congNgay_(hn, -((w + 6) % 7)), a = congNgay_(t2, -7), b = congNgay_(t2, -14);
  var r = { tu: a, den: congNgay_(t2, -1), nay: 0, truoc: 0, max: 0, maxN: '', soNgay: 0 };
  ngay.forEach(function(d, i) { if (d >= a && d < t2) { r.nay += v[i]; r.soNgay++; if (v[i] > r.max) { r.max = v[i]; r.maxN = d; } } else if (d >= b && d < a) r.truoc += v[i]; });
  return r;
}

/* ---------- Đọc 1 lần cho Tổng quan / Việc hôm nay / TV ---------- */
function layTienIch(token, tv) {
  var q = tiMe_(token); if (q.loi) return q.loi; var me = q.me, hn = homNayVN_(), ql = tiQuanLy_(me); tv = !!tv && ql;   // TV chỉ cho quản lý
  var o = { ok: true, hn: hn, ghim: tiGhimDoc_(me.tk), baoViec: me.laOwner ? PropertiesService.getScriptProperties().getProperty('TI_BAO_VIEC') === '1' : null };
  var tu7 = congNgay_(hn, -7), tu31 = congNgay_(hn, -31), xm = String(me.xuong || '');
  var thay = function(r) { return ql ? (me.vaiTro === 'ADMIN' || String(r.MaXuong) === xm) : String(r.MaNV) === String(me.maNV); };   // CN chỉ thấy lời khen của chính mình
  o.khen = docAnToan_('LoiKhen').filter(function(r) { return tiNgay_(r.Ngay).slice(0, 10) >= tu31 && thay(r); }).map(function(r) { return { luc: tiNgay_(r.Luc), ai: r.NguoiKhen, ma: String(r.MaNV), ten: r.HoTen, x: String(r.MaXuong), tx: tenXuong_(r.MaXuong), ly: r.LyDo, toi: String(r.MaNV) === String(me.maNV) }; }).reverse().slice(0, 60);
  if (ql || tv) o.giaoCa = docAnToan_('GiaoCa').filter(function(r) { return tiNgay_(r.Ngay).slice(0, 10) >= tu7 && (me.vaiTro === 'ADMIN' || String(r.MaXuong) === xm); }).map(function(r) { return { luc: tiNgay_(r.Luc), x: String(r.MaXuong), tx: tenXuong_(r.MaXuong), ai: r.NguoiGhi, vd: r.VanDe, vdo: r.ViecDo, can: r.CanCaSau }; }).reverse().slice(0, 40);
  if (ql || tv) { try { var C = tiChuoi_(); o.chuoi = { den: C.den, x: Object.keys(C.x).filter(function(X) { return me.vaiTro === 'ADMIN' || tv || X === xm; }).map(function(X) { var z = C.x[X]; z.ma = X; return z; }) }; } catch (e) { o.chuoi = { loi: String(e && e.message || e) }; } }
  if (me.vaiTro === 'ADMIN' || tv) { try { o.homQua = tiHomQua_(o.chuoi); } catch (e2) { o.homQua = null; } }
  if (tv) { try { o.tk = tiTVTK_(); } catch (e3) { o.tk = null; } }   // 29/11: màn TV lấy từ Thống kê
  return sach_(o);
}
/* "Hôm qua nhà máy" – vài câu cho chủ sở hữu / ban điều hành (đọc to bằng giọng trình duyệt) */
function tiHomQua_(chuoi) {
  var hn = homNayVN_(), cau = [], x = (chuoi && chuoi.x) || [];
  var dg = x.filter(function(z) { return z.ma === 'DG'; })[0];
  if (dg) cau.push('Đóng gói ngày ' + dg.hqN.slice(8, 10) + '/' + dg.hqN.slice(5, 7) + ' được ' + dg.hq + ' sản phẩm' + (dg.tb30 ? ', ' + (dg.hq >= dg.tb30 ? 'cao hơn' : 'thấp hơn') + ' trung bình 30 ngày (' + dg.tb30 + ')' : '') + '.');
  var kl = x.filter(function(z) { return z.phaKL; }); if (kl.length) cau.push('Phá kỷ lục: ' + kl.map(function(z) { return z.ten.replace(/^Xưởng /, '') + ' ' + z.hq; }).join(', ') + '.');
  var dai = x.slice().sort(function(a, b) { return b.chuoi - a.chuoi; })[0]; if (dai && dai.chuoi >= 3) cau.push(dai.ten.replace(/^Xưởng /, '') + ' đang có chuỗi ' + dai.chuoi + ' ngày liền đạt.');
  try { var d = dhDocDon_(false), tre = {}, thieu = 0; d.don.forEach(function(o) { if (o.dung || !(o.thieu > 0) || !o.dl || o.dl >= hn) return; tre[o.maDon + '|' + o.tab] = 1; thieu += o.thieu; });
    var n = Object.keys(tre).length; cau.push(n ? n + ' đơn đang trễ hạn, còn thiếu ' + thieu + ' sản phẩm.' : 'Không có đơn trễ hạn.'); } catch (e) {}
  var hq = congNgay_(hn, -1), kh = docAnToan_('LoiKhen').filter(function(r) { return tiNgay_(r.Ngay).slice(0, 10) === hq; }).length; if (kh) cau.push('Hôm qua có ' + kh + ' lời khen.');
  var gc = docAnToan_('GiaoCa').filter(function(r) { return tiNgay_(r.Ngay).slice(0, 10) === hq && String(r.VanDe || '').trim(); }); if (gc.length) cau.push(gc.length + ' xưởng ghi vấn đề khi giao ca: ' + gc.map(function(r) { return tenXuong_(r.MaXuong).replace(/^Xưởng /, ''); }).join(', ') + '.');
  return cau;
}

/* ---------- Hỏi bằng câu tự nhiên (không dùng AI: hiểu từ khóa) ---------- */
function tiBoDau_(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim(); }
function layTraLoi(token, cau) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  var c = tiBoDau_(cau), hn = homNayVN_(), so = function(n) { return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var ng = function(x) { return x ? x.slice(8, 10) + '/' + x.slice(5, 7) : '–'; };
  if (!c) return sach_({ ok: true, tl: [] });
  /* sản lượng xưởng */
  var X = null; DH_XUONG_TT.forEach(function(m) { var t = tiBoDau_(tenXuong_(m)).replace(/^xuong /, ''); if (!X && t && c.indexOf(t) >= 0) X = m; });
  if (!X && /dong goi/.test(c)) X = 'DG';
  if (X && /san luong|lam duoc|bao nhieu|ra|dong goi|ky luc|chuoi/.test(c)) {
    if (q.me.vaiTro === 'TP' && X !== String(q.me.xuong || '')) return sach_({ ok: true, tl: ['Trưởng / phó phòng xem sản lượng xưởng mình ở Tổng quan.'] });
    var C = tiChuoi_(), z = C.x[X]; if (!z) return sach_({ ok: true, tl: ['Chưa có số sản lượng của ' + tenXuong_(X) + '.'] });
    return sach_({ ok: true, tl: [z.ten + ' ngày ' + ng(z.hqN) + ': ' + so(z.hq) + ' sp (TB 30 ngày ' + so(z.tb30) + ').', 'Tuần trước (' + ng(z.tuan.tu) + '–' + ng(z.tuan.den) + '): ' + so(z.tuan.nay) + ' sp, tuần trước nữa ' + so(z.tuan.truoc) + ' sp.', 'Chuỗi ngày đạt: ' + z.chuoi + ' ngày · kỷ lục 120 ngày: ' + so(z.kl) + ' sp (' + ng(z.klN) + ').'], tab: 'dash' });
  }
  var d; try { d = dhDocDon_(false); } catch (e) { return sach_({ ok: false, msg: 'Không đọc được Sheet đơn: ' + (e && e.message || e) }); }
  /* mã đơn cụ thể – 29/11: gõ 1 phần mã / tên khách (vd. "Seybert") cũng được; hỏi "sản phẩm nào" thì liệt kê từng mã hàng còn thiếu */
  var gon = function(x) { return tiBoDau_(x).replace(/[^a-z0-9]/g, ''); }, cg = gon(cau);
  var BO = { don: 1, con: 1, thieu: 1, nhung: 1, san: 1, pham: 1, nao: 1, bao: 1, nhieu: 1, cua: 1, the: 1, gi: 1, cac: 1, hang: 1, mat: 1, la: 1, ma: 1, tre: 1, han: 1, sap: 1, den: 1, toi: 1, tong: 1, ton: 1, xem: 1, cho: 1, nhe: 1, oi: 1, khach: 1, voi: 1, chua: 1, xong: 1, giao: 1, dat: 1, list: 1, liet: 1, ke: 1, hom: 1, nay: 1, qua: 1 };
  Object.keys(DH_NHAN_TAB).forEach(function(t) { tiBoDau_(t + ' ' + DH_NHAN_TAB[t]).split(/[^a-z0-9]+/).forEach(function(w) { BO[w] = 1; }); });
  var tu = tiBoDau_(cau).split(/[^a-z0-9]+/).filter(function(w) { return w.length >= 4 && !BO[w]; });
  var khop = d.don.filter(function(o) { if (o.dung) return false; var m = gon(o.maDon); if (m.length >= 3 && cg.indexOf(m) >= 0) return true;
    var nd = gon(o.nguoiDat); return tu.some(function(w) { return m.indexOf(w) >= 0 || (nd && nd.indexOf(w) >= 0); }); });
  if (khop.length) {
    var nh = {}; khop.forEach(function(o) { var k = o.maDon + '|' + dhTabK_(o.tab), g = nh[k] || (nh[k] = { ma: o.maDon, kenh: DH_NHAN_TAB[o.tab] || o.tab, sl: 0, th: 0, dl: '', ds: [] }); g.sl += o.sl; g.th += o.thieu; if (o.thieu > 0 && o.dl && (!g.dl || o.dl < g.dl)) g.dl = o.dl; if (o.thieu > 0) g.ds.push(o); });
    var gs = Object.keys(nh).map(function(k) { return nh[k]; }).sort(function(a, b) { return b.th - a.th || String(a.dl).localeCompare(String(b.dl)); });
    var conT = gs.filter(function(g) { return g.th > 0; }), lietKe = /san pham|nhung|nao|ma hang|chi tiet|liet ke|mat hang|gi /.test(c + ' ');
    var tl2 = []; if (!conT.length) tl2.push('Các đơn khớp "' + (tu.join(' ') || cau) + '" (' + gs.length + ' đơn) đã đủ hàng – không còn thiếu.');
    conT.slice(0, lietKe ? 3 : 8).forEach(function(g) {
      tl2.push('Đơn ' + g.ma + ' (' + g.kenh + (g.dl ? ', hạn ' + ng(g.dl) + (g.dl < hn ? ' – ĐANG TRỄ' : '') : '') + '): còn thiếu ' + so(g.th) + ' / ' + so(g.sl) + ' sp ở ' + g.ds.length + ' mã hàng' + (lietKe ? ':' : '.'));
      if (lietKe) g.ds.sort(function(a, b) { return b.thieu - a.thieu; }).slice(0, 25).forEach(function(o) { tl2.push('   – ' + o.ten + ': thiếu ' + so(o.thieu) + ' / đặt ' + so(o.sl) + (o.dl && o.dl !== g.dl ? ' (hạn ' + ng(o.dl) + ')' : '')); });
      if (lietKe && g.ds.length > 25) tl2.push('   … và ' + (g.ds.length - 25) + ' mã nữa – bấm Mở đơn để xem đủ.');
    });
    if (conT.length > (lietKe ? 3 : 8)) tl2.push('… còn ' + (conT.length - (lietKe ? 3 : 8)) + ' đơn khớp nữa – gõ rõ mã đơn hơn.');
    return sach_({ ok: true, tl: tl2, tab: 'dh', tim: conT.length === 1 || gs.length === 1 ? (conT[0] || gs[0]).ma : (tu[0] || '') });
  }
  /* theo kênh */
  var kn = null; Object.keys(DH_NHAN_TAB).forEach(function(t) { var a = tiBoDau_(DH_NHAN_TAB[t]), b = tiBoDau_(t); if (!kn && ((a && c.indexOf(a) >= 0) || (b && c.indexOf(b) >= 0))) kn = dhTabK_(t); });
  if (!kn && tu.length && /\b(don|thieu|con|tre|han|ma|khach|hang)\b/.test(c)) return sach_({ ok: true, tl: ['Không thấy đơn nào có mã / khách "' + tu.join(' ') + '". Thử gõ đúng 1 phần mã đơn (vd. SEYBERT, KHO-26/09) hoặc tên kênh.'] });
  var loc = d.don.filter(function(o) { return !o.dung && (!kn || dhTabK_(o.tab) === kn); }), ten = kn ? (DH_NHAN_TAB[kn] || kn) : 'toàn nhà máy';
  var nhom = {}; loc.forEach(function(o) { var k = o.maDon + '|' + o.tab, g = nhom[k] || (nhom[k] = { ma: o.maDon, thieu: 0, dl: '' }); g.thieu += o.thieu; if (o.thieu > 0 && o.dl && (!g.dl || o.dl < g.dl)) g.dl = o.dl; });
  var gs = Object.keys(nhom).map(function(k) { return nhom[k]; }), thieu = gs.reduce(function(a, g) { return a + g.thieu; }, 0);
  var tre = gs.filter(function(g) { return g.thieu > 0 && g.dl && g.dl < hn; }), sap = gs.filter(function(g) { return g.thieu > 0 && g.dl && g.dl >= hn && g.dl <= congNgay_(hn, 10); });
  var tl = [];
  if (/tre/.test(c)) tl.push(ten + ': ' + tre.length + ' đơn trễ hạn, còn thiếu ' + so(tre.reduce(function(a, g) { return a + g.thieu; }, 0)) + ' sp' + (tre.length ? ' – nặng nhất: ' + tre.sort(function(a, b) { return b.thieu - a.thieu; }).slice(0, 3).map(function(g) { return g.ma + ' (' + so(g.thieu) + ')'; }).join(', ') : '') + '.');
  if (/sap|den han|toi han|han/.test(c) && !/tre/.test(c)) tl.push(ten + ': ' + sap.length + ' đơn đến hạn trong 10 ngày, còn thiếu ' + so(sap.reduce(function(a, g) { return a + g.thieu; }, 0)) + ' sp.');
  if (/thieu|con|ton|bao nhieu|tong/.test(c) || (kn && !tl.length)) tl.push(ten + ': còn thiếu ' + so(thieu) + ' sp ở ' + gs.filter(function(g) { return g.thieu > 0; }).length + ' đơn (đã trừ đơn tạm dừng; Sheet đọc lúc ' + d.luc + ').');
  if (!tl.length) return sach_({ ok: true, tl: [], goiY: ['Kho còn thiếu bao nhiêu?', 'Đơn trễ hạn của Dealer', 'Đơn nào sắp đến hạn?', 'Sản lượng Đóng gói hôm qua', 'Kỷ lục xưởng Sơn'] });
  return sach_({ ok: true, tl: tl, tab: 'dh' });
}

/* ---------- Email báo việc cần quyết (chủ sở hữu bật; 7h–21h, gom mỗi giờ, chỉ việc MỚI) ---------- */
var TI_BV_HAM = 'TI_BAO_VIEC_GIO';
function tiBatBaoViec(token, bat) {
  var q = tiMe_(token); if (q.loi) return q.loi; if (!q.me.laOwner) return sach_({ ok: false, msg: 'Chỉ chủ sở hữu.' });
  var p = PropertiesService.getScriptProperties(), L = LockService.getScriptLock(); if (!L.tryLock(10000)) return sach_({ ok: false, msg: 'Máy chủ đang bận, thử lại.' });
  try {
    ScriptApp.getProjectTriggers().forEach(function(t) { if (t.getHandlerFunction() === TI_BV_HAM) ScriptApp.deleteTrigger(t); });
    if (bat) { ScriptApp.newTrigger(TI_BV_HAM).timeBased().everyHours(1).create(); p.setProperty('TI_BAO_VIEC', '1'); p.setProperty('TI_BV_DA', JSON.stringify(tiViecQuyet_().map(function(v) { return v.id; }))); }   // việc đang có lúc bật: không báo lại
    else p.deleteProperty('TI_BAO_VIEC');
  } finally { L.releaseLock(); }
  ghiLog_(q.me, 'Email báo việc cần quyết', bat ? 'bật' : 'tắt', '', '');
  return sach_({ ok: true, bat: !!bat, msg: bat ? 'Đã bật: có việc MỚI cần bạn quyết thì email trong vòng 1 giờ (7h–21h).' : 'Đã tắt email báo việc.' });
}
function tiViecQuyet_() {
  var v = [], hn = homNayVN_(), hq = congNgay_(hn, -1);
  try { var ss = dhhSS_(false); if (ss) {
    dbDoc_(ss).filter(function(r) { return r.TrangThai === 'CHO_DUYET'; }).forEach(function(r) { v.push({ id: 'DB:' + (r.Id || r.MaDon), t: 'Đơn mới của Bán hàng chờ duyệt: ' + r.MaDon + ' (' + (DH_NHAN_TAB[r.Tab] || r.Tab) + ', ' + r.NguoiTao + ')' }); });
    dhhDoc_(ss, 'DeNghiUu').filter(function(r) { return r.TrangThai === 'CHO'; }).forEach(function(r) { v.push({ id: 'DN:' + r.Id, t: 'Bán hàng đề nghị ưu tiên đơn ' + r.MaDon + ' (' + r.NguoiTao + ')' }); });
  } } catch (e) {}
  try { var d = dhDocDon_(false), da = {}; d.don.forEach(function(o) { if (o.dung || !(o.thieu > 0) || o.dl !== hq) return; var k = o.maDon + '|' + o.tab; if (da[k]) return; da[k] = 1; v.push({ id: 'TRE:' + k + ':' + hq, t: 'Đơn vừa thành TRỄ HẠN: ' + o.maDon + ' (' + (DH_NHAN_TAB[o.tab] || o.tab) + ', hạn ' + o.dl.slice(8, 10) + '/' + o.dl.slice(5, 7) + ')' }); }); } catch (e2) {}
  return v;
}
function TI_BAO_VIEC_GIO(e) {
  if (!noiBo_(e)) return chanWeb_('TI_BAO_VIEC_GIO');
  var p = PropertiesService.getScriptProperties(); if (p.getProperty('TI_BAO_VIEC') !== '1') return;
  var gio = Number(Utilities.formatDate(new Date(), TZ_VN, 'H')); if (gio < 7 || gio >= 21) return;   // giờ nghỉ: im lặng, sáng gom lại
  try {
    var da = {}; try { JSON.parse(p.getProperty('TI_BV_DA') || '[]').forEach(function(i) { da[i] = 1; }); } catch (x) {}
    var ds = tiViecQuyet_(), moi = ds.filter(function(v) { return !da[v.id]; });
    p.setProperty('TI_BV_DA', JSON.stringify(ds.map(function(v) { return v.id; }).slice(-400)));
    if (!moi.length) return;
    var to = Session.getEffectiveUser().getEmail(), url = ''; try { url = ScriptApp.getService().getUrl(); } catch (eU) {}
    var e2 = function(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    MailApp.sendEmail({ to: to, subject: 'Cần bạn quyết: ' + moi.length + ' việc mới', name: 'Hệ thống KPI sản xuất',
      htmlBody: '<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;color:#1d2327"><p><b>' + moi.length + ' việc mới cần bạn quyết</b> (gom trong 1 giờ qua):</p><ul>' + moi.slice(0, 20).map(function(v) { return '<li>' + e2(v.t) + '</li>'; }).join('') + '</ul>' + (url ? '<p><a href="' + e2(url) + '">Mở web KPI</a></p>' : '') + '<p style="color:#5b6670;font-size:12px">Chỉ gửi khi có việc mới, 7h–21h. Tắt ở Tổng quan › ⚙ Tiện ích.</p></div>' });
  } catch (x2) { try { ghiLog_({ tk: 'HE_THONG', ten: 'Hệ thống' }, 'Email báo việc lỗi', String(x2 && x2.message || x2).slice(0, 200), '', ''); } catch (x3) {} }
}

/* 29/11 (chủ dự án): thêm màn TV họp đầu ca lấy từ Thống kê (tkTinh_ – cùng số trang Thống kê, nhớ tạm 10 phút).
   Chỉ nêu tên người ở tin tốt (lên bậc KPI); vắng / vi phạm chỉ đếm theo xưởng / theo loại. */
function tiTVTK_() {
  var K = tkTinh_(kyVN_()), hn = homNayVN_(), nl = (K.ngayLam || []).filter(function(d) { return d < hn; }), hq = nl.length ? nl[nl.length - 1] : '';
  var ten = {}; (K.xuong || []).forEach(function(x) { ten[x[0]] = String(x[1]).replace(/^Xưởng\s+/i, ''); });
  var dd = K.dd || { x: {}, ngay: {} }, cd = K.cd || { x: {}, hsNgay: {} }, r1 = function(v) { return v == null ? null : Math.round(v * 10) / 10; };
  var x = (K.xuong || []).map(function(z) { var m = z[0], o = dd.x[m] || {}, c = cd.x[m] || {}, vh = ((dd.ngay || {})[hq] || {})[m] || 0;
    return { ma: m, ten: ten[m], nguoi: o.nguoi || 0, coMat: o.nguoi ? r1(Math.max(0, o.nguoi - vh)) : null, vang: o.cong ? r1(o.vang / o.cong * 100) : null, nkl: r1(o.nkl || 0), tb: o.tbDiLam,
      hs: c.hs == null ? null : r1(c.hs), hsHq: ((cd.hsNgay || {})[m] || {})[hq] == null ? null : r1(cd.hsNgay[m][hq]) }; }).filter(function(z) { return z.nguoi || z.hs != null; });
  var kp = K.kpi || {}, kx = (kp.theoKy || {})[kp.ky] || {}, loai = {};
  var kpi = (K.xuong || []).map(function(z) { var m = z[0], o = kx[m]; if (!o || !o.n) return null; Object.keys(o.loai).forEach(function(l) { loai[l] = (loai[l] || 0) + o.loai[l]; });
    return { ma: m, ten: ten[m], n: o.n, hs: r1(o.hs / o.n), cl: r1(o.cl / o.n), tt: r1(o.tt / o.n), at: r1(o.at / o.n), tong: r1(o.tong / o.n),
      xu: (kp.dsKy || []).map(function(k) { var q = ((kp.theoKy || {})[k] || {})[m]; return q && q.n ? r1(q.tong / q.n) : null; }) }; }).filter(Boolean);
  var com = ((K.com || {}).ngay || {})[hn] || null;
  return { hq: hq, thang: K.thang, x: x, kpi: { ky: kp.ky || '', dsKy: kp.dsKy || [], x: kpi, loai: loai,
      len: (kp.len || []).slice(0, 10).map(function(p) { return { ten: p.ten, tx: ten[p.mx] || p.mx, tu: p.tu, den: p.den }; }) },
    vp: (kp.viPham || []).slice(0, 6).map(function(v) { return { ten: v.ten, n: v.n }; }), com: com ? { an: com.an || 0, khong: com.khong || 0, chua: com.chua || 0 } : null };
}


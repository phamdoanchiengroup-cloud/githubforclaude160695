
/* ------------------------------------------------------------------------------------------------------------------------------------
 * "Gieo và gặt" (29/11/2026) – đọc Phi Tinh theo khung "Lộc là nhân tốt, Kỵ chuyển tới là quả" của Phi Tinh hiện đại (Lương Nhược Du,
 * Khâm Thiên môn). Nghiên cứu: nghien-cuu/tu-vi-nhan-qua/00-nghien-cuu.md (mục 3, 4, 6.3, 7). Văn: nghien-cuu/phi-tinh/gieo-gat.json (PT_GG).
 * Quyết định chủ dự án 24/11: chỉ chủ sở hữu thấy (tab ✶ Phi Tinh); không dùng chữ tâm linh ở chỗ khách thấy; bỏ trục Tật Ách;
 * mỗi mục có Thuận / Nghịch dài ngang nhau, gợi ý một câu đặt sau; tầng bán: goc (miễn phí) | nguyen_cuc (9 xu) | dai_van (19 xu).
 * ---------------------------------------------------------------------------------------------------------------------------------- */
var PT_GG_NGUOI = ['Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Nô Bộc', 'Thiên Di', 'Phụ Mẫu'];
var PT_GG_TANG = { goc: 'Gốc – miễn phí', nguyen_cuc: 'Bản đồ nguyên cục – 9 xu', dai_van: 'Các chặng mười năm – 19 xu' };
/** Chỉ hiện chặng đại vận có tuổi bắt đầu ≤ số này (chủ dự án chốt 5/12: "chỉ tới ~95 tuổi") */
var PT_GG_TUOI_TOI_DA = 95;
/** Tầng bán → mã phần trong TT_PHAN_MAC_DINH (ThanhToan.gs). Tầng goc miễn phí. */
var PT_GG_PHAN = { nguyen_cuc: 'gg_nguyen', dai_van: 'gg_dai_van' };
function ggV_() { return typeof PT_GG !== 'undefined' ? PT_GG : {}; }
function ggLv_(X) { return (ggV_().lv || {})[X] || ptLv_(X); }
/** Nhãn ngắn của cung để ghép vào câu (nhãn dài lv vẫn dùng cho tiêu đề) */
function ggLn_(X) { return (ggV_().lvNgan || {})[X] || ggLv_(X); }
/** Ghép danh sách: 'a, b và c'; noi = ', ở ' để mỗi mục có chữ 'ở' riêng */
function ggDs_(ds, noi) { noi = noi || ', '; return ds.length < 2 ? (ds[0] || '') : ds.slice(0, -1).join(noi) + (noi === ', ' ? ' và ' : ' và ở ') + ds[ds.length - 1]; }
/** Chọn câu thứ n khi văn nguồn là mảng (đổi câu để các dòng liền nhau không lặp khuôn) */
function ggChon_(x, n) { return Array.isArray(x) ? x[n % x.length] : x; }
function ggHoa_(s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function ggThay_(s, o) { return String(s || '').replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
function ggNoi_(ds) { return ds.filter(Boolean).map(ggHoa_).join(' ').replace(/\s+/g, ' ').trim(); }
/** Cân hai mặt: bên nào ngắn quá (dưới 60% bên kia) thì thêm câu nền của bên đó (nếu có) */
function ggCan_(T, N, nenT, nenN) {
  var lt = ggNoi_(T).length, ln = ggNoi_(N).length;
  if (nenT && lt < ln * 0.6) T.push(nenT); else if (nenN && ln < lt * 0.6) N.push(nenN);
}
function ggMuc_(tang, T, N, goiY, canCu, them) {
  var m = { tang: tang, thuan: ggNoi_(T), nghich: ggNoi_(N), goiY: ggHoa_(goiY || ''), canCu: canCu || [] };
  Object.keys(them || {}).forEach(function (k) { m[k] = them[k]; });
  return m;
}
function ggNga_(N, o) { return !!PT_NGA[N.ten[o]]; }

/** Chuỗi Lộc chuyển Kỵ có truy Lộc / truy Kỵ (Lương Nhược Du – trục 3).
 *  Lộc vào ô dau → can của ô đó phi Kỵ sang B. Tại B: truy Lộc (cung khác phi Lộc CÙNG SAO với sao Kỵ vừa tới B) hoặc
 *  truy Kỵ (cung khác phi Kỵ vào B, không cần cùng sao) thì nối tiếp: B phi Kỵ sang ô sau. Dừng khi: lặp lại ô cũ ('lap'),
 *  ô tự hóa Kỵ ly tâm ('tuHoaKy'), không truy được ('khongTruy'), sao không có trên lá số ('khongSao'), hoặc đủ 6 bước ('toiDa').
 *  Trả về { o: [ô...], buoc: [{tu, den, sao, truy: {loai, o, sao} | null}], dung } */
function ptLocChuyenKy_(N, dau) {
  var phi = N.phi, o = [], buoc = [], dung = null;
  if (dau == null) return { o: o, buoc: buoc, dung: 'khongSao' };
  o.push(dau);
  var cur = dau;
  for (var n = 0; n < 6; n++) {
    var k = phi[cur][3];
    if (k.toi == null) { dung = 'khongSao'; break; }
    if (k.toi === cur) { dung = 'tuHoaKy'; break; }
    var B = k.toi, b = { tu: cur, den: B, sao: k.sao, truy: null };
    buoc.push(b);
    if (o.indexOf(B) >= 0) { o.push(B); dung = 'lap'; break; }
    o.push(B);
    if (phi[B][3].toi === B) { dung = 'tuHoaKy'; break; }
    var t = null;
    for (var c = 0; c < 12 && !t; c++) if (c !== cur && c !== B && phi[c][0].toi === B && phi[c][0].sao === k.sao) t = { loai: 'truyLoc', o: c, sao: phi[c][0].sao };
    for (var c2 = 0; c2 < 12 && !t; c2++) if (c2 !== cur && c2 !== B && phi[c2][3].toi === B) t = { loai: 'truyKy', o: c2, sao: phi[c2][3].sao };
    if (!t) { dung = 'khongTruy'; break; }
    b.truy = t; cur = B;
  }
  return { o: o, buoc: buoc, dung: dung || 'toiDa' };
}

/** Bảng 6 người (trục 6): với mỗi tha cung X – Kỵ đi (ngã cung → X), Kỵ đến (X → ngã cung), Lộc đi/đến, Lộc/Kỵ năm sinh tại X,
 *  Tuần hoàn Kỵ (X ⇄ ngã cung đều phi Kỵ cho nhau), Thị phi Kỵ (một bên cho Lộc, bên kia trả Kỵ). "Ta" = Mệnh và các ngã cung. */
function ptLucThanNhanQua_(N) {
  var phi = N.phi, ten = N.ten, nga = [];
  for (var i = 0; i < 12; i++) if (PT_NGA[ten[i]]) nga.push(i);
  function tenDs(ds) { return ds.map(function (a) { return ten[a]; }); }
  return PT_GG_NGUOI.map(function (X) {
    var x = N.o[X];
    var kyDi = nga.filter(function (a) { return phi[a][3].toi === x; }), locDi = nga.filter(function (a) { return phi[a][0].toi === x; });
    var kyDen = nga.filter(function (a) { return phi[x][3].toi === a; }), locDen = nga.filter(function (a) { return phi[x][0].toi === a; });
    return { cung: X, o: x,
      kyDi: tenDs(kyDi), kyDen: tenDs(kyDen), locDi: tenDs(locDi), locDen: tenDs(locDen),
      kyGoc: N.sn[3].toi === x, locGoc: N.sn[0].toi === x,
      tuanHoan: tenDs(nga.filter(function (a) { return phi[x][3].toi === a && phi[a][3].toi === x; })),
      thiPhiTaCho: tenDs(nga.filter(function (a) { return phi[a][0].toi === x && phi[x][3].toi === a; })),
      thiPhiNguoiCho: tenDs(nga.filter(function (a) { return phi[x][0].toi === a && phi[a][3].toi === x; })) };
  });
}

/** Nhãn 12 đại vận (trục 9, mục 4.1 bước 6). Tứ Hóa đại vận = phi hóa của cung vận (can cố định theo Ngũ Hổ Độn).
 *  gặt: Lộc vận vào ngã cung hoặc trùng ô Lộc năm sinh.
 *  bỏ công: Kỵ vận vào hoặc xung tam hợp Mệnh – Tài – Quan, hoặc xung chính cung vận (ví dụ 4.3).
 *  bài cũ quay lại: Kỵ vận rơi đúng ô Kỵ năm sinh hoặc ô Lai Nhân (ưu tiên cao nhất). Chủ dự án chốt 5/12: bỏ điều kiện
 *  "ô cuối chuỗi Kỵ chuyển Kỵ" và không gắn ở chặng đầu đời (chặng đại vận đầu tiên) cho nhãn hiếm, đáng tin hơn.
 *  Chỉ trả các chặng có tuổi bắt đầu ≤ PT_GG_TUOI_TOI_DA (95) – chặng sau đó quá xa, bỏ.
 *  Nhãn: bai_cu > vua_gat_vua_gieo > gat > bo_cong > can_bang. Độ tin của nhãn: thấp (suy luận). */
function ptNhanDv_(N) {
  var P = N.P, I = N.I, ten = N.ten, L0 = N.sn[0].toi, K0 = N.sn[3].toi, ra = [];
  var dau = null;                                                                    // tuổi bắt đầu chặng đầu đời
  for (var d0 = 0; d0 < 12; d0++) if (P[d0].daiHan != null && (dau == null || P[d0].daiHan < dau)) dau = P[d0].daiHan;
  for (var d = 0; d < 12; d++) {
    if (P[d].daiHan == null || P[d].daiHan > PT_GG_TUOI_TOI_DA) continue;
    var L = N.phi[d][0].toi, K = N.phi[d][3].toi, ly = { gat: [], boCong: [], baiCu: [] };
    if (L != null && PT_NGA[ten[L]]) ly.gat.push('Lộc vận nhập ngã cung ' + ten[L]);
    if (L != null && L === L0) ly.gat.push('Lộc vận trùng ô Lộc năm sinh (' + ten[L] + ')');
    var dauDoi = P[d].daiHan === dau;
    if (K != null) {
      if (N.tamHop.indexOf(K) >= 0) ly.boCong.push('Kỵ vận nhập ' + ten[K] + ' (tam hợp Mệnh – Tài – Quan)');
      if (N.tamHop.indexOf(ptD_(K)) >= 0) ly.boCong.push('Kỵ vận xung ' + ten[ptD_(K)] + ' (tam hợp Mệnh – Tài – Quan)');
      if (ptD_(K) === d && N.tamHop.indexOf(d) < 0) ly.boCong.push('Kỵ vận xung chính cung vận ' + ten[d]);
      if (!dauDoi && K === K0) ly.baiCu.push('Kỵ vận trùng ô Kỵ năm sinh (' + ten[K] + ')');
      if (!dauDoi && K === N.ln && K !== K0) ly.baiCu.push('Kỵ vận nhập ô Lai Nhân (' + ten[K] + ')');
    }
    var gat = ly.gat.length > 0, bo = ly.boCong.length > 0, cu = ly.baiCu.length > 0;
    var nhan = cu ? 'bai_cu' : gat && bo ? 'vua_gat_vua_gieo' : gat ? 'gat' : bo ? 'bo_cong' : 'can_bang';
    ra.push({ o: d, cung: ten[d], can: CAN[P[d].can], chi: CHI[d], tuoi: P[d].daiHan, den: P[d].daiHan + 9, nay: I.tuoi >= P[d].daiHan && I.tuoi <= P[d].daiHan + 9,
      loc: L == null ? null : { o: L, cung: ten[L], sao: N.phi[d][0].sao }, ky: K == null ? null : { o: K, cung: ten[K], sao: N.phi[d][3].sao },
      gat: gat, boCong: bo, baiCu: cu, ly: ly, nhan: nhan });
  }
  ra.sort(function (a, b) { return a.tuoi - b.tuoi; });
  return ra;
}

/** Dựng khối "Gieo và gặt": { mo, goc, hatGiong, dongChay[], qua, nguoi[6], buong[], daiVan[12], canCu[] }.
 *  Mỗi mục: { tang, thuan, nghich, goiY, canCu, ... dữ liệu thô }. */
function ptGieoGat_(N) {
  var V = ggV_(), ten = N.ten, P = N.P, L0 = N.sn[0].toi, K0 = N.sn[3].toi, ln = N.ln;
  var lv = function (o) { return ggLn_(ten[o]); };
  var G = { mo: { tang: 'goc', text: V.mo || '' } };
  // 1. Gốc – Lai Nhân
  if (ln >= 0) {
    var g = (V.goc || {})[ten[ln]] || {};
    G.goc = ggMuc_('goc', [g.thuan], [g.nghich], g.goiY, ['Lai Nhân cung: ' + ten[ln] + ' (' + CAN[P[ln].can] + ' ' + CHI[ln] + ') – cung có can trùng can năm sinh (bỏ Tý, Sửu), nơi phát ra Tứ Hóa năm sinh. Khâm Thiên môn gọi là nơi khởi lên động lực và bài học của đời này (độ tin cao cho cách tìm cung, trung bình cho ý nghĩa).'],
      { cung: ten[ln], o: ln, hatGiong: L0 != null ? (((V.hat || {})[ten[L0]] || {}).tom || '') : '' });
  }
  // 2. Hạt giống – Lộc năm sinh
  if (L0 != null) {
    var h = (V.hat || {})[ten[L0]] || {}, T = [h.thuan], Nn = [h.nghich];
    if (L0 === ln) { T.push((V.hatTaiGoc || {}).thuan); Nn.push((V.hatTaiGoc || {}).nghich); }
    G.hatGiong = ggMuc_('nguyen_cuc', T, Nn, h.goiY, ['Hóa Lộc năm sinh (' + N.sn[0].sao + ') nhập ' + ten[L0] + ' (' + (ggNga_(N, L0) ? 'ngã cung' : 'tha cung') + ')' + (L0 === ln ? ' – trùng ô Lai Nhân' : '') + '. Lộc là "nhân tốt": chỗ đời dễ cho duyên, niềm vui và cơ hội.'],
      { cung: ten[L0], o: L0, nga: ggNga_(N, L0), tom: h.tom || '' });
  }
  // 3. Dòng chảy – Lộc chuyển Kỵ
  var C = ptLocChuyenKy_(N, L0), CH = V.chay || {}, DU = CH.dung || {};
  G.chuoiLoc = { o: C.o, cung: C.o.map(function (x) { return ten[x]; }), dung: C.dung };
  var daGap = {};
  G.dongChay = C.buoc.map(function (b, n) {
    var kieu = (ggNga_(N, b.tu) ? 'nga' : 'tha') + (ggNga_(N, b.den) ? 'Nga' : 'Tha'), k = CH[kieu] || {}, o = { A: lv(b.tu), B: lv(b.den) };
    if (daGap[kieu] && k.lai) k = k.lai;                                    // cùng kiểu mắt xích lần thứ hai trở đi: câu khác cho đỡ lặp
    daGap[kieu] = 1;
    var T2 = [ggThay_(k.thuan, o)], N2 = [ggThay_(k.nghich, o)], cuoi = n === C.buoc.length - 1;
    if (cuoi && DU[C.dung]) { T2.push(DU[C.dung].thuan); N2.push(DU[C.dung].nghich); }
    var cc = [(n === 0 ? 'Lộc chuyển Kỵ: ' : 'Mắt xích ' + (n + 1) + ': ') + ten[b.tu] + ' (can ' + CAN[P[b.tu].can] + ') phi Kỵ (' + b.sao + ') nhập ' + ten[b.den] + ' – ' + (ggNga_(N, b.tu) ? 'ngã' : 'tha') + ' cung sang ' + (ggNga_(N, b.den) ? 'ngã' : 'tha') + ' cung.'];
    if (b.truy) cc.push((b.truy.loai === 'truyLoc' ? 'Truy Lộc: ' + ten[b.truy.o] + ' phi Lộc cùng sao ' + b.truy.sao : 'Truy Kỵ: ' + ten[b.truy.o] + ' phi Kỵ (' + b.truy.sao + ')') + ' vào ' + ten[b.den] + ' nên dòng chảy nối tiếp.');
    if (cuoi) cc.push('Dừng: ' + ({ lap: 'quay lại ô đã đi qua', tuHoaKy: 'ô cuối tự hóa Kỵ ly tâm', khongTruy: 'không truy Lộc, truy Kỵ được', toiDa: 'đủ 6 bước', khongSao: 'sao Kỵ không có trên lá số' }[C.dung]) + '. Quy tắc: Lương Nhược Du (truy Lộc cần cùng sao, truy Kỵ không cần).');
    return ggMuc_('nguyen_cuc', T2, N2, n === 0 ? ggThay_(CH.goiY, o) : '', cc, { tu: ten[b.tu], den: ten[b.den], kieu: kieu, truy: b.truy ? { loai: b.truy.loai, cung: ten[b.truy.o], sao: b.truy.sao } : null });
  });
  if (!G.dongChay.length && L0 != null) {
    var kd = C.dung === 'tuHoaKy' ? CH.khongDi : DU[C.dung], o2 = { A: lv(L0) };
    G.dongChay.push(ggMuc_('nguyen_cuc', [ggThay_((kd || {}).thuan, o2)], [ggThay_((kd || {}).nghich, o2)], '', [ten[L0] + ' nhận Lộc năm sinh nhưng ' + (C.dung === 'tuHoaKy' ? 'tự hóa Kỵ ly tâm ngay tại chỗ' : 'không phi Kỵ đi được') + ' – dòng chảy không đi tiếp.'], { tu: ten[L0], den: null, kieu: 'tai_cho', truy: null }));
  }
  // 4. Quả – Kỵ năm sinh và chuỗi Kỵ chuyển Kỵ
  if (K0 != null) {
    var q = (V.qua || {})[ten[K0]] || {}, ck = N.chuyenKy(K0), QD = V.quaDuoi || {}, T3 = [q.thuan], N3 = [q.nghich], cuoiO = ck.o[ck.o.length - 1];
    var lapLai = ck.o.length > 1 && ck.o.indexOf(cuoiO) < ck.o.length - 1;
    if (ck.kyXuat) { var x1 = QD.tuHoaKy || {}; T3.push(ggThay_(x1.thuan, { B: lv(cuoiO) })); N3.push(ggThay_(x1.nghich, { B: lv(cuoiO) })); }
    else if (lapLai) { var x2 = QD.lap || {}, oL = { A: lv(K0), B: lv(ck.o[1]) }; T3.push(ggThay_(x2.thuan, oL)); N3.push(ggThay_(x2.nghich, oL)); }
    else if (ck.o.length > 1) { var x3 = QD.het || {}, oH = { A: lv(K0), B: lv(cuoiO) }; T3.push(ggThay_(x3.thuan, oH)); N3.push(ggThay_(x3.nghich, oH)); }
    G.qua = ggMuc_('nguyen_cuc', T3, N3, q.goiY, ['Hóa Kỵ năm sinh (' + N.sn[3].sao + ') nhập ' + ten[K0] + ', xung ' + ten[ptD_(K0)] + '. Kỵ là chỗ chấp giữ, phải bỏ công – không đồng nghĩa với xấu.',
      'Chuỗi Kỵ chuyển Kỵ: ' + ck.o.map(function (x) { return ten[x]; }).join(' → ') + (ck.kyXuat ? ' (dừng ở tự hóa Kỵ – Kỵ xuất)' : lapLai ? ' (lặp lại, dừng)' : '') + '.'],
      { cung: ten[K0], o: K0, chuoi: ck.o.map(function (x) { return ten[x]; }), kyXuat: ck.kyXuat });
  }
  // 5. Người trong đời – bảng 6 người
  var NG = V.nguoi || {}, NC = V.nguoiChung || {};
  var demKL = 0, demKK = 0;
  G.nguoi = ptLucThanNhanQua_(N).map(function (r) {
    var v = NG[r.cung] || {}, oa = { ai: v.ai || ggLv_(r.cung) }, T4 = [], N4 = [], cc = [];
    if (r.locGoc || r.locDi.length) T4.push(v.locDi);
    if (r.locDen.length) T4.push(v.locDen);
    if (r.tuanHoan.length) N4.push(ggThay_(NC.tuanHoan, oa));               // mẫu đặc biệt đứng trước, rồi Kỵ đi / Kỵ đến
    else if (r.thiPhiTaCho.length) N4.push(ggThay_(NC.thiPhiTaCho, oa));
    else if (r.thiPhiNguoiCho.length) N4.push(ggThay_(NC.thiPhiNguoiCho, oa));
    if (r.kyGoc || r.kyDi.length) N4.push(v.kyDi);
    if (r.kyDen.length) N4.push(v.kyDen);
    var coLoc = T4.length > 0, coKy = N4.length > 0;
    if (!coLoc) T4.push(ggThay_(ggChon_(NC.khongLoc, demKL++), oa));
    if (!coKy) N4.push(ggThay_(ggChon_(NC.khongKy, demKK++), oa));
    N4 = N4.slice(0, 2);                                                     // tối đa hai ý mỗi bên để hai mặt cân nhau
    ggCan_(T4, N4, v.nenT, v.nenN);
    if (r.locGoc) cc.push('Hóa Lộc năm sinh nhập ' + r.cung + '.');
    if (r.kyGoc) cc.push('Hóa Kỵ năm sinh nhập ' + r.cung + '.');
    if (r.locDi.length) cc.push('Lộc đi (ta → người): ' + r.locDi.join(', ') + ' phi Lộc nhập ' + r.cung + '.');
    if (r.locDen.length) cc.push('Lộc đến (người → ta): ' + r.cung + ' phi Lộc nhập ' + r.locDen.join(', ') + '.');
    if (r.kyDi.length) cc.push('Kỵ đi (ta → người): ' + r.kyDi.join(', ') + ' phi Kỵ nhập ' + r.cung + '.');
    if (r.kyDen.length) cc.push('Kỵ đến (người → ta): ' + r.cung + ' phi Kỵ nhập ' + r.kyDen.join(', ') + '.');
    if (r.tuanHoan.length) cc.push('Tuần hoàn Kỵ: ' + r.cung + ' và ' + r.tuanHoan.join(', ') + ' phi Kỵ cho nhau.');
    if (r.thiPhiTaCho.length) cc.push('Thị phi Kỵ: ' + r.thiPhiTaCho.join(', ') + ' phi Lộc nhập ' + r.cung + ', ' + r.cung + ' phi Kỵ trả lại.');
    if (r.thiPhiNguoiCho.length) cc.push('Thị phi Kỵ: ' + r.cung + ' phi Lộc nhập ' + r.thiPhiNguoiCho.join(', ') + ', bên ấy phi Kỵ trả lại ' + r.cung + '.');
    if (!cc.length) cc.push('Không có dòng Lộc, Kỵ nào nối ' + r.cung + ' với Mệnh và các ngã cung.');
    cc.push('Cách đọc ngã – tha cung theo S18–S20 (độ tin trung bình); không đọc thành chuyện ai mắc nợ ai.');
    r.ai = oa.ai;
    return ggMuc_('nguyen_cuc', T4, N4, coKy ? v.goiY : '', cc, { cung: r.cung, ai: oa.ai, coLoc: coLoc, coKy: coKy, du: r });
  });
  // 6. Chỗ nên buông – tự hóa
  var BU = V.buong || {};
  var UU = function (t) { return (t.loai === 'lyTam' ? 0 : 4) + [1, 2, 3, 0][t.h]; };      // Kỵ, Lộc trước; ly tâm trước hướng tâm
  // Cùng kiểu tự hóa (cùng loại, cùng Hóa) gộp làm một mục để khỏi lặp một khuôn câu nhiều lần
  var nhom = [], theoKhoa = {};
  N.tuHoa.slice().sort(function (a, b) { return UU(a) - UU(b); }).forEach(function (t) {
    var kh = t.loai + '|' + t.h;
    if (!theoKhoa[kh]) { theoKhoa[kh] = []; nhom.push(theoKhoa[kh]); }
    theoKhoa[kh].push(t);
  });
  G.buong = nhom.map(function (ds) {
    var t = ds[0], v = ((BU[t.loai] || {})[PT_H[t.h]]) || {};
    var lvDs = ds.map(function (x) { return ggLn_(ten[x.o]); }), doiDs = ds.map(function (x) { return ggLn_(ten[ptD_(x.o)]); });
    var o = { lv: ggDs_(lvDs, ', ở '), doi: ds.length < 2 ? doiDs[0] : doiDs.slice().sort().join() === lvDs.slice().sort().join() ? 'nhau' : 'phía đối diện của từng chỗ (lần lượt là ' + ggDs_(doiDs) + ')' };
    var cc = ds.map(function (x) { return ten[x.o] + ' tự hóa ' + PT_H[x.h] + (x.loai === 'lyTam' ? ' ly tâm' : ' hướng tâm (hóa vào cung đối ' + ten[ptD_(x.o)] + ')') + ' (' + x.sao + ').'; });
    cc.push('Tự hóa đọc theo khung buông – giữ: thứ đến rồi đi, khó giữ (S6, S7; lời "buông" độ tin trung bình).');
    return ggMuc_('nguyen_cuc', [ggThay_(v.thuan, o)], [ggThay_(v.nghich, o)], v.goiY, cc,
      { cung: ten[t.o], dsCung: ds.map(function (x) { return ten[x.o]; }), tieuDe: ggDs_(lvDs), h: PT_H[t.h], loai: t.loai });
  });
  // 7. 12 đại vận
  var DV = V.dv || {};
  var soBaiCu = 0, nhip = {};
  G.daiVan = ptNhanDv_(N).map(function (d) {
    var nh = (DV.nhan || {})[d.nhan] || {}, T5 = [nh.thuanMo + ((DV.loc || {})[d.loc ? d.loc.cung : ''] || '')], N5 = [nh.nghichMo + ((DV.ky || {})[d.ky ? d.ky.cung : ''] || '')];
    var khoaNhip = (d.loc ? d.loc.o : '-') + '|' + (d.ky ? d.ky.o : '-'), cu = nhip[khoaNhip], goiYDv = nh.goiY;
    if (cu && DV.lapNhip) { T5.unshift(ggThay_(DV.lapNhip.thuan, cu)); N5.unshift(DV.lapNhip.nghich); }   // cùng can với một chặng trước: nói rõ là lặp nhịp
    else nhip[khoaNhip] = { a: d.tuoi, b: d.den };
    if (d.baiCu) {
      var bc = soBaiCu++ && DV.baiCuLai ? DV.baiCuLai : (DV.baiCu || {});          // lần đầu không nhắc "lần trước"
      T5.push(bc.thuan); N5.push(bc.nghich);
      if (soBaiCu > 1 && nh.goiYLai) goiYDv = nh.goiYLai;
    }
    var cc = ['Đại vận ' + d.tuoi + '–' + d.den + ' tuổi, cung vận ' + d.cung + ' (' + d.can + ' ' + d.chi + '): Lộc vận (' + (d.loc ? d.loc.sao : '–') + ') nhập ' + (d.loc ? d.loc.cung : '–') + ', Kỵ vận (' + (d.ky ? d.ky.sao : '–') + ') nhập ' + (d.ky ? d.ky.cung : '–') + '.'];
    d.ly.gat.concat(d.ly.boCong, d.ly.baiCu).forEach(function (x) { cc.push(x + '.'); });
    cc.push('Nhãn "' + (nh.ten || d.nhan) + '" là suy luận theo kỹ thuật đại vận Phi Tinh (độ tin thấp cho nhãn).');
    return ggMuc_('dai_van', T5, N5, goiYDv, cc, { cung: d.cung, o: d.o, tuoi: d.tuoi, den: d.den, nay: d.nay, nhan: d.nhan, tenNhan: nh.ten || d.nhan, loc: d.loc ? d.loc.cung : null, ky: d.ky ? d.ky.cung : null });
  });
  G.canCu = ['Khung "Lộc là nhân tốt, Kỵ chuyển tới là quả" của Phi Tinh hiện đại (Lương Nhược Du; Khâm Thiên môn, Đài Loan): độ tin trung bình cho câu chữ, cao cho kỹ thuật Lộc chuyển Kỵ.',
    'Sách cổ (Toàn thư, Toàn tập) không luận Tứ Hóa theo khung này; "gieo – gặt" ở đây là ẩn dụ cho dòng chảy sự việc, không bàn chuyện tâm linh.',
    'Nhãn gieo/gặt của đại vận và bảng 6 người là cách đọc của người viết dựa trên kỹ thuật Phi Tinh: độ tin thấp đến trung bình.',
    'Cung Tật Ách không đọc theo khung này (chỉ hiện như nhịp sống, sức bền khi Lộc hoặc Kỵ rơi vào đó).'];
  return G;
}

/** Khối "Gieo và gặt" → một phần của bài luận (cùng khuôn mục {t, chu, muc, de, cc} mà tab ✶ Phi Tinh đang hiển thị).
 *  G có thể đã cắt theo quyền (ptGgCat_): phần nào trống thì bỏ. khoa = { nguyen_cuc, dai_van } (true = đang khóa), gia = { gg_nguyen, gg_dai_van }. */
function ptGgPhan_(G, khoa, gia) {
  function muc(m, t, chu, mucDo) {
    var de = ['Thuận: ' + m.thuan, 'Nghịch: ' + m.nghich]; if (m.goiY) de.push('Gợi ý: ' + m.goiY);
    return { t: t || m.canCu[0] || '', chu: chu || '', muc: mucDo || 'trung', de: de, cc: m.canCu.slice(t ? 0 : 1), tang: m.tang };
  }
  var phan = [{ ten: 'Lời mở', muc: [{ t: 'Gieo và gặt – đọc Phi Tinh theo khung Lộc là nhân, Kỵ là quả', chu: '', muc: 'trung', de: [G.mo.text], cc: G.canCu.slice(), tang: 'goc' }] }];
  if (G.goc) phan.push({ ten: '1. Gốc – nơi đời bạn khởi động', muc: [muc(G.goc, '', ggLv_(G.goc.cung), 'cat')] });
  if (G.goc && G.goc.hatGiong) phan[phan.length - 1].muc[0].de.push(G.goc.hatGiong);
  if (G.hatGiong) phan.push({ ten: '2. Hạt giống – chỗ bạn sẵn có duyên', muc: [muc(G.hatGiong, '', ggLv_(G.hatGiong.cung), 'cat')] });
  if ((G.dongChay || []).length) phan.push({ ten: '3. Dòng chảy – gieo ở đâu, gặt ở đâu', muc: G.dongChay.map(function (m) { return muc(m, '', m.den ? ggLv_(m.tu) + ' → ' + ggLv_(m.den) : ggLv_(m.tu), 'trung'); }) });
  if (G.qua) phan.push({ ten: '4. Chỗ cần bỏ công', muc: [muc(G.qua, '', ggLv_(G.qua.cung), 'hung')] });
  if ((G.nguoi || []).length) phan.push({ ten: '5. Người trong đời', muc: G.nguoi.map(function (m) { return muc(m, '', m.ai, m.coLoc && !m.coKy ? 'cat' : m.coKy && !m.coLoc ? 'hung' : 'trung'); }) });
  if ((G.buong || []).length) phan.push({ ten: '6. Chỗ nên buông', muc: G.buong.map(function (m) { return muc(m, '', m.tieuDe || ggLv_(m.cung), m.h === 'Kỵ' ? 'hung' : 'trung'); }) });
  var MD = { gat: 'cat', bo_cong: 'hung', bai_cu: 'hung', vua_gat_vua_gieo: 'binh', can_bang: 'trung' };
  if ((G.daiVan || []).length) phan.push({ ten: '7. Các chặng mười năm (tới khoảng ' + PT_GG_TUOI_TOI_DA + ' tuổi)', muc: G.daiVan.map(function (m) { return muc(m, '', m.tuoi + '–' + m.den + ' tuổi · ' + m.tenNhan + (m.nay ? ' · đang đi' : ''), MD[m.nhan]); }) });
  var r = { id: 'gg', ten: '🌱 Gieo và gặt', phu: 'thử nội bộ', chu: '', phan: phan, tang: 'goc' };
  if (khoa) { r.khoa = khoa; r.gia = gia || {}; }
  return r;
}

/* ---------- Bán theo tầng (đợt 2, 5/12): goc miễn phí · nguyen_cuc = gg_nguyen (9 xu) · dai_van = gg_dai_van (19 xu), theo lá số ---------- */
/** Cắt khối G theo tầng được xem. mo = { nguyen_cuc: bool, dai_van: bool } (goc luôn mở). Trả bản sao nông, không sửa G. */
function ptGgCat_(G, mo) {
  function duoc(t) { return t === 'goc' || !!mo[t]; }
  var C = {};
  Object.keys(G).forEach(function (k) {
    var v = G[k];
    if (Array.isArray(v)) C[k] = v.filter(function (m) { return !m || typeof m !== 'object' || !m.tang || duoc(m.tang); });
    else if (v && typeof v === 'object' && v.tang) C[k] = duoc(v.tang) ? v : null;
    else C[k] = v;
  });
  if (!mo.nguyen_cuc) C.chuoiLoc = null;                                            // chuỗi ô của dòng chảy thuộc bản đồ nguyên cục
  return C;
}
/** Quyền xem từng tầng của khối Gieo và gặt từ bảng quyền q (ttQuyen_): { nguyen_cuc, dai_van } (true = được xem) */
function ptGgMo_(q) {
  q = q || {};
  return { nguyen_cuc: !!(q.toanQuyen || q[PT_GG_PHAN.nguyen_cuc]), dai_van: !!(q.toanQuyen || q[PT_GG_PHAN.dai_van]) };
}
/** Cắt khối Gieo và gặt của bài theo quyền q; thay mục 'gg' trong bai.phan.
 *  Thêm bai.ggKhoa = { nguyen_cuc, dai_van } (true = đang khóa, giao diện vẽ nút mua) và bai.ggGia = { gg_nguyen, gg_dai_van } (xu). */
function ptGgTheoQuyen_(bai, q, bg) {
  var G = bai && bai.gieoGat;
  if (!G) return bai;
  bg = bg || ttBangGia_();
  var mo = ptGgMo_(q);
  var khoa = { nguyen_cuc: !mo.nguyen_cuc, dai_van: !mo.dai_van };
  var gia = { gg_nguyen: bg.phan[PT_GG_PHAN.nguyen_cuc].xu, gg_dai_van: bg.phan[PT_GG_PHAN.dai_van].xu };
  var C = ptGgCat_(G, mo), p = ptGgPhan_(C, khoa, gia);
  bai.phan = bai.phan.map(function (x) { return x && x.id === 'gg' ? p : x; });
  bai.gieoGat = C; bai.ggKhoa = khoa; bai.ggGia = gia;
  return bai;
}

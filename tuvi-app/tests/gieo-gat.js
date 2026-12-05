/**
 * Kiểm thử khối "🌱 Gieo và gặt" trong tab ✶ Phi Tinh (TuViPhiTinh.gs, sinh từ nghien-cuu/phi-tinh/gen/gieo-gat.js + gieo-gat.json).
 * - Lá số giả định mục 4.2–4.3 của nghien-cuu/tu-vi-nhan-qua/00-nghien-cuu.md (tính tay): chuỗi Lộc chuyển Kỵ, Kỵ chuyển Kỵ,
 *   bảng 6 người, tự hóa, nhãn đại vận.
 * - 250 lá số thật: điều kiện dừng đúng, mỗi bước hợp lệ, không chữ cấm, phần dễ hiểu không tên sao / thuật ngữ, Thuận – Nghịch
 *   đều có và không lệch quá 2 lần, không có mục Tật Ách "thân nghiệp", đánh dấu tầng bán đúng.
 * Chạy: node tests/gieo-gat.js
 */
const path = require('path');
const { ctx } = require(path.join(__dirname, '..', 'tools', 'gia-lap.js'));
let ok = 0, sai = 0;
function kt(dk, msg) { if (dk) ok++; else { sai++; if (sai < 40) console.log('✗', msg); } }
const PT12 = ctx.PT_CUNG, T = ctx.PT_TU_HOA;

/* ---------- 1. Lá số giả định (mục 4.2): năm Giáp, Mệnh ở Ngọ ---------- */
function laSoGia(pos, menh, yCan, tuoi) {
  const canDan = ((yCan % 5) * 2 + 2) % 10;
  const palaces = Array.from({ length: 12 }, (_, i) => ({ cung: PT12[((menh - i) % 12 + 12) % 12], can: (canDan + (i - 2 + 12) % 12) % 10, daiHan: ((i - menh + 12) % 12) * 10 + 3, chinh: [] }));
  return { palaces, info: { yCan, tuoi: tuoi || 30 }, pos };
}
const POS = { 'Liêm Trinh': 8, 'Vũ Khúc': 0, 'Thái Dương': 4, 'Thiên Cơ': 10, 'Văn Xương': 7, 'Tham Lang': 3, 'Phá Quân': 6,
  'Thiên Lương': 1, 'Tử Vi': 2, 'Thái Âm': 5, 'Thiên Đồng': 9, 'Cự Môn': 11, 'Hữu Bật': 5, 'Văn Khúc': 2, 'Tả Phù': 1 };
{
  const N = ctx.ptNguyenCuc_(laSoGia(POS, 6, 0)), ten = N.ten;
  kt(ten[6] === 'Mệnh' && ten[10] === 'Quan Lộc' && ten[8] === 'Phúc Đức' && ten[0] === 'Thiên Di' && ten[4] === 'Phu Thê' && ten[7] === 'Phụ Mẫu', 'mẫu: an 12 cung');
  kt(N.ln === 10, 'mẫu: Lai Nhân ở Tuất (Quan Lộc)');
  kt(N.sn[0].toi === 8 && N.sn[3].toi === 4, 'mẫu: Lộc năm sinh ở Phúc Đức, Kỵ năm sinh ở Phu Thê');
  // Dòng chảy: Phúc (Nhâm, Kỵ Vũ Khúc) → Di; truy Lộc: Tỵ (Kỷ, Lộc Vũ Khúc) cùng sao; Di (Bính, Kỵ Liêm Trinh) → Phúc: lặp, dừng
  const C = ctx.ptLocChuyenKy_(N, 8);
  kt(C.o.join() === '8,0,8', 'mẫu: chuỗi Lộc chuyển Kỵ Phúc → Di → Phúc (' + C.o.join() + ')');
  kt(C.dung === 'lap', 'mẫu: dừng vì lặp (' + C.dung + ')');
  kt(C.buoc.length === 2 && C.buoc[0].sao === 'Vũ Khúc' && C.buoc[1].sao === 'Liêm Trinh', 'mẫu: sao của hai mắt xích');
  kt(C.buoc[0].truy && C.buoc[0].truy.loai === 'truyLoc' && C.buoc[0].truy.o === 5 && C.buoc[0].truy.sao === 'Vũ Khúc', 'mẫu: truy Lộc cùng sao từ Tỵ (Huynh Đệ)');
  // Quả: Phu (Mậu, Kỵ Thiên Cơ) → Quan (Giáp, Kỵ Thái Dương) → Phu
  const ck = N.chuyenKy(4);
  kt(ck.o.join() === '4,10,4' && !ck.kyXuat, 'mẫu: Kỵ chuyển Kỵ Phu → Quan → Phu');
  const G = ctx.ptGieoGat_(N);
  kt(G.goc.cung === 'Quan Lộc' && G.hatGiong.cung === 'Phúc Đức' && G.qua.cung === 'Phu Thê', 'mẫu: gốc / hạt giống / quả');
  kt(G.qua.chuoi.join() === 'Phu Thê,Quan Lộc,Phu Thê', 'mẫu: chuỗi quả');
  kt(G.dongChay.length === 2 && G.dongChay[0].kieu === 'ngaTha' && G.dongChay[1].kieu === 'thaNga', 'mẫu: Phúc (ngã) → Di (tha) → Phúc (ngã)');
  const phu = G.nguoi.find(x => x.cung === 'Phu Thê');
  kt(phu && phu.du.kyGoc && phu.du.kyDen.indexOf('Quan Lộc') >= 0 && phu.du.tuanHoan.indexOf('Quan Lộc') >= 0, 'mẫu: Phu Thê có Kỵ gốc, Kỵ đến Quan Lộc, Tuần hoàn Kỵ với Quan Lộc');
  kt(phu.coKy && /bận lòng|tốn công/.test(phu.nghich), 'mẫu: Phu Thê phần nghịch nói thẳng');
  kt(G.buong.some(b => b.cung === 'Phụ Mẫu' && b.h === 'Kỵ' && b.loai === 'lyTam'), 'mẫu: Phụ Mẫu tự hóa Kỵ ly tâm (mục 4.3)');
  const dv = {}; G.daiVan.forEach(d => { dv[d.cung] = d; });
  kt(dv['Điền Trạch'].loc === 'Mệnh' && dv['Điền Trạch'].ky === 'Tử Tức' && dv['Điền Trạch'].nhan === 'vua_gat_vua_gieo', 'mẫu: vận Điền Trạch (Quý) – Lộc vào Mệnh, Kỵ vào Tử Tức xung cung vận: vừa gặt vừa gieo (' + dv['Điền Trạch'].nhan + ')');
  kt(dv['Quan Lộc'].nhan === 'bai_cu', 'mẫu: vận Quan Lộc (Giáp) Kỵ về ô Kỵ năm sinh: bài cũ quay lại');
  // 5/12: chặng Phu Thê (Mậu, Kỵ về ô Lai Nhân) bắt đầu ở 103 tuổi > 95 nên không còn trả về; chặng Mệnh 3–12 là chặng đầu đời
  kt(!dv['Phu Thê'] && !dv['Huynh Đệ'] && dv['Mệnh'] && dv['Mệnh'].tuoi === 3, 'mẫu: chỉ chặng bắt đầu ≤ 95 tuổi (bỏ Phu Thê 103, Huynh Đệ 113)');
  kt(G.daiVan.length === 10 && G.daiVan.every((d, i) => d.tuoi <= 95 && (i === 0 || d.tuoi > G.daiVan[i - 1].tuoi)), 'mẫu: 10 chặng theo tuổi, tới 95');
  kt(dv['Mệnh'].nhan !== 'bai_cu', 'mẫu: chặng đầu đời không gắn nhãn bài cũ');
}
/* ---------- 1b. Dừng vì tự hóa Kỵ và truy Kỵ (sửa vị trí sao) ---------- */
{
  // Văn Xương ở Di (Tý): Di can Bính – Bính hóa Kỵ Liêm Trinh; đặt Liêm Trinh ở Tý → Di tự hóa Kỵ; chuỗi từ Phúc: Phúc → Di, dừng tự hóa Kỵ
  const p2 = Object.assign({}, POS, { 'Liêm Trinh': 0 });
  const N2 = ctx.ptNguyenCuc_(laSoGia(p2, 6, 0)), C2 = ctx.ptLocChuyenKy_(N2, 8);
  kt(C2.o.join() === '8,0' && C2.dung === 'tuHoaKy', 'tự hóa Kỵ ở ô nhận: dừng (' + C2.o.join() + ' ' + C2.dung + ')');
  // Ô đầu tự hóa Kỵ: không có mắt xích, dongChay vẫn có một mục "tại chỗ"
  const p3 = Object.assign({}, POS, { 'Vũ Khúc': 8 });
  const N3 = ctx.ptNguyenCuc_(laSoGia(p3, 6, 0)), C3 = ctx.ptLocChuyenKy_(N3, 8), G3 = ctx.ptGieoGat_(N3);
  kt(C3.buoc.length === 0 && C3.dung === 'tuHoaKy' && G3.dongChay.length === 1 && G3.dongChay[0].kieu === 'tai_cho', 'ô đầu tự hóa Kỵ: dừng ngay');
  // Truy Kỵ: Vũ Khúc ở Hợi (Nô) → Phúc phi Kỵ vào Nô; không cung nào phi Lộc Vũ Khúc ngoài Tỵ – đặt Tỵ khác can không được, nên kiểm bằng điều kiện
  const p4 = Object.assign({}, POS, { 'Vũ Khúc': 11 });
  const N4 = ctx.ptNguyenCuc_(laSoGia(p4, 6, 0)), C4 = ctx.ptLocChuyenKy_(N4, 8);
  kt(C4.buoc[0].den === 11, 'truy: mắt xích đầu Phúc → Nô');
  const b0 = C4.buoc[0];
  if (b0.truy) kt(b0.truy.loai === 'truyLoc' ? N4.phi[b0.truy.o][0].sao === b0.sao : N4.phi[b0.truy.o][3].toi === 11, 'truy hợp lệ ở Nô');
}

/* ---------- 2. 250 lá số thật ---------- */
const SAO = new Set(); T.forEach(r => r.forEach(s => SAO.add(s)));
['Thiên Phủ', 'Thiên Tướng', 'Thất Sát', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'].forEach(s => SAO.add(s));
const THUAT_NGU = ['Hóa', 'Kỵ', 'Lộc', 'Quyền', 'Khoa', 'Lai Nhân', 'tự hóa', 'phi ', 'ngã cung', 'tha cung', 'đại vận', 'undefined', 'null', '{', '}'].concat(PT12);
const CAM = /(?<!đồng )nghiệp|tiền kiếp|kiếp trước|quả báo|giải nghiệp|đòi nợ|thân nghiệp|%|phần trăm/i;
// "đồng nghiệp" là từ đời thường (người cùng chỗ làm) nên được phép; mọi chữ "nghiệp" khác (sự nghiệp, nghề nghiệp, nghiệp lực…) đều cấm
const HAN = /[　-鿿豈-﫿＀-￯]/;
const dem = { lap: 0, tuHoaKy: 0, khongTruy: 0, toiDa: 0, khongSao: 0 }, nhan = {}, truy = { truyLoc: 0, truyKy: 0 };
let soMuc = 0, lechMax = 0, tongChang = 0, soBaiCu = 0;
// Toàn bộ văn nguồn: không chữ cấm, không chữ Hán
kt(!CAM.test(JSON.stringify(ctx.PT_GG)) && !HAN.test(JSON.stringify(ctx.PT_GG)), 'văn nguồn PT_GG không chữ cấm / chữ Hán');
for (let i = 0; i < 250; i++) {
  const inp = { name: 'G' + i, gender: i % 2 ? 'nu' : 'nam', calendar: 'duong', day: 1 + (i * 13) % 28, month: 1 + (i * 7) % 12, year: 1935 + (i * 11) % 85, hour: (i * 5) % 24, minute: 0, viewYear: 2026 };
  const tv = ctx.tuviLapLaSo_(inp), N = ctx.ptNguyenCuc_(tv), id = '#' + i + ' ', phi = N.phi;
  // Chuỗi Lộc chuyển Kỵ từ ô Lộc năm sinh: từng bước hợp lệ, dừng đúng điều kiện
  const C = ctx.ptLocChuyenKy_(N, N.sn[0].toi);
  dem[C.dung]++;
  kt(C.buoc.length <= 6 && C.o.length === C.buoc.length + 1, id + 'độ dài chuỗi');
  C.buoc.forEach((b, n) => {
    kt(b.tu === C.o[n] && b.den === C.o[n + 1] && phi[b.tu][3].toi === b.den && phi[b.tu][3].sao === b.sao && b.den !== b.tu, id + 'bước ' + n + ' đúng phi Kỵ');
    if (b.truy) {
      truy[b.truy.loai]++;
      kt(b.truy.o !== b.tu && b.truy.o !== b.den, id + 'truy từ cung khác');
      if (b.truy.loai === 'truyLoc') kt(phi[b.truy.o][0].toi === b.den && phi[b.truy.o][0].sao === b.sao, id + 'truy Lộc cùng sao');
      else kt(phi[b.truy.o][3].toi === b.den, id + 'truy Kỵ vào ô nhận');
    }
    if (n < C.buoc.length - 1) kt(!!b.truy, id + 'mắt xích giữa phải có truy');
  });
  const cuoi = C.o[C.o.length - 1];
  if (C.dung === 'lap') kt(C.o.indexOf(cuoi) < C.o.length - 1, id + 'dừng lặp: ô cuối đã đi qua');
  else kt(new Set(C.o).size === C.o.length, id + 'chưa lặp thì không trùng ô');
  if (C.dung === 'tuHoaKy') kt(phi[cuoi][3].toi === cuoi, id + 'dừng tự hóa Kỵ đúng');
  if (C.dung === 'khongTruy') {
    const b = C.buoc[C.buoc.length - 1], B = b.den;
    kt(phi[B][3].toi !== B && !phi.some((f, c) => c !== b.tu && c !== B && ((f[0].toi === B && f[0].sao === b.sao) || f[3].toi === B)), id + 'dừng không truy: thật sự không truy được');
  }
  if (C.dung === 'toiDa') kt(C.buoc.length === 6, id + 'tối đa 6 bước');
  // Khối dựng
  const G = ctx.ptGieoGat_(N);
  kt(G.mo.tang === 'goc' && G.goc && G.goc.tang === 'goc' && G.hatGiong.tang === 'nguyen_cuc' && G.qua.tang === 'nguyen_cuc', id + 'tầng gốc / nguyên cục');
  kt(G.nguoi.length === 6 && G.nguoi.map(x => x.cung).join() === 'Huynh Đệ,Phu Thê,Tử Tức,Nô Bộc,Thiên Di,Phụ Mẫu', id + 'bảng 6 người');
  const soChang = tv.palaces.filter(p => p.daiHan != null && p.daiHan <= 95).length;
  kt(G.daiVan.length === soChang && soChang >= 9 && soChang <= 10 && G.daiVan.every(d => d.tang === 'dai_van' && d.tuoi <= 95) && G.daiVan.filter(d => d.nay).length <= 1, id + 'chặng tới 95 tuổi, tầng dai_van');
  kt(G.dongChay.length >= 1 && G.dongChay.every(m => m.tang === 'nguyen_cuc') && G.buong.every(m => m.tang === 'nguyen_cuc') && G.nguoi.every(m => m.tang === 'nguyen_cuc'), id + 'tầng nguyên cục');
  kt(!G.nguoi.some(x => x.cung === 'Tật Ách'), id + 'không có người Tật Ách');
  G.daiVan.forEach(d => { nhan[d.nhan] = (nhan[d.nhan] || 0) + 1; });
  tongChang += G.daiVan.length; soBaiCu += G.daiVan.filter(d => d.nhan === 'bai_cu').length;
  // Nhãn đại vận khớp quy tắc
  const NV = ctx.ptNhanDv_(N), dau = Math.min(...tv.palaces.filter(p => p.daiHan != null).map(p => p.daiHan));
  NV.forEach(d => {
    const L = d.loc && d.loc.o, K = d.ky && d.ky.o;
    kt(d.baiCu === (d.tuoi !== dau && K != null && (K === N.sn[3].toi || K === N.ln)), id + 'nhãn bài cũ: chỉ Kỵ gốc / Lai Nhân, không ở chặng đầu');
    kt(!d.ly.baiCu.some(x => /cuối chuỗi/.test(x)), id + 'bỏ điều kiện cuối chuỗi');
    kt(d.gat === (L != null && (!!ctx.PT_NGA[N.ten[L]] || L === N.sn[0].toi)), id + 'nhãn gặt');
    kt(d.boCong === (K != null && (N.tamHop.indexOf(K) >= 0 || N.tamHop.indexOf(ctx.ptD_(K)) >= 0 || ctx.ptD_(K) === d.o)), id + 'nhãn bỏ công');
    kt(d.nhan === (d.baiCu ? 'bai_cu' : d.gat && d.boCong ? 'vua_gat_vua_gieo' : d.gat ? 'gat' : d.boCong ? 'bo_cong' : 'can_bang'), id + 'thứ bậc nhãn');
  });
  // Văn: mọi mục đủ Thuận / Nghịch, cân nhau, không tên sao, không thuật ngữ, không chữ cấm
  const mucs = [G.goc, G.hatGiong, G.qua].concat(G.dongChay, G.nguoi, G.buong, G.daiVan).filter(Boolean);
  soMuc += mucs.length;
  mucs.forEach(m => {
    kt(typeof m.thuan === 'string' && m.thuan.length > 20 && typeof m.nghich === 'string' && m.nghich.length > 20, id + 'mục thiếu thuận/nghịch');
    const lech = Math.max(m.thuan.length, m.nghich.length) / Math.max(1, Math.min(m.thuan.length, m.nghich.length));
    lechMax = Math.max(lechMax, lech);
    kt(lech <= 2, id + 'thuận/nghịch lệch ' + lech.toFixed(2) + ': ' + m.thuan.slice(0, 40) + ' | ' + m.nghich.slice(0, 40));
    kt(Array.isArray(m.canCu) && m.canCu.length > 0 && ['goc', 'nguyen_cuc', 'dai_van'].indexOf(m.tang) >= 0, id + 'mục đủ căn cứ và tầng');
    [m.thuan, m.nghich, m.goiY].forEach(x => {
      SAO.forEach(s => kt(x.indexOf(s) < 0, id + 'dễ hiểu nêu tên sao ' + s + ': ' + x.slice(0, 60)));
      THUAT_NGU.forEach(w => kt(x.indexOf(w) < 0, id + 'dễ hiểu có "' + w + '": ' + x.slice(0, 70)));
      kt(!/bệnh/.test(x), id + 'dễ hiểu nhắc bệnh trong khung gieo – gặt: ' + x.slice(0, 60));
    });
    kt(!m.goiY || m.goiY.split(/[.!?](\s|$)/).filter(s => s && s.trim()).length === 1, id + 'gợi ý một câu: ' + m.goiY);
  });
  [G.mo.text, G.goc.hatGiong].forEach(x => { SAO.forEach(s => kt(x.indexOf(s) < 0, id + 'lời mở nêu tên sao')); THUAT_NGU.forEach(w => kt(x.indexOf(w) < 0, id + 'lời mở có "' + w + '"')); });
  const J = JSON.stringify(G);
  kt(!CAM.test(J), id + 'chữ cấm: ' + (J.match(CAM) || [''])[0]);
  kt(!HAN.test(J), id + 'chữ Hán trong khối');
  kt(!/undefined|\{\w+\}/.test(J), id + 'còn chỗ trống');
  kt(!/Tật Ách[^"]{0,20}thân/.test(J), id + 'không có trục Tật Ách "thân nghiệp"');
  // Nối vào bài luận: mục 'gg' ngay sau Tổng quan
  const BA = ctx.ptLap_(tv, 2026, 1).bai;
  kt(BA.phan[1] && BA.phan[1].id === 'gg' && BA.phan[1].ten === '🌱 Gieo và gặt' && BA.gieoGat, id + 'mục Gieo và gặt sau Tổng quan');
  kt(BA.phan[1].phan.every(g => g.muc.every(m => typeof m.t === 'string' && m.t && Array.isArray(m.de) && m.de.length && Array.isArray(m.cc))), id + 'khuôn mục hiển thị');
  kt(BA.phan[1].phan.filter(g => /Các chặng mười năm/.test(g.ten)).every(g => g.muc.length === soChang), id + 'phần các chặng đủ mục');
  kt(!/Tầng bán \(dự kiến/.test(JSON.stringify(BA.phan[1])), id + 'bỏ dòng "Tầng bán (dự kiến, chưa bán)"');
}
/* ---------- 3. Bán theo tầng (5/12): gg_nguyen 9 xu, gg_dai_van 19 xu, theo lá số; cắt khối khi chưa mua ---------- */
{
  const L1 = { name: 'Khách GG', gender: 'nam', calendar: 'duong', day: 12, month: 5, year: 1990, hour: 9, minute: 0, viewYear: 2026 };
  const L2 = Object.assign({}, L1, { day: 13 });
  const bai = (inp, u) => ctx.ptGgTheoQuyen_(ctx.ptLap_(ctx.tuviLapLaSo_(inp), 2026, 1).bai, ctx.ttQuyen_(u, ctx.ttKhoaLaSo_(inp)));
  const muc = b => (b.phan.find(x => x.id === 'gg') || {}).phan || [];
  const tangCo = b => new Set([].concat(...muc(b).map(g => g.muc.map(m => m.tang))));
  const G0 = ctx.ptGieoGat_(ctx.ptNguyenCuc_(ctx.tuviLapLaSo_(L1)));
  const mat = [G0.qua.thuan, G0.hatGiong.thuan, G0.nguoi[0].thuan, G0.daiVan[0].thuan, G0.daiVan[0].nghich];   // câu chỉ có ở tầng trả phí
  const lo = (b, xs) => { const J = JSON.stringify(b); return xs.filter(x => J.indexOf(x) >= 0).length; };
  // Giá trong bảng giá, thuộc Trọn đời
  const bg = ctx.ttBangGia_();
  kt(bg.phan.gg_nguyen && bg.phan.gg_nguyen.xu === 9 && bg.phan.gg_dai_van && bg.phan.gg_dai_van.xu === 19 && !bg.phan.gg_nguyen.theo && !bg.phan.gg_dai_van.theo, 'bảng giá: gg_nguyen 9, gg_dai_van 19, theo lá số');
  kt(bg.phan.gg_nguyen.ten === 'Gieo và gặt – bản đồ nguyên cục' && bg.phan.gg_dai_van.ten === 'Gieo và gặt – các chặng mười năm', 'tên hai phần');
  kt(ctx.TT_TRON_GOI.indexOf('gg_nguyen') < 0 && ctx.TT_TRON_GOI.indexOf('gg_dai_van') < 0 && ctx.TT_TRON_GOI_TRU.indexOf('gg_nguyen') < 0 && ctx.TT_TRON_GOI_TRU.indexOf('gg_dai_van') < 0, 'Trọn đời KHÔNG gồm Gieo và gặt');
  // Khách chưa mua
  const dk = ctx.dangKy('khachgg', 'matkhau123', 'Khách GG', 'khachgg@vidu.vn', ''), tok = dk.token, u = ctx.tkCan_(tok);
  ctx.ttKhoa_(() => ctx.ttCong_('khachgg', 100, 'test', ''));
  const du0 = ctx.ttSoDu_('khachgg');
  let B = bai(L1, u), C = B.gieoGat;
  kt(B.ggKhoa && B.ggKhoa.nguyen_cuc === true && B.ggKhoa.dai_van === true, 'chưa mua: khóa cả hai tầng');
  kt(B.ggGia && B.ggGia.gg_nguyen === 9 && B.ggGia.gg_dai_van === 19, 'trả kèm giá');
  kt(C.goc && C.goc.tang === 'goc' && C.goc.hatGiong && C.mo && !C.hatGiong && !C.qua && !C.chuoiLoc && !C.nguoi.length && !C.dongChay.length && !C.buong.length && !C.daiVan.length && !('haiHe' in C), 'chưa mua: chỉ giữ Gốc + câu hạt giống miễn phí');
  kt([...tangCo(B)].every(t => t === 'goc'), 'chưa mua: phần hiển thị chỉ tầng goc');
  kt(lo(B, mat) === 0, 'chưa mua: không lộ câu tầng nguyen_cuc / dai_van ở bất cứ đâu');
  const gg = B.phan.find(x => x.id === 'gg');
  kt(gg.khoa && gg.khoa.nguyen_cuc && gg.khoa.dai_van && gg.gia.gg_nguyen === 9, 'mục gg kèm khóa + giá');
  kt(!/Hai hệ/.test(JSON.stringify(B)), 'đã bỏ Hai hệ cùng nói');
  // Mua bản nguyên cục: đúng giá, ghi sự kiện mua, không trừ hai lần
  const daGhi = []; const skCu = ctx.skMua_; ctx.skMua_ = (t, g, m) => { daGhi.push([t, g, m]); return skCu(t, g, m); };
  const r1 = ctx.muaPhan(tok, L1, 'gg_nguyen');
  kt(r1.ok && r1.gia === 9 && ctx.ttSoDu_('khachgg') === du0 - 9, 'mua gg_nguyen trừ đúng 9 xu');
  kt(daGhi.length === 1 && daGhi[0][1] === 9 && daGhi[0][2] === 'gg_nguyen', 'mua ghi skMua_');
  const r1b = ctx.muaPhan(tok, L1, 'gg_nguyen');
  kt(r1b.ok && r1b.daCo && ctx.ttSoDu_('khachgg') === du0 - 9 && daGhi.length === 1, 'mua lại không trừ hai lần');
  B = bai(L1, u); C = B.gieoGat;
  kt(B.ggKhoa.nguyen_cuc === false && B.ggKhoa.dai_van === true, 'có gg_nguyen: mở nguyên cục, khóa đại vận');
  kt(C.qua && C.hatGiong && C.nguoi.length === 6 && C.dongChay.length && !C.daiVan.length, 'có gg_nguyen: đủ mục nguyên cục, chưa có chặng');
  kt([...tangCo(B)].every(t => t !== 'dai_van') && lo(B, [G0.daiVan[0].thuan, G0.daiVan[0].nghich]) === 0, 'có gg_nguyen: không lộ chặng');
  // Lá số khác không mở
  const B2 = bai(L2, u);
  kt(B2.ggKhoa.nguyen_cuc && B2.ggKhoa.dai_van && !B2.gieoGat.qua, 'lá số khác vẫn khóa');
  // Mua 12 chặng
  const r2 = ctx.muaPhan(tok, L1, 'gg_dai_van');
  kt(r2.ok && r2.gia === 19 && ctx.ttSoDu_('khachgg') === du0 - 28, 'mua gg_dai_van trừ đúng 19 xu');
  kt(ctx.muaPhan(tok, L1, 'gg_dai_van').daCo && ctx.ttSoDu_('khachgg') === du0 - 28, 'mua lại 12 chặng không trừ');
  B = bai(L1, u); C = B.gieoGat;
  kt(!B.ggKhoa.nguyen_cuc && !B.ggKhoa.dai_van && C.daiVan.length === G0.daiVan.length && lo(B, mat) === mat.length, 'mua đủ: xem hết');
  ctx.skMua_ = skCu;
  // Trọn đời KHÔNG mở Gieo và gặt, giá Trọn đời không trừ phần Gieo và gặt đã mua
  const dk3 = ctx.dangKy('khachgg3', 'matkhau123', 'Khách GG3', 'khachgg3@vidu.vn', ''), u3 = ctx.tkCan_(dk3.token);
  ctx.ttKhoa_(() => ctx.ttCong_('khachgg3', 200, 'test', ''));
  ctx.muaPhan(dk3.token, L2, 'gg_nguyen');
  const r3 = ctx.muaPhan(dk3.token, L2, 'tron_goi');
  kt(r3.ok && r3.gia === ctx.ttBangGia_().phan.tron_goi.xu, 'Trọn đời giữ nguyên giá, không trừ Gieo và gặt (' + r3.gia + ')');
  const B3 = bai(L2, u3);
  kt(!B3.ggKhoa.nguyen_cuc && B3.ggKhoa.dai_van && !B3.gieoGat.daiVan.length, 'Trọn đời không mở tầng các chặng');
  const r3b = ctx.muaPhan(dk3.token, L2, 'gg_dai_van');
  kt(r3b.ok && r3b.gia === 19 && !r3b.daCo, 'có Trọn đời vẫn phải mua gg_dai_van riêng');
  // Toàn quyền (chủ / VIP) xem hết, không cần mua
  const BV = bai(L2, { ten: 'vipgg', vaiTro: 'vip' });
  kt(!BV.ggKhoa.nguyen_cuc && !BV.ggKhoa.dai_van && BV.gieoGat.qua && BV.gieoGat.daiVan.length, 'toàn quyền xem hết');
}

kt(Object.values(dem).filter(Boolean).length >= 3, 'chuỗi có nhiều kiểu dừng: ' + JSON.stringify(dem));
kt(truy.truyLoc > 0 && truy.truyKy > 0, 'có cả truy Lộc và truy Kỵ: ' + JSON.stringify(truy));
kt(Object.keys(nhan).length === 5, 'đủ 5 nhãn đại vận: ' + JSON.stringify(nhan));
console.log('Nhãn "Bài cũ quay lại": ' + soBaiCu + '/' + tongChang + ' chặng (' + (soBaiCu / tongChang * 100).toFixed(1) + '%)');
console.log('Kiểu dừng:', JSON.stringify(dem), '· truy:', JSON.stringify(truy), '· nhãn:', JSON.stringify(nhan), '· mục:', soMuc, '· lệch tối đa:', lechMax.toFixed(2));
console.log('Gieo và gặt: đạt ' + ok + '/' + (ok + sai));
process.exit(sai ? 1 : 0);

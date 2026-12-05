/**
 * Kiểm thử tab Tứ Hóa Phi Tinh (TuViPhiTinh.gs): bảng Tứ Hóa trường Phi Tinh, can cung Ngũ Hổ Độn, Lai Nhân cung,
 * phi hóa 12 cung, đại vận/lưu niên, văn dễ hiểu không tên sao, chỉ chủ sở hữu gọi được API.
 * Chạy: node tests/phi-tinh.js
 */
const path = require('path');
const { ctx } = require(path.join(__dirname, '..', 'tools', 'gia-lap.js'));
let ok = 0, sai = 0;
function kt(dk, msg) { if (dk) ok++; else { sai++; if (sai < 30) console.log('✗', msg); } }
const T = ctx.PT_TU_HOA, CHI = ctx.CHI;
kt(T.length === 10 && T.every(r => r.length === 4), 'bảng Tứ Hóa 10 can × 4');
kt(T[8][2] === 'Tả Phù' && T[4][2] === 'Hữu Bật' && T[6].join() === 'Thái Dương,Vũ Khúc,Thái Âm,Thiên Đồng', 'Nhâm Khoa Tả Phù, Mậu Khoa Hữu Bật, Canh Nhật Vũ Âm Đồng');
const LAI = [10, 9, 8, 7, 6, 5, 4, 3, 2, 11];   // Giáp→Tuất … Nhâm→Dần, Quý→Hợi
const SAO = new Set(); T.forEach(r => r.forEach(s => SAO.add(s)));
['Thiên Phủ', 'Thiên Tướng', 'Thất Sát', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'].forEach(s => SAO.add(s));
const TU_CAM = ['Hóa ', 'Kỵ', 'Lai Nhân', 'tự hóa', 'Tứ Hóa', ' phi ', 'Tuyệt mệnh', '{', 'undefined', 'null'];
let soMau = 0, soMuc = 0, soThang = 0;
const PT12 = ['Mệnh', 'Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Tài Bạch', 'Tật Ách', 'Thiên Di', 'Nô Bộc', 'Quan Lộc', 'Điền Trạch', 'Phúc Đức', 'Phụ Mẫu'];
// Năm chưa vào đại vận đầu tiên: lưu niên không được có Phản cung (lỗi chuyên gia rà mã tìm ra 31/10)
{ const tv = ctx.tuviLapLaSo_({ name: 'Nho', gender: 'nam', calendar: 'duong', day: 27, month: 3, year: 2024, hour: 10, minute: 0, viewYear: 2026 }), R = ctx.ptLap_(tv, 2026, 3);
  kt(R.luuNien.every(l => !l.mau.some(m => m.k === 'phanCung')), 'trẻ chưa vào đại vận: không Phản cung ở lưu niên'); }
for (let i = 0; i < 250; i++) {
  const inp = { name: 'T' + i, gender: i % 2 ? 'nu' : 'nam', calendar: 'duong', day: 1 + (i * 11) % 28, month: 1 + (i * 5) % 12, year: 1940 + (i * 7) % 80, hour: (i * 3) % 24, minute: 0, viewYear: 2026 };
  const tv = ctx.tuviLapLaSo_(inp), N = ctx.ptNguyenCuc_(tv), id = '#' + i + ' ';
  const canDan = ((tv.info.yCan % 5) * 2 + 2) % 10;
  tv.palaces.forEach((p, k) => kt(p.can === (canDan + (k - 2 + 12) % 12) % 10, id + 'can cung Ngũ Hổ Độn ô ' + k));
  kt(N.ln === LAI[tv.info.yCan] && N.ln >= 2, id + 'Lai Nhân ' + CHI[N.ln]);
  N.phi.forEach((ds, k) => ds.forEach(f => {
    kt(f.sao === T[tv.palaces[k].can][f.h], id + 'sao hóa theo can cung');
    kt(f.toi != null && tv.pos[f.sao] === f.toi, id + f.sao + ' có vị trí');
  }));
  const R = ctx.ptLap_(tv, 2026, 5);
  kt(R.cung.length === 12 && new Set(R.cung.map(c => c.cung)).size === 12 && R.cung[0].cung === 'Mệnh', id + '12 cung, bắt đầu Mệnh');
  kt(R.daiVan.length === 12 && R.daiVan.filter(d => d.nay).length <= 1, id + '12 đại vận, tối đa 1 vận đang đi');
  kt(R.luuNien.length === 5 && R.luuNien[0].nam === 2026 && CHI.indexOf(R.luuNien[0].chi) === 6, id + 'lưu niên 2026 Mệnh năm ở Ngọ');
  kt(R.luuNien.every(l => l.can === ctx.CAN[((l.nam + 6) % 10 + 10) % 10]), id + 'can lưu niên = can năm');
  soMau += R.mau.length;
  // Văn dễ hiểu: không tên sao, không thuật ngữ Hóa…, không "Tuyệt mệnh"
  const deAll = [].concat(R.coBan.laiNhan ? [R.coBan.laiNhan.de] : [], ...R.cung.map(c => c.de), ...R.mau.map(m => m.de), ...R.daiVan.map(d => d.de.concat(d.mau.map(m => m.de))), ...R.luuNien.map(d => d.de.concat(d.mau.map(m => m.de))), R.gioiThieu.de || '');
  deAll.forEach(x => { SAO.forEach(s => kt(x.indexOf(s) < 0, id + 'câu dễ hiểu nêu tên sao ' + s + ': ' + x.slice(0, 60))); TU_CAM.forEach(w => kt(x.indexOf(w) < 0, id + 'câu dễ hiểu có "' + w + '"')); });
  kt(JSON.stringify(R).indexOf('Tuyệt mệnh') < 0, id + 'không hiển thị Tuyệt mệnh Kỵ');
  [].concat(...R.cung.map(c => c.ky), ...R.mau.map(m => m.ky), ...R.daiVan.map(d => d.ky), ...R.luuNien.map(d => d.ky)).forEach(x => kt(!/\{|undefined/.test(x), id + 'căn cứ còn chỗ trống: ' + x.slice(0, 60)));
  kt(R.luuNien.every(l => !l.mau.some(m => m.k === 'phanCung')), id + 'phản cung chỉ ở đại vận');
  kt(R.luuNien.every(l => l.ky.every(x => x.indexOf('của vận') < 0)), id + 'lưu niên ghi "của năm"');
  // Bài luận theo mục lục Bắc phái (1/11)
  const BA = R.bai, TT = ['tq', 'gg', 'c-Mệnh', 'c-Thân', 'c-Phu Thê', 'c-Tử Tức', 'c-Tài Bạch', 'c-Phúc Đức', 'c-Điền Trạch', 'c-Tật Ách', 'c-Thiên Di', 'c-Quan Lộc', 'c-Phụ Mẫu', 'c-Huynh Đệ', 'c-Nô Bộc'];
  kt(BA && BA.phan.map(p => p.id).join() === TT.join(), id + 'thứ tự mục lục: ' + (BA && BA.phan.map(p => p.id).join()));
  kt(BA.daiVan.length === 12 && BA.daiVan.filter(d => d.nay).length <= 1, id + 'bài: 12 đại vận');
  kt(BA.nam && BA.nam.nam === 2026, id + 'bài: vận năm 2026');
  kt(BA.daiVan[0].tong.length > 0, id + 'đại vận đầu (trùng Mệnh gốc) vẫn có tổng luận (M chất)');
  kt(BA.nam.phan.length && BA.nam.phan[0].muc.length === BA.nam.phan[0].muc.filter(m => m).length && BA.nam.phan[0].muc.length >= 3, id + 'vận năm hiện đủ dòng Tứ Hóa năm');
  kt(!BA.phan.some(p => p.phan.some(g => g.muc.some(m => /^Thuận thủy/.test(m.t)))), id + 'không còn Thuận thủy Kỵ');
  const mucs = [];
  BA.phan.forEach(p => p.phan.forEach(g => mucs.push(...g.muc)));
  BA.daiVan.forEach(d => { d.phan.forEach(g => mucs.push(...g.muc)); mucs.push(...d.tong); });
  BA.nam.phan.forEach(g => mucs.push(...g.muc)); mucs.push(...BA.nam.tong);
  (BA.thang || []).forEach(t => { t.phan.forEach(g => mucs.push(...g.muc)); mucs.push(...t.tong); });
  mucs.push(...BA.phuLuc);
  soMuc += mucs.length; soThang += (BA.thang || []).length;
  kt((BA.thang || []).every((t, n) => t.thang === n + 1 && t.o === (BA.thang[0].o + n) % 12), id + '12 tháng đi thuận từ Đẩu quân');
  mucs.forEach(m => {
    kt(m && typeof m.t === 'string' && m.t && Array.isArray(m.de) && Array.isArray(m.cc), id + 'mục luận đủ trường');
    kt(['cat', 'hung', 'trung', 'binh'].indexOf(m.muc) >= 0, id + 'mức ' + m.muc);
    m.de.forEach(x => { SAO.forEach(s => kt(x.indexOf(s) < 0, id + 'bài: câu dễ hiểu nêu tên sao ' + s + ': ' + x.slice(0, 60))); TU_CAM.forEach(w => kt(x.indexOf(w) < 0, id + 'bài: câu dễ hiểu có "' + w + '": ' + x.slice(0, 70))); kt(!/%|\d+ ?phần trăm/.test(x), id + 'bài: % trong dễ hiểu'); });
    m.cc.forEach(x => kt(!/%|undefined|\{/.test(x), id + 'bài: căn cứ còn %/chỗ trống: ' + x.slice(0, 70)));
    kt(!/undefined|\{/.test(m.t), id + 'bài: dòng căn cứ còn chỗ trống: ' + m.t.slice(0, 70));
  });
  BA.daiVan.concat([BA.nam], BA.thang || []).forEach(d => d.tong.forEach(t => kt(['cat', 'binh', 'hung'].indexOf(t.muc) >= 0 && PT12.indexOf(t.cung) >= 0, id + 'tổng luận chủ đề hợp lệ')));
}
// Đẩu quân: năm Hợi, tháng sinh 6, giờ Mão → tháng Giêng ở Dậu (ví dụ trong nguồn)
{ const gia = { info: { thangAn: 6, hourChi: 3 }, palaces: Array.from({ length: 12 }, (_, i) => ({ can: i % 10 })) };
  kt(ctx.ptMenhThang_(gia, 2031, 1).o === 9 && ctx.ptMenhThang_(gia, 2031, 4).o === 0, 'Đẩu quân năm Hợi, tháng 6, giờ Mão = Dậu; tháng 4 = Tý'); }
kt(soThang === 250 * 12, 'mỗi lá số đủ 12 tháng (' + soThang + ')');
kt(soMuc > 250 * 100, 'bài luận đủ dày (' + soMuc + ' mục)');
kt(soMau > 250, 'các mẫu Kỵ có tên xuất hiện (' + soMau + ')');
// Chưa đăng nhập bị chặn
let bi = false; try { ctx.phiTinhLuan({ day: 1, month: 1, year: 1990, hour: 1, calendar: 'duong', gender: 'nam' }, 'khong-co'); } catch (e) { bi = /đăng nhập/.test(e.message); }
kt(bi, 'chưa đăng nhập bị chặn');
/* ---------- 5/12: bán theo lá số – phi_tinh 19 xu (luận đầy đủ), Tổng quan + Gốc của Gieo và gặt miễn phí ---------- */
{
  const L1 = { name: 'Khách PT', gender: 'nu', calendar: 'duong', day: 8, month: 3, year: 1988, hour: 14, minute: 0, viewYear: 2026 };
  const L2 = Object.assign({}, L1, { day: 9 });
  const day = ctx.ptLap_(ctx.tuviLapLaSo_(L1), 2026, 5);                                   // bản đầy đủ để dò lộ chữ
  const cauKhoa = [];
  day.bai.phan.filter(x => x.id !== 'tq' && x.id !== 'gg').forEach(x => (x.phan || []).forEach(g => g.muc.forEach(m => (m.de || []).forEach(t => { if (t && t.length > 30) cauKhoa.push(t); }))));
  (day.bai.daiVan || []).forEach(d => JSON.stringify(d).match(/"de":\["([^"]{30,})"/) && cauKhoa.push(JSON.stringify(d).match(/"de":\["([^"]{30,})"/)[1]));
  day.cung.forEach(c => { const t = JSON.stringify(c).match(/"de":"([^"]{30,})"/); if (t) cauKhoa.push(t[1]); });
  const tqJ = JSON.stringify(day.bai.phan.find(x => x.id === 'tq'));
  const rieng = cauKhoa.filter(t => tqJ.indexOf(t) < 0);                                   // câu chỉ có ở phần khóa
  kt(rieng.length > 50, 'có đủ câu phần khóa để dò (' + rieng.length + ')');
  const lo = r => { const J = JSON.stringify(r); return rieng.filter(t => J.indexOf(t) >= 0).length; };
  const bg = ctx.ttBangGia_();
  kt(bg.phan.phi_tinh && bg.phan.phi_tinh.xu === 19 && bg.phan.phi_tinh.ten === 'Phi Tinh – luận đầy đủ' && !bg.phan.phi_tinh.theo, 'bảng giá: phi_tinh 19 xu theo lá số');
  kt(ctx.TT_TRON_GOI.indexOf('phi_tinh') < 0 && ctx.TT_TRON_GOI.indexOf('gg_nguyen') < 0 && ctx.TT_TRON_GOI.indexOf('gg_dai_van') < 0, 'Trọn đời không gồm Phi Tinh / Gieo và gặt');
  const dk = ctx.dangKy('khachpt', 'matkhau123', 'Khách PT', 'khachpt@vidu.vn', ''), tok = dk.token;
  ctx.ttKhoa_(() => ctx.ttCong_('khachpt', 100, 'test', ''));
  const du0 = ctx.ttSoDu_('khachpt');
  let R = ctx.phiTinhLuan(L1, tok);
  kt(R.khoa && R.khoa.phi_tinh === true && R.khoa.gg_nguyen === true && R.khoa.gg_dai_van === true && !R.toanQuyen, 'chưa mua: khóa phi_tinh + 2 tầng Gieo và gặt');
  kt(R.gia && R.gia.phi_tinh === 19 && R.gia.gg_nguyen === 9 && R.gia.gg_dai_van === 19, 'trả giá từng phần');
  kt(R.bai.phan[0].id === 'tq' && R.bai.phan[0].phan.length > 0 && !R.bai.phan[0].khoa, 'Tổng quan miễn phí, đủ nội dung');
  const gg = R.bai.phan.find(x => x.id === 'gg');
  kt(gg && gg.khoa && gg.khoa.nguyen_cuc && gg.phan.some(g => /Gốc/.test(g.ten)), 'Gieo và gặt: còn đoạn Gốc, khóa hai tầng');
  const khung = R.bai.phan.filter(x => x.id !== 'tq' && x.id !== 'gg');
  kt(khung.length === day.bai.phan.length - 2 && khung.every(x => x.khoa === true && x.phanMua === 'phi_tinh' && x.gia === 19 && !x.phan && Object.keys(x).sort().join() === 'gia,id,khoa,phanMua,ten'), 'mục khóa chỉ còn khung id/ten/khoa/phanMua/gia');
  kt(!R.cung.length && !R.mau.length && !R.daiVan.length && !R.luuNien.length && !R.bai.daiVan.length && R.bai.nam === null && !R.bai.thang.length && !R.bai.phuLuc.length, 'chưa mua: rỗng dữ liệu luận');
  kt(R.banDo && R.banDo.length === 12 && R.coBan, 'chưa mua: vẫn có lá số vẽ');
  kt(lo(R) === 0, 'chưa mua: không lộ câu luận khóa trong JSON');
  // Mua phi_tinh: đúng giá, không trừ hai lần, mở đủ; Gieo và gặt vẫn khóa (độc lập)
  const r1 = ctx.muaPhan(tok, L1, 'phi_tinh');
  kt(r1.ok && r1.gia === 19 && ctx.ttSoDu_('khachpt') === du0 - 19, 'mua phi_tinh trừ đúng 19 xu');
  kt(ctx.muaPhan(tok, L1, 'phi_tinh').daCo && ctx.ttSoDu_('khachpt') === du0 - 19, 'mua lại không trừ hai lần');
  R = ctx.phiTinhLuan(L1, tok);
  kt(R.khoa.phi_tinh === false && R.khoa.gg_nguyen === true && R.khoa.gg_dai_van === true, 'có phi_tinh: mở luận, Gieo và gặt vẫn khóa');
  kt(R.cung.length === 12 && R.daiVan.length && R.bai.thang.length === 12 && R.bai.phan.every(x => !x.khoa || x.id === 'gg') && lo(R) === rieng.length, 'có phi_tinh: đủ nội dung');
  kt(!R.bai.gieoGat.qua && !R.bai.gieoGat.daiVan.length, 'có phi_tinh: không mở Gieo và gặt');
  // Lá số khác vẫn khóa
  const R2 = ctx.phiTinhLuan(L2, tok);
  kt(R2.khoa.phi_tinh && !R2.cung.length, 'lá số khác vẫn khóa');
  // Mua Gieo và gặt không mở phi_tinh
  const dk2 = ctx.dangKy('khachpt2', 'matkhau123', 'Khách PT2', 'khachpt2@vidu.vn', '');
  ctx.ttKhoa_(() => ctx.ttCong_('khachpt2', 100, 'test', ''));
  ctx.muaPhan(dk2.token, L1, 'gg_nguyen'); ctx.muaPhan(dk2.token, L1, 'gg_dai_van');
  const R3 = ctx.phiTinhLuan(L1, dk2.token);
  kt(R3.khoa.phi_tinh && !R3.khoa.gg_nguyen && !R3.khoa.gg_dai_van && R3.bai.gieoGat.qua && !R3.cung.length && lo(R3) === 0, 'mua Gieo và gặt không mở phi_tinh');
  // Trọn đời không mở Phi Tinh / Gieo và gặt
  const dk4 = ctx.dangKy('khachpt4', 'matkhau123', 'Khách PT4', 'khachpt4@vidu.vn', '');
  ctx.ttKhoa_(() => ctx.ttCong_('khachpt4', 200, 'test', ''));
  ctx.muaPhan(dk4.token, L1, 'tron_goi');
  const R4 = ctx.phiTinhLuan(L1, dk4.token);
  kt(R4.khoa.phi_tinh && R4.khoa.gg_nguyen && R4.khoa.gg_dai_van, 'Trọn đời không mở Phi Tinh / Gieo và gặt');
  // Toàn quyền (VIP) xem hết, không trừ xu
  const RV = ctx.ptKhoaTheoQuyen_(ctx.ptLap_(ctx.tuviLapLaSo_(L1), 2026, 5), ctx.ttQuyen_({ ten: 'vippt', vaiTro: 'vip' }, ctx.ttKhoaLaSo_(L1)));
  kt(RV.toanQuyen && !RV.khoa.phi_tinh && !RV.khoa.gg_nguyen && !RV.khoa.gg_dai_van && lo(RV) === rieng.length && RV.bai.gieoGat.daiVan.length, 'toàn quyền xem hết');
  // Giới hạn lượt
  let gh = ''; for (let i = 0; i < 40 && !gh; i++) { try { ctx.phiTinhLuan(L2, dk4.token); } catch (e) { gh = e.message; } }
  kt(/hơi nhiều/.test(gh), 'giới hạn lượt mở cho tài khoản thường');
}
console.log('Phi Tinh: đạt ' + ok + '/' + (ok + sai));
process.exit(sai ? 1 : 0);

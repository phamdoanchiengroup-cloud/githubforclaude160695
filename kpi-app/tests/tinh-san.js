/**
 * Kiểm thử tính sẵn phân tích định mức (29/11): bản tính sẵn khớp từng dòng với cách tính cũ (chủ sở hữu + trưởng phòng),
 * lần sau lấy từ sheet ẩn, đổi định mức thì tính lại, lịch mỗi giờ chỉ chạy 7h–21h.
 *   DATA=<csdl.json> TZ=Asia/Ho_Chi_Minh node kpi-app/tests/tinh-san.js
 */
const path = require('path'), fs = require('fs'); const G = require('./gia-lap-kpi.js');
const DATA = process.env.DATA; if (!DATA) { console.log('Cần DATA='); process.exit(1); }
let dem = 0, loi = 0; const ok = (d, t, c) => { dem++; if (d) console.log('  ✓ ' + t); else { loi++; console.log('  ✗ ' + t + (c !== undefined ? '  → ' + JSON.stringify(c).slice(0, 300) : '')); } };
const du = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const c = G.tao(path.join(__dirname, '..', 'Code.gs'), du, '2026-11-29T09:00:00+07:00');
const TK = c.doc_('TaiKhoan').filter(t => t.TrangThai === 'Đang dùng');
const ow = TK.find(t => String(t.VaiTro).trim() === 'OWNER'), tps = TK.filter(t => String(t.VaiTro).trim() === 'TP'), cn = TK.find(t => String(t.VaiTro).trim() === 'CN');
const To = c.__phienDai(ow), ky = '2026-11';
const bo = r => { const x = JSON.parse(JSON.stringify(r)); delete x.__ms; delete x.tinhSan; delete x.phanDoi; if (x.doiHang) delete x.doiHang.x; return x; };
const goc = (T) => bo(c.phanTichDinhMucGoc_(T, 'thang', ky));
const r1 = c.__goi('phanTichDinhMuc', To, 'thang', ky);
ok(r1.ok && r1.tinhSan && r1.tinhSan.luc, 'chủ sở hữu: nhận bản tính sẵn kèm giờ tính', r1.tinhSan);
ok(JSON.stringify(bo(r1)) === JSON.stringify(goc(To)), 'chủ sở hữu: bản tính sẵn khớp từng dòng với cách tính cũ (' + (r1.ds || []).length + ' công đoạn)');
const sh = c.__sheets.DinhMucTinhSan;
ok(sh && sh.rows.length === 2 && sh.rows[1][0] === ky && sh.rows[1][3].length < 49000, 'lưu sheet ẩn DinhMucTinhSan (nén, vừa 1 ô)', sh && sh.rows.map(r => [r[0], String(r[3]).length]));
let t0 = Date.now(); const r2 = c.__goi('phanTichDinhMuc', To, 'thang', ky); const ms2 = Date.now() - t0;
ok(r2.ok && JSON.stringify(bo(r2)) === JSON.stringify(bo(r1)) && ms2 < 200, 'lần sau đọc bản tính sẵn (' + ms2 + ' ms)');
let dungTP = 0, sai = [];
tps.forEach(tp => { const T = c.__phienDai(tp), a = c.__goi('phanTichDinhMuc', T, 'thang', ky), b = goc(T);
  if (a.ok && JSON.stringify(bo(a)) === JSON.stringify(b)) dungTP++; else sai.push(tp.TenDangNhap); });
ok(dungTP === tps.length, 'trưởng phòng (' + tps.length + ' người): chỉ thấy xưởng mình, khớp cách tính cũ (cả số người đổi hạng)', sai);
ok(!c.__goi('phanTichDinhMuc', c.__phienDai(cn), 'thang', ky).ok, 'công nhân: vẫn bị chặn');
// đổi định mức -> dấu đổi -> tính lại
const dm = c.__sheets.DinhMuc, iDM = dm.rows[0].indexOf('DinhMucGio'), iCD = dm.rows[0].indexOf('MaCD'), cdCo = (r1.ds || []).filter(k => k.soCoData > 0).map(k => k.maCD), dong = dm.rows.find((r, i) => i && cdCo.includes(r[iCD]));
dong[iDM] = Number(dong[iDM]) * 1.5; c.xoaCache_('DinhMuc');
const r3 = c.__goi('phanTichDinhMuc', To, 'thang', ky);
ok(r3.ok && JSON.stringify(bo(r3)) === JSON.stringify(goc(To)) && JSON.stringify(bo(r3)) !== JSON.stringify(bo(r1)), 'đổi định mức: bản tính sẵn tự bỏ, tính lại theo định mức mới');
const r4 = c.__goi('phanTichDinhMuc', To, 'thang', ky, true); ok(r4.ok && r4.tinhSan, 'nút ↻ (lamMoi): tính lại ngay');
const r5 = c.__goi('phanTichDinhMuc', To, 'quy', '2026-Q4'); ok(r5.ok && !r5.tinhSan, 'xem theo quý: vẫn tính trực tiếp như cũ');
sh.rows.splice(1); c.TINH_SAN_DINH_MUC();
ok(sh.rows.length === 3 && sh.rows.map(r => r[0]).includes('2026-10'), 'lịch mỗi giờ (9h): tính sẵn tháng này + tháng trước');
// xuất số đo tốc độ ra Sheet
c.__goi('ghiTocDo', To, [{ f: 'phanTichDinhMuc', ms: 36000, sv: 35000 }, { f: 'napDuLieu', ms: 9000, sv: 7000 }, { f: 'napDuLieu', ms: 11000 }]);
ok(!c.__goi('xuatTocDoSheet', c.__phienDai(tps[0])).ok, 'xuất số đo tốc độ: trưởng phòng bị chặn');
const xr = c.__goi('xuatTocDoSheet', To), td = c.__sheets.TocDoWeb, hd = td && td.rows[0];
const dongPT = td && td.rows.find(r => r[2] === 'phanTichDinhMuc'), dongND = td && td.rows.find(r => r[1] === 'BuocDangNhap' && r[2] === 'napDuLieu');
ok(xr.ok && hd[0] === 'Ngay' && dongPT && dongPT[4] === 1 && dongPT[5] === 36000 && dongPT[7] === 35000 && dongND && dongND[4] === 2 && dongND[5] === 10000 && dongND[3] === 'OWNER', 'chủ sở hữu: xuất số đo ra sheet TocDoWeb (lượt, TB, máy chủ, theo vai trò)', td && td.rows.slice(0, 4));
console.log('\n' + (dem - loi) + '/' + dem + ' đạt' + (loi ? ' – ' + loi + ' LỖI' : ''));
process.exit(loi ? 1 : 0);

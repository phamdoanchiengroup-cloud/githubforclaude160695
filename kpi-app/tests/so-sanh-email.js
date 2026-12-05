// Kiểm thử 05/12: email 7h30 – lưu số mỗi ngày (LichSuNgay) + phần "So với hôm trước". Chạy: node tests/so-sanh-email.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
let ok = 0, hong = 0; const kt = (d, c) => { if (c) ok++; else { hong++; console.log('✗', d); } };
// bảng giả
function bangGia() { const rows = []; return { rows,
  getLastRow: () => rows.length, insertSheet: null,
  getRange: (r, c, nr, nc) => ({ setValues: v => { v.forEach((x, i) => { rows[r - 1 + i] = x.slice(); }); }, setNumberFormat() { return this; },
    getDisplayValues: () => rows.slice(r - 1, r - 1 + nr).map(x => x.slice(c - 1, c - 1 + nc).map(String)) }),
  deleteRows: (r, n) => rows.splice(r - 1, n) }; }
const sh = bangGia();
const ctx = { console, JSON, Math, Date, String, Number, Object, Array,
  Utilities: { formatDate: () => '2026-12-07 07:30' }, TZ_VN: 'Asia/Ho_Chi_Minh',
  dttSS_: () => ({ getSheetByName: n => sh.rows.length ? sh : null, insertSheet: () => sh }) };
vm.createContext(ctx);
const lay = ten => { const a = src.indexOf('function ' + ten + '('); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && !--d) break; } return src.slice(a, i + 1); };
vm.runInContext("var BCS_LS_TAB = 'LichSuNgay', BCS_LS_COT = ['Ngay', 'Luc', 'SoDon', 'ConThieu', 'DonTre', 'SpTre', 'ChiTiet'], BCS_LS_GIU = 60;\n" +
  ['bcsChupTu_', 'bcsLsSheet_', 'bcsLuuChup_', 'bcsChupTruoc_', 'bcsSoSanhHtml_'].map(lay).join('\n'), ctx);
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), so = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// hôm trước 05/12
const d1 = { don: [
  { maDon: 'KHO-1', tab: 'KHO', kenh: 'Kho', thieu: 100, dl: '2026-12-10' },
  { maDon: 'KHO-1', tab: 'KHO', kenh: 'Kho', thieu: 50, dl: '2026-12-04' },
  { maDon: 'D-2', tab: 'DEALER', kenh: 'Dealer', thieu: 30, dl: '2026-12-06' },
  { maDon: 'L-3', tab: 'LE', kenh: 'Web lẻ', thieu: 1, dl: '' },
  { maDon: 'X-9', tab: 'KHO', kenh: 'Kho', thieu: 40, dl: '', dung: { ly: 'tạm dừng' } } ] };
const c1 = vm.runInContext('bcsChupTu_', ctx)(d1, '2026-12-05');
kt('gom theo mã + tab, bỏ tạm dừng', Object.keys(c1.don).length === 3 && c1.t.thieu === 181);
kt('trễ theo deadline sớm nhất', c1.t.tre === 1 && c1.t.treSp === 150 && c1.kenh.Kho.tre === 1);
c1.ngay = '2026-12-05'; c1.luc = '2026-12-05 22:02';
vm.runInContext('bcsLuuChup_', ctx)(c1);
kt('tạo tab + 1 dòng', sh.rows.length === 2 && sh.rows[0][0] === 'Ngay' && sh.rows[1][0] === '2026-12-05');
vm.runInContext('bcsLuuChup_', ctx)(c1);
kt('cùng ngày thì ghi đè', sh.rows.length === 2);
// hôm nay 07/12
const d2 = { don: [
  { maDon: 'KHO-1', tab: 'KHO', kenh: 'Kho', thieu: 60, dl: '2026-12-04' },
  { maDon: 'D-2', tab: 'DEALER', kenh: 'Dealer', thieu: 30, dl: '2026-12-06' },
  { maDon: 'N-5', tab: 'NOI DIA', kenh: 'Nội địa', thieu: 500, dl: '2027-01-10' } ] };
const c2 = vm.runInContext('bcsChupTu_', ctx)(d2, '2026-12-07');
kt('chưa có hôm trước của 05/12 → null', vm.runInContext('bcsChupTruoc_', ctx)('2026-12-05') === null);
const tr = vm.runInContext('bcsChupTruoc_', ctx)('2026-12-07');
kt('đọc lại dòng trước hôm nay', tr && tr.ngay === '2026-12-05' && tr.t.thieu === 181 && tr.don['KHO-1|KHO'][0] === 150);
const h = vm.runInContext('bcsSoSanhHtml_', ctx)(c2, tr, e, so);
kt('tiêu đề có ngày dd/mm/yyyy', h.includes('05/12/2026 22:02 → 07/12/2026 07:30'));
kt('tổng chênh +409', h.includes('+409'));
kt('Kho giảm −90', h.includes('−90'));
kt('đơn mới vào N-5', /Đơn mới vào: 1 đơn · 500 sp/.test(h) && h.includes('N-5'));
kt('đơn xong L-3', /ra khỏi danh sách: 1 đơn · 1 sp/.test(h) && h.includes('L-3'));
kt('đơn mới bị trễ D-2', /Đơn mới bị trễ: 1 đơn · 30 sp/.test(h) && h.includes('D-2'));
kt('không có ngày ISO', !/\d{4}-\d{2}-\d{2}/.test(h));
const h0 = vm.runInContext('bcsSoSanhHtml_', ctx)(c2, null, e, so);
kt('lần đầu: báo chưa có số hôm trước', h0.includes('Chưa có số của hôm trước'));
kt('mã HTML được thoát', !vm.runInContext('bcsSoSanhHtml_', ctx)(vm.runInContext('bcsChupTu_', ctx)({ don: [{ maDon: '<b>x', tab: 'K', kenh: 'K', thieu: 1, dl: '' }] }, '2026-12-07'), tr, e, so).includes('<b>x'));
// vá vào email + lượt mỗi giờ
kt('email gọi so sánh', /bcsSoSanhHtml_\(chupNay, chupTruoc, e, so\)/.test(src) && /bcsLuuChup_\(chupNay\)/.test(src));
kt('lượt mỗi giờ lưu số', /bcsLuuChup_\(bcsChupTu_\(D\.d, D\.hn\)\)/.test(src));
kt('tiêu đề email có chênh', src.includes("' so với hôm trước'"));
console.log(ok + ' đạt, ' + hong + ' hỏng');
process.exit(hong ? 1 : 0);

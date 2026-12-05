// Kiểm thử tab Hàng lẻ + POD (05/12): QR_LIB=<thư mục có qrcode.min.js, html5-qrcode.min.js> node tests/hang-le-web.js <xt.html> [thư mục ảnh]
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), XT = process.argv[2], ANH = process.argv[3], LIB = process.env.QR_LIB;
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const vao = async (tk, w) => { const p = w ? await (await b.newContext({ viewport: { width: w, height: 844 } })).newPage() : await ctx.newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/fonts\.g|jsdelivr/, r => r.abort());
    if (LIB) { await p.route(/cdnjs.*qrcode-generator/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(LIB + '/qrcode.min.js', 'utf8') })); await p.route(/cdnjs.*html5-qrcode/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(LIB + '/html5-qrcode.min.js', 'utf8') })); }
    if (process.env.XLSX_JS) await p.route(/cdnjs.*xlsx/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(process.env.XLSX_JS, 'utf8') }));
    await p.route(/cdnjs(?!.*(qrcode|xlsx))/, r => r.abort());
    await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(tk => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === tk, tk, { timeout: 60000 }); await p.waitForTimeout(600); return p; };
  const p = await vao('chienpham');
  ok(await p.evaluate(() => dsTabHienCo().some(t => t[0] === 'hl')), 'chủ sở hữu thấy tab Hàng lẻ + POD');
  await p.evaluate(() => go('hl')); await p.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  let s = await p.evaluate(() => ({ n: HL.d.ds.length, cho: HL.d.ds.filter(x => x.st === 'CHO').length, kenh: [...document.querySelectorAll('.hl-tabs')[0].querySelectorAll('.dh-tabb')].map(x => x.textContent), tt: [...document.querySelectorAll('.hl-tabs')[1].querySelectorAll('.dh-tabb')].map(x => x.textContent), card: document.querySelectorAll('.hl-card').length, coTab: HL.d.ds.every(x => /^(WEB LẺ|POD)/.test(String(x.tab).toUpperCase())) }));
  ok(s.n > 50 && s.coTab && s.kenh.length === 3 && s.tt.length === 5 && s.card > 0, '3 tab kênh + 5 tab trạng thái, card theo ngày, chỉ đơn Web lẻ / POD', s);
  ok(await p.evaluate(() => [...document.querySelectorAll('.hl-cdau b')].every(b => /Ngày đặt|Chưa rõ/.test(b.textContent))), 'tab kênh: card theo NGÀY ĐẶT');
  if (ANH) await p.screenshot({ path: ANH + '/hl-chu.png' });
  // chủ sở hữu nhận vào UV 2 cây
  const ids = await p.evaluate(() => HL.d.ds.filter(x => x.st === 'CHO' && x.custom).slice(0, 1).concat(HL.d.ds.filter(x => x.st === 'CHO' && !x.custom).slice(0, 1)).map(x => x.id));
  await p.evaluate(ids => { HL.cheDo = 'NHAN'; HL.bp = 'UV'; ids.forEach(i => HL.chon[i] = true); hlLamChon(); }, ids);
  await p.waitForFunction(ids => ids.every(i => HL.d.ds.find(x => x.id === i).st === 'UV'), ids, { timeout: 30000 });
  ok(true, 'ban điều hành chọn bộ phận UV → 2 cây sang "Đã in"');
  s = await p.evaluate(ids => { HL.tt = 'UV'; hlVe(); const t = document.getElementById('hlDs').textContent; return { coMa: ids.every(i => t.includes(HL.d.ds.find(x => x.id === i).ma)), card: [...document.querySelectorAll('.hl-cdau b')].map(b => b.textContent) }; }, ids);
  ok(s.card.every(c => /Ngày nhận|Theo số/.test(c)), 'tab trạng thái: card theo NGÀY NHẬN', s);
  const ma = await p.evaluate(i => HL.d.ds.find(x => x.id === i), ids[0]);
  // Thắng (C477) quét tem → Hoàn thiện nhận, hiện mã đơn + SKU + custom
  const t = await vao('c477');
  ok(await t.evaluate(() => hlCoXem() && dsTabHienCo().some(x => x[0] === 'hl')), 'Thắng (C477) thấy tab');
  await t.evaluate(() => go('hl')); await t.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  ok(await t.evaluate(() => HL.d.bp === 'HT' && !HL.d.chu), 'Thắng: bộ phận Hoàn thiện');
  await t.evaluate(() => hlQuetMo()); await t.waitForTimeout(800);
  await t.evaluate(i => hlQuetMa('https://script.google.com/macros/s/X/exec?hl=' + i), ids[0]);
  await t.waitForFunction(() => document.querySelector('#hlKq .hl-kqo'), null, { timeout: 30000 });
  s = await t.evaluate(() => document.querySelector('#hlKq .hl-kqo').textContent);
  ok(s.includes(ma.ma) && (!ma.sku || s.includes(ma.sku)) && (!ma.custom || s.includes(ma.custom.slice(0, 20))) && /Đang Hoàn thiện/.test(s), 'quét tem: hiện MÃ ĐƠN + SKU + yêu cầu custom + trạng thái mới', { s, ma: ma.ma, sku: ma.sku, cus: ma.custom });
  await t.evaluate(i => hlQuetMa(i), ids[0]); await t.waitForTimeout(1500);
  ok(await t.evaluate(() => /Đã nhận rồi/.test(document.querySelector('#hlKq .hl-kqo').textContent)), 'quét lại cùng cây → báo "Đã nhận rồi"');
  if (ANH) await t.screenshot({ path: ANH + '/hl-quet.png' });
  await t.evaluate(() => hlQuetDong());
  // Linh (C191): nhận ĐG, rồi gửi khách; báo hỏng cây thứ 2
  const l = await vao('c191', 390);
  await l.evaluate(() => go('hl')); await l.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  await l.evaluate(i => { HL.cheDo = 'NHAN'; HL.chon = {}; HL.chon[i] = true; hlLamChon(); }, ids[0]);
  await l.waitForFunction(i => HL.d && HL.d.ds && HL.d.ds.find(x => x.id === i) && HL.d.ds.find(x => x.id === i).st === 'DG', ids[0], { timeout: 30000 });
  await l.evaluate(i => { window.prompt = () => 'VN123'; HL.cheDo = 'GUI'; HL.chon = {}; HL.chon[i] = true; hlLamChon(); }, ids[0]);
  await l.waitForFunction(i => HL.d && HL.d.ds && (!HL.d.ds.find(x => x.id === i) || HL.d.ds.find(x => x.id === i).st === 'GUI'), ids[0], { timeout: 30000 });
  ok(true, 'Linh: Đóng gói nhận → Gửi khách (có mã vận đơn)');
  await l.evaluate(i => { let n = 0; window.prompt = () => (n++ ? 'Trầy sơn' : 'HT'); HL.cheDo = 'HONG'; HL.chon = {}; HL.chon[i] = true; hlLamChon(); }, ids[1]);
  await l.waitForFunction(i => HL.d && HL.d.ds && HL.d.ds.find(x => x.id === i) && HL.d.ds.find(x => x.id === i).lai === 'HT', ids[1], { timeout: 30000 });
  ok(await l.evaluate(() => { HL.tt = 'LAI'; HL.q = ''; hlVe(); return document.querySelectorAll('#hlDs .hl-card').length >= 1 && /làm lại tại Hoàn thiện/.test((()=>{ const k = Object.keys(HL.mo); document.querySelector('#hlDs .hl-cdau').click(); return document.getElementById('hlDs').textContent; })()); }), 'báo hỏng → cây vào tab "Làm lại" (làm lại tại Hoàn thiện)');
  ok(await l.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'điện thoại 390 px không tràn ngang');
  if (ANH) await l.screenshot({ path: ANH + '/hl-dt.png' });
  // tải lại từ máy chủ: trạng thái giữ nguyên (đọc nhật ký) + Sheet đơn được ghi số
  await l.evaluate(() => { HL.d = null; hlTai(true); }); await l.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  s = await l.evaluate(ids => ({ a: HL.d.ds.find(x => x.id === ids[0]), b: HL.d.ds.find(x => x.id === ids[1]) }), ids);
  ok((!s.a || s.a.st === 'GUI') && s.b && s.b.lai === 'HT', 'tải lại: trạng thái lấy đúng từ nhật ký HangLeTheoDoi', s);
  s = await l.evaluate(id => { const nk = __MAY_CHU.doc_('HangLeTheoDoi'); return nk.filter(r => r.Id === id).map(r => r.HanhDong + ':' + r.BoPhan).join(','); }, ids[0]);
  ok(s === 'NHAN:DG,GUI:', 'nhật ký ghi từng lần quét (bản xem thử: mỗi trang có máy chủ giả lập riêng)', s);
  // 06/12: gửi khách đủ cả đơn -> tô xanh + chuyển sang tab HT-<năm>, xóa khỏi tab kênh
  const don1 = await l.evaluate(() => { const dem = {}; HL.d.ds.forEach(x => { const k = x.tab + '|' + x.ma; dem[k] = (dem[k] || 0) + 1; }); const dd = __MAY_CHU.dhDocDon_(false).don; const x = HL.d.ds.find(x => x.ma && x.st !== 'GUI' && !x.lai && dem[x.tab + '|' + x.ma] === 1 && dd.filter(o => o.tab === x.tab && o.maDon === x.ma && o.sl > 0).length === 1 && !dd.some(o => o.tab === x.tab && o.maDon === x.ma && o.dung)); return x && { id: x.id, ma: x.ma, tab: x.tab }; }).catch(() => null);
  if (don1) {
    const ht0 = await l.evaluate(() => { const sh = __MAY_CHU.ss_().getSheets().find(s => /^HT[\s\-_.]*\d{4}$/i.test(String(s.getName()).trim())); return sh ? sh.getLastRow() : -1; });
    await l.evaluate(i => { window.prompt = () => ''; HL.cheDo = 'NHAN'; HL.chon = {}; HL.chon[i] = true; hlLamChon(); }, don1.id);
    await l.waitForFunction(i => HL.d && HL.d.ds && HL.d.ds.find(x => x.id === i) && HL.d.ds.find(x => x.id === i).st === 'DG', don1.id, { timeout: 30000 });
    const r = await l.evaluate(i => new Promise(res => call('hlQuet', [[i], 'GUI', { vanDon: '' }], res)), don1.id);
    const ht1 = await l.evaluate(() => { const sh = __MAY_CHU.ss_().getSheets().find(s => /^HT[\s\-_.]*\d{4}$/i.test(String(s.getName()).trim())); return sh ? sh.getLastRow() : -1; });
    const con = await l.evaluate(d => { const sh = __MAY_CHU.ss_().getSheetByName(d.tab); return sh.getDataRange().getValues().some(r => String(r[0]).trim() === d.ma); }, don1);
    ok(ht0 > 0 && (r.chuyen || []).length === 1 && ht1 > ht0 && !con, 'gửi khách đủ đơn → chuyển sang tab HT-<năm>, xóa khỏi tab kênh', { ht0, ht1, chuyen: r.chuyen, sheet: r.sheet, con });
  } else ok(false, 'không tìm được đơn 1 cây để thử chuyển HT');
  // 06/12: biên bản giao nhận theo ngày (PDF + Excel)
  await l.evaluate(() => { window.print = () => {}; hlBBMo(); hlBBLam('pdf'); });
  await l.waitForFunction(() => window.__hlBBhtml, null, { timeout: 30000 });
  s = await l.evaluate(() => { const d = document.createElement('div'); d.innerHTML = window.__hlBBhtml.replace(/^[\s\S]*<body>|<\/body>[\s\S]*$/g, ''); return { trang: d.querySelectorAll('.trang').length, dong: [...d.querySelectorAll('.trang')].map(t => t.querySelectorAll('tbody tr').length), ky: d.querySelectorAll('.ky').length, tieuDe: [...d.querySelectorAll('.ve')].map(x => x.textContent) }; });
  ok(s.trang === 5 && s.ky === 5 && s.dong[2] >= 1 && s.dong[3] >= 1 && s.dong[4] >= 1, 'biên bản PDF: 5 phần (UV · UV→HT · HT→ĐG · ĐG→Khách · Hỏng), có dòng + ô ký bên giao / bên nhận', s);
  if (process.env.XLSX_JS) { await l.evaluate(() => { hlBBMo(); hlBBLam('xlsx'); }); await l.waitForFunction(() => window.__hlBBwb, null, { timeout: 30000 });
    ok(await l.evaluate(() => window.__hlBBwb.SheetNames.length === 5), 'biên bản Excel: 5 trang tính'); }
  // người khác quét tem -> xem thông tin
  const cn = await vao('c068');
  await cn.evaluate(i => hlXemMo(i), ids[1]); await cn.waitForSelector('#hlXemN .card', { timeout: 30000 });
  s = await cn.evaluate(() => document.querySelector('#hlXemN').textContent);
  ok(!(await cn.evaluate(() => hlCoXem())) && /Trạng thái/.test(s) && s.length > 30, 'công nhân (không có tab) quét tem → xem được mã đơn, SKU, custom, trạng thái', s.slice(0, 200));
  // in tem
  p.on('dialog', d => d.accept());
  // 07/12: nút 🖨 trên đầu chỉ in cây đã tích; chưa tích thì không in gì
  s = await p.evaluate(() => { HL.chon = {}; window.__hlTem = ''; hlVe(); const nut = [...document.querySelectorAll('#main .hl-nut button')].find(b => /In tem/.test(b.textContent)); nut.click(); return { nhan: nut.textContent, tem: window.__hlTem }; });
  ok(/đã chọn/.test(s.nhan) && !s.tem, 'nút "In tem đã chọn": chưa tích thì không in', s.nhan);
  s = await p.evaluate(() => { const ds = hlDs().filter(x => x.st !== 'GUI'); HL.chon = {}; HL.chon[ds[0].id] = true; HL.chon[ds[1].id] = true; hlDemChon(); return { dem: document.getElementById('hlDemChon').textContent, ma: [ds[0].ma, ds[1].ma], n: hlDs().length }; });
  ok(s.dem === ' (2)', 'nút in hiện số cây đã tích (2)', s);
  await p.evaluate(() => { window.__hlTem = ''; [...document.querySelectorAll('#main .hl-nut button')].find(b => /In tem/.test(b.textContent)).click(); });
  await p.waitForFunction(() => window.__hlTem, null, { timeout: 20000 }).catch(() => {});
  s = await p.evaluate(() => { const ids = Object.keys(HL.chon), xs = HL.d.ds.filter(y => ids.includes(y.id)), can = xs.reduce((t, x) => t + (/^(NGON|CHUOI|NOI|GAY1K|PK)$/.test(x.loai) ? 1 : 2), 0); return { tem: (window.__hlTem || '').split('class="t"').length - 1, can, tong: HL.d.ds.length }; });
  ok(s.tem === s.can, 'chỉ in đúng 2 cây đã tích, không in cả mục', s);
  await p.evaluate(ids => { HL.chon = {}; ids.forEach(i => HL.chon[i] = true); window.print = () => {}; window.__hlTem = ''; hlInTem(1); }, [ids[1]]);
  await p.waitForFunction(() => window.__hlTem, null, { timeout: 20000 }).catch(() => {});
  s = await p.evaluate(i => { const x = HL.d.ds.find(y => y.id === i); return { tem: (window.__hlTem || '').split('class="t"').length - 1, svg: /<svg/.test(window.__hlTem || ''), can: /^(NGON|CHUOI|NOI|GAY1K|PK)$/.test(x.loai) ? 1 : 2, loai: x.loai }; }, ids[1]);
  ok(s.tem === s.can && s.svg, 'in tem: gậy 2 khúc = 2 tem (gậy + chuôi), ngọn / chuôi lẻ = 1 tem, có mã QR', s);
  if (ANH && LIB) { const w = await (await b.newContext()).newPage(); await w.setContent(await p.evaluate(() => window.__hlTem)); await w.pdf({ path: ANH + '/hl-tem.pdf', format: 'A4' }); }
  // người khác không thấy
  const k = await vao('tpson');
  ok(await k.evaluate(() => !hlCoXem() && !dsTabHienCo().some(x => x[0] === 'hl')), 'trưởng phòng Sơn (không trong danh sách, 06/12: TP Đóng gói đã là người quét thay) không thấy tab');
  ok(await k.evaluate(() => new Promise(r => call('layHangLe', [], x => r(!x.ok)))), 'máy chủ chặn layHangLe với người ngoài danh sách');
  ok(!e.length, 'không lỗi JavaScript', e);
  console.log(`\n${dat}/${dat + hong} đạt`); await b.close(); process.exit(hong ? 1 : 0);
})();

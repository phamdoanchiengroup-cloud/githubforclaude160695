// Kiểm thử 06/12: người quét thay hàng lẻ + tab Sản lượng Đóng gói (pcs). node tests/sldg-web.js <xt.html> [thư mục ảnh]
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const XT = process.argv[2], ANH = process.argv[3];
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async (tk, w) => { const p = await (await b.newContext({ viewport: { width: w || 1280, height: 860 } })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/fonts\.g|jsdelivr|cdnjs/, r => r.abort());
    await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(tk => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === tk, tk, { timeout: 60000 }); await p.waitForTimeout(500); return p; };
  const tabs = p => p.evaluate(() => dsTabHienCo().map(t => t[0]));
  // 1. quyền mặc định
  const c = await vao('chienpham'); let t = await tabs(c);
  ok(t.includes('hl') && t.includes('sldg'), 'ban điều hành thấy Hàng lẻ + Sản lượng Đóng gói', t);
  const dg = await vao('tpdg'); t = await tabs(dg);
  ok(t.includes('sldg') && t.includes('hl') && await dg.evaluate(() => ME.hlBp === 'DG'), 'Tuyết Anh (C069): thấy sổ Đóng gói + quét thay Đóng gói (mặc định)', t);
  const uv = await vao('tpinuv'); t = await tabs(uv);
  ok(t.includes('hl') && !t.includes('sldg') && await uv.evaluate(() => ME.hlBp === 'UV'), 'TP In UV (C083): quét thay In UV, không thấy sổ Đóng gói', t);
  const cn = await vao('c117'); t = await tabs(cn);
  ok(!t.includes('hl') && !t.includes('sldg'), 'công nhân C117: chưa thấy 2 tab', t);
  // 2. ban điều hành thêm C117 quét thay Đóng gói
  await c.evaluate(() => hlThayMo()); await c.waitForFunction(() => document.querySelector('#hlKqN table'), null, { timeout: 30000 });
  let s = await c.evaluate(() => document.getElementById('hlKqN').textContent);
  ok(/C083/.test(s) && /C043/.test(s) && /C069/.test(s) && /phụ trách chính/.test(s), 'ô Người quét thay: có 3 TP mặc định + 3 người chính', s.slice(0, 200));
  await c.evaluate(() => { document.getElementById('hlThayMa').value = 'c117'; document.getElementById('hlThayBp').value = 'DG'; hlThayLuu('c117', 'DG'); });
  await c.waitForFunction(() => /C117/.test(document.getElementById('hlKqN').textContent), null, { timeout: 30000 });
  ok(true, 'thêm C117 quét thay Đóng gói');
  s = await c.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(r).hlThayLuu(TOKEN, 'C999999', 'UV')));
  ok(s && !s.ok, 'mã không có trong nhân sự → từ chối', s);
  s = await cn.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(r).hlThayLuu(TOKEN, 'C117', 'UV')));
  ok(s && !s.ok, 'người không phải ban điều hành không sửa được danh sách', s);
  // (mỗi trang xem thử có máy chủ giả riêng → ghi cùng danh sách vào máy chủ của trang C117 rồi nạp lại dữ liệu)
  const cn2 = cn; await cn2.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(x => google.script.run.withSuccessHandler(r).hlThayLuu(x.token, 'C117', 'DG')).dangNhap('chienpham', 'demo')));
  await cn2.evaluate(() => { ME.hlBp = __MAY_CHU.hlBpCua_(ME.maNV); }); t = await tabs(cn2);   // napDuLieu đặt ME.hlBp = hlBpCua_(maNV)
  ok(t.includes('hl') && await cn2.evaluate(() => ME.hlBp === 'DG'), 'C117 đăng nhập lại: có tab Hàng lẻ', t);
  await cn2.evaluate(() => go('hl')); await cn2.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  ok(await cn2.evaluate(() => HL.d.bp === 'DG' && !HL.d.chu), 'C117 tải được giao diện quét, bộ phận Đóng gói');
  // 3. sổ sản lượng Đóng gói
  await dg.evaluate(() => go('sldg')); await dg.waitForFunction(() => window.SLDG && SLDG.d && document.getElementById('sldgPcs'), null, { timeout: 30000 });
  await dg.evaluate(() => { [['ngon', 50], ['chuoi', 40], ['noi', 30], ['gay', 120], ['combo', 60]].forEach(a => document.getElementById('sldg_' + a[0]).value = a[1]); sldgTinh(); });
  ok(await dg.evaluate(() => document.getElementById('sldgPcs').textContent.replace(/\D/g, '') === '540'), 'quy đổi: 50+40+30+120×2+60×3 = 540 pcs');
  await dg.evaluate(() => sldgLuu()); await dg.waitForFunction(() => SLDG.d.ds.length === 1, null, { timeout: 30000 });
  await dg.evaluate(() => { SLDG.ngay = (() => { const d = new Date(SLDG.d.hn + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })(); if (SLDG.ngay.slice(0, 7) !== SLDG.thang) SLDG.ngay = SLDG.d.hn.slice(0, 7) + '-01'; sldgVe(); document.getElementById('sldg_gay').value = 400; sldgLuu(); });
  await dg.waitForFunction(() => SLDG.d.ds.length === 2, null, { timeout: 30000 });
  s = await dg.evaluate(() => ({ tong: SLDG.d.ds.reduce((a, x) => a + x.pcs, 0), nl: SLDG.d.ngayLam.length, dm: SLDG.d.dmNgay, bar: !!document.querySelector('[role=progressbar]'), cot: document.querySelectorAll('svg[aria-label] rect').length, txt: document.getElementById('main').textContent }));
  ok(s.tong === 1340 && s.dm === 620 && s.nl >= 24 && s.nl <= 27, 'lũy kế 540 + 800 = 1340 pcs; định mức 620/ngày; ' + s.nl + ' ngày làm việc', s.tong);
  ok(s.txt.includes((s.nl * 620).toLocaleString('vi-VN')) && s.bar && s.cot >= 2, 'có định mức tháng = ngày làm × 620, thanh %, biểu đồ cột', { cot: s.cot });
  await dg.evaluate(() => { SLDG.ngay = SLDG.d.hn; sldgVe(); });
  ok(await dg.evaluate(() => document.getElementById('sldg_gay').value === '120'), 'chọn lại ngày đã nhập → hiện số cũ để sửa');
  s = await dg.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(r).luuSLDG(TOKEN, '2099-01-01', { gay: 1 })));
  ok(s && !s.ok, 'không nhập cho ngày chưa tới', s);
  s = await dg.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(r).luuSLDG(TOKEN, SLDG.d.hn, { gay: -3 })));
  ok(s && !s.ok, 'số âm bị từ chối', s);
  s = await uv.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(r).laySLDG(TOKEN, '')));
  ok(s && !s.ok, 'TP In UV không đọc được sổ Đóng gói', s);
  await dg.evaluate(() => { SLDG.ngay = SLDG.d.hn; sldgVe(); SLDG_MUC.forEach(m => document.getElementById('sldg_' + m[0]).value = ''); sldgLuu(); });
  await dg.waitForFunction(() => SLDG.d.ds.length === 1, null, { timeout: 30000 });
  ok(true, 'xóa hết số của 1 ngày → bỏ dòng ngày đó');
  if (ANH) await dg.screenshot({ path: ANH + '/sldg.png', fullPage: true });
  const dt = await vao('tpdg', 390); await dt.evaluate(() => go('sldg')); await dt.waitForFunction(() => window.SLDG && SLDG.d && document.getElementById('sldgPcs'), null, { timeout: 30000 });
  ok(await dt.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'điện thoại 390 px không tràn ngang');
  if (ANH) await dt.screenshot({ path: ANH + '/sldg-dt.png', fullPage: true });
  // 4. vùng khóa trên Sheet đơn (kết quả 🔎 thật 06/12: POD-A.BÁCH khóa A:H, WEB LẺ ĐƠN THƯỜNG khóa J:J)
  s = await c.evaluate(() => { const pr = (a1, c1, n) => ({ canEdit: () => false, getRange: () => ({ getA1Notation: () => a1, getColumn: () => c1, getNumColumns: () => n }) });
    const to = []; const sh = { getProtections: t => t === 'RANGE' ? [pr('A:H', 1, 8)] : [], getLastColumn: () => 30, getRange: (r, c, n, w) => ({ setBackground: () => { if (c <= 8) throw new Error('khóa'); to.push([r, c, w]); } }) };
    __MAY_CHU.hlTo_(sh, 5, 1); return { kh: __MAY_CHU.hlKhoa_(sh), to, cot: __MAY_CHU.hlChuCot_(10) + __MAY_CHU.hlChuCot_(28) }; });
  ok(s.kh.length === 1 && s.kh[0].c1 === 1 && s.kh[0].c2 === 8 && s.to.length === 1 && s.to[0][1] === 9 && s.to[0][2] === 22 && s.cot === 'JAB', 'tab khóa A:H: nhận ra vùng khóa, tô xanh từ cột I, tên cột J / AB', s);
  ok(!e.length, 'không lỗi JS', e);
  await b.close(); console.log(`\n${dat} đạt, ${hong} hỏng`); process.exit(hong ? 1 : 0);
})();

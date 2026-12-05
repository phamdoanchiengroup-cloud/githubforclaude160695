// Kiểm thử 07/12: ô ngày hiện dd/mm/yyyy (Chrome tiếng Anh). node tests/ngay-vn-web.js <xt.html> [thư mục ảnh]
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const XT = process.argv[2], ANH = process.argv[3];
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'en-US' })).newPage(); p.on('pageerror', x => e.push(x.message));
  await p.route(/fonts\.g|jsdelivr/, r => r.abort());
  if (process.env.XLSX_JS) await p.route(/cdnjs.*xlsx/, r => r.fulfill({ contentType: 'application/javascript', body: require('fs').readFileSync(process.env.XLSX_JS, 'utf8') }));
  await p.route(/cdnjs(?!.*xlsx)/, r => r.abort());
  await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
  await p.evaluate(() => { l_tk.value = 'tpht'; l_mk.value = 'demo'; login(); });
  await p.waitForFunction(() => window.D && D.me && D.me.tk === 'tpht', null, { timeout: 60000 });
  await p.evaluate(() => go('bgx')); await p.waitForFunction(() => window.BGX && BGX.d && document.getElementById('bgxTu'), null, { timeout: 120000 }); await p.waitForTimeout(300);
  let s = await p.evaluate(() => { const i = document.getElementById('bgxDen'); return { v: i.value, dd: i.getAttribute('data-dd'), on: document.documentElement.classList.contains('dd-on'), cls: i.classList.contains('dd-vn') }; });
  ok(s.on && s.cls && s.dd === s.v.slice(8, 10) + '/' + s.v.slice(5, 7) + '/' + s.v.slice(0, 4), 'ô ngày trong mảnh QuyTrinh (sinh sau) hiện dd/mm/yyyy, giá trị giữ yyyy-mm-dd', s);
  s = await p.evaluate(() => { const i = document.getElementById('bgxTu'); i.value = '2026-03-09'; return i.getAttribute('data-dd') + '|' + i.value; });
  ok(s === '09/03/2026|2026-03-09', 'gán .value bằng mã → chữ cập nhật 09/03/2026', s);
  s = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<input type="date" id="ddT">'; document.getElementById('main').appendChild(d); return new Promise(r => setTimeout(() => { const i = document.getElementById('ddT'); const a = i.getAttribute('data-dd'); i.value = '2026-12-31'; i.dispatchEvent(new Event('change')); r([a, i.getAttribute('data-dd'), i.classList.contains('dd-rong')]); }, 200)); });
  ok(s[0] === 'dd/mm/yyyy' && s[1] === '31/12/2026' && !s[2], 'ô ngày mới thêm: trống hiện "dd/mm/yyyy", chọn ngày hiện 31/12/2026', s);
  s = await p.evaluate(() => { const i = document.getElementById('bgxTu'); return { b: getComputedStyle(i, '::before').content, e: getComputedStyle(i).color }; });
  ok(/09\/03\/2026/.test(s.b), 'chữ vẽ đè hiển thị (::before)', s);
  await p.evaluate(() => { document.getElementById('bgxTu').value = '2026-11-30'; });
  if (ANH) await p.locator('#main').screenshot({ path: ANH + '/ngay-vn.png', clip: undefined });
  // tab Sổ Đóng gói + Nhật ký (Index) cũng đổi
  await p.evaluate(() => go('nk')); await p.waitForTimeout(1500);
  s = await p.evaluate(() => [...document.querySelectorAll('input[type=date]')].map(i => [i.value, i.getAttribute('data-dd')]));
  ok(s.length > 0 && s.every(x => !x[0] || x[1] === x[0].slice(8, 10) + '/' + x[0].slice(5, 7) + '/' + x[0].slice(0, 4)), 'tab Nhật ký: mọi ô ngày dd/mm/yyyy', s);
  // 07/12 lần 2: chữ ngày trên trang + bản in
  const iso = /(^|[^\d\/\-.])20\d{2}-\d{2}-\d{2}(?![\d\-])/;
  for (const t of ['dh', 'hl', 'mm', 'log', 'dx']) {
    if (!(await p.evaluate(t => dsTabHienCo().some(x => x[0] === t), t))) continue;
    await p.evaluate(t => go(t), t); await p.waitForTimeout(['dh', 'hl'].includes(t) ? 6000 : 2000);
    s = await p.evaluate(() => document.getElementById('main').innerText);
    ok(!iso.test(s), 'tab ' + t + ': không còn ngày dạng yyyy-mm-dd', (s.match(iso) || [''])[0]);
  }
  s = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = 'Đọc lúc 2026-12-07 09:30 · Sat Nov 28 2026 13:05:00 GMT+0700 (Indochina Time) · tháng 2026-12 · mã KHO-2026-12-01 · <input value="2026-12-07" id="ddI">'; document.getElementById('main').appendChild(d);
    return new Promise(r => setTimeout(() => r([d.textContent, document.getElementById('ddI').value]), 50)); });
  ok(s[0] === 'Đọc lúc 07/12/2026 09:30 · 28/11/2026 13:05 · tháng 12/2026 · mã KHO-2026-12-01 · ' && s[1] === '2026-12-07', 'đổi chữ: ngày giờ, kiểu Mỹ, tháng → dd/mm/yyyy; không đụng mã đơn và ô nhập', s);
  s = await p.evaluate(() => new Promise(r => { const f = document.createElement('iframe'); f.style.display = 'none'; document.body.appendChild(f); const d = f.contentWindow.document; d.open(); d.write('<p>Ngày 2026-12-07</p>'); d.close(); setTimeout(() => r(d.body.textContent), 50); }));
  ok(s === 'Ngày 07/12/2026', 'bản in (khung ẩn) cũng đổi ngày', s);
  if (process.env.XLSX_JS) { s = await p.evaluate(() => new Promise(r => napThuVien('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'XLSX', () => { const ws = XLSX.utils.aoa_to_sheet([['Ngày 2026-12-07 09:30', 5, 'KHO-2026-12-01']]); r([ws.A1.v, ws.B1.v, ws.C1.v]); })));
    ok(s[0] === 'Ngày 07/12/2026 09:30' && s[1] === 5 && s[2] === 'KHO-2026-12-01', 'file Excel: chữ ngày → dd/mm/yyyy, số và mã giữ nguyên', s); }
  ok(!e.length, 'không lỗi JS', e);
  await b.close(); console.log(`\n${dat} đạt, ${hong} hỏng`); process.exit(hong ? 1 : 0);
})();

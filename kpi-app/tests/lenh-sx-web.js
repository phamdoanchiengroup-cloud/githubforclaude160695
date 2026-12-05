// Kiểm thử Lệnh sản xuất + kênh Nội địa (05/12): node tests/lenh-sx-web.js <xt.html> [thư mục ảnh]
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const XT = process.argv[2], ANH = process.argv[3];
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async (tk) => { const p = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/cdnjs|fonts\.g|jsdelivr/, r => r.abort()); await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(tk => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === tk, tk, { timeout: 60000 }); await p.waitForTimeout(800); return p; };
  const p = await vao('chienpham');
  await p.evaluate(() => go('dh')); await p.waitForFunction(() => window.DH && DH.don && window.lsxMo, null, { timeout: 90000 });
  let s = await p.evaluate(() => ({ kenh: (DH.kenhDs || []).map(x => x[0]), nut: [...document.querySelectorAll('main .dh-menu button')].some(b => /Lệnh sản xuất/.test(b.textContent)) }));
  ok(s.nut, 'ban điều hành: menu ⋯ có "Lệnh sản xuất"');
  ok(s.kenh.indexOf('A ĐÔNG') < 0 && s.kenh.indexOf('NỘI ĐỊA') >= 0 && s.kenh[s.kenh.length - 1] === 'OEM', 'danh sách kênh: không còn A ĐÔNG, có NỘI ĐỊA, OEM cuối', s.kenh);
  ok(await p.evaluate(() => typeof DH_LAN5 !== 'undefined' && DH_LAN5[4][1] === 'Nội địa'), 'làn 5 tên "Nội địa"');
  await p.evaluate(() => lsxMo());
  s = await p.evaluate(() => ({ hop: !!document.getElementById('lsxNen'), kenh: document.getElementById('lsxKenh').value, dong: document.querySelectorAll('#lsxNen tbody input[type=checkbox]').length }));
  ok(s.hop && s.kenh === 'KHO' && s.dong > 0, 'mở hộp: mặc định kênh Kho, có danh sách đơn để tích', s);
  if (ANH) await p.screenshot({ path: ANH + '/lsx-hop.png' });
  await p.evaluate(() => { lsxHet(0); const c = document.querySelectorAll('#lsxNen tbody input[type=checkbox]'); c[0].click(); c[1] && c[1].click(); });
  await p.evaluate(() => { window.print = () => {}; HTMLIFrameElement.prototype.__x = 1; });
  await p.evaluate(() => lsxIn()); await p.waitForTimeout(400);
  s = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = (window.__lsxHtml || '').replace(/^[\s\S]*<body>|<\/body>[\s\S]*$/g, '');
    const ds = lsxDon('KHO').filter(g => LSX.chon['KHO|' + g.ma]); return { tt: d.querySelector('.ve') && d.querySelector('.ve').textContent, don: d.querySelectorAll('.don').length, chon: ds.length,
      tong: [...d.querySelectorAll('.trang1 tr.tong td')].map(x => x.textContent), sl: ds.reduce((a, g) => a + g.sl, 0), rhino: /chủ sở hữu/i.test(d.textContent), cty: /CÔNG TY TNHH CARBON BILLIARDS/.test(d.textContent) }; });
  ok(/^ĐƠN KHO THÁNG \d\d\/\d{4}$/.test(s.tt) && s.don === s.chon && s.chon >= 1 && Number(String(s.tong[3]).replace(/\D/g, '')) === s.sl && s.cty && !s.rhino, 'bản in: tiêu đề theo kênh, đúng số đơn đã chọn, tổng SL khớp', s);
  await p.evaluate(() => { const k = (DH.kenhDs || []).find(x => x[0] === 'DEALER') ? 'DEALER' : DH.kenhDs[0][0]; document.getElementById('lsxKenh').value = k; LSX.kenh = k; lsxVe(); lsxHet(1); lsxIn(); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => /ĐƠN (DEALER|[A-ZĐ]+)/.test((window.__lsxHtml || '').match(/<p class="ve">([^<]*)/)[1]) && !/ĐƠN KHO/.test((window.__lsxHtml || '').match(/<p class="ve">([^<]*)/)[1])), 'đổi kênh → tiêu đề đổi theo kênh');
  ok(await p.evaluate(() => lsxPcs({ ten: 'EVO REBEL', sku: 'EVO1/REB1/COMBOMAX', pl: { loai: 'GAY' } }) === 3 && lsxPcs({ ten: 'x', pl: { loai: 'GAY' } }) === 2 && lsxPcs({ ten: 'x', pl: { loai: 'NGON' } }) === 1 && lsxPcs({ ten: 'GLOVE', pl: { loai: 'PK' } }) === 0), 'PCS: gậy 2 · COMBOMAX 3 · ngọn 1 · phụ kiện 0');
  if (ANH) { const w = await (await b.newContext({ viewport: { width: 900, height: 1200 } })).newPage(); await w.setContent(await p.evaluate(() => window.__lsxHtml)); await w.pdf({ path: ANH + '/lsx-mau.pdf', format: 'A4', printBackground: true }); }
  const t = await vao('tpdg'); await t.evaluate(() => go('dh')); await t.waitForFunction(() => window.DH && DH.don, null, { timeout: 90000 }).catch(() => {});
  ok(await t.evaluate(() => !(typeof lsxCo === 'function' && lsxCo()) && ![...document.querySelectorAll('main .dh-menu button')].some(b => /Lệnh sản xuất/.test(b.textContent))), 'trưởng phòng: không có nút Lệnh sản xuất');
  ok(!e.length, 'không lỗi JavaScript', e);
  console.log(`\n${dat}/${dat + hong} đạt`); await b.close(); process.exit(hong ? 1 : 0);
})();

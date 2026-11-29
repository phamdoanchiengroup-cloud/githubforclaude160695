// Ghép so-do-3d.json vào khuôn → mo-hinh-3d.html, rồi chụp kiểm tra
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const S = process.env.S || __dirname;   // thư mục chứa xt.html / so-do-3d.json (mặc định: thư mục này)
const tpl = fs.readFileSync(S + '/gay-3d.tpl.html', 'utf8');
const js = fs.readFileSync(S + '/so-do-3d.json', 'utf8');
fs.writeFileSync(S + '/mo-hinh-3d.html', tpl.replace('/*DATA*/{}/*DATA*/', js));
if (process.env.CHI_DUNG) process.exit(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); const e = [];
  p.on('pageerror', x => e.push(x.message)); p.on('console', m => { if (m.type() === 'error') e.push(m.text()); });
  await p.goto('file://' + S + '/mo-hinh-3d.html'); await p.waitForFunction(() => window.__san, null, { timeout: 60000 });
  const chup = async (ten, fn) => { if (fn) await p.evaluate(fn); await p.waitForTimeout(1500); await p.screenshot({ path: S + '/chup/3d-' + ten + '.png' }); };
  const nut = s => `document.querySelector('${s}').click()`;
  await chup('all');
  for (const v of ['A', 'N', 'C', 'G', 'D']) await chup('cat-' + v, nut('[data-v="' + v + '"]'));
  await chup('ngoai-C', nut('[data-m="ngoai"]'));
  await chup('tach-all', nut('[data-m="tach"]') + ';' + nut('[data-v="all"]'));
  await p.evaluate(nut('#nutBan button:nth-child(2)') + ';' + nut('[data-m="cat"]') + ';' + nut('[data-v="C"]'));
  await chup('uni-C'); await chup('uni-N', nut('[data-v="N"]'));
  console.log('loi', e); await b.close();
})();

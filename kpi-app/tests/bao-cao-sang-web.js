const { chromium } = require('/opt/node22/lib/node_modules/playwright');
/**
 * 29/11 – Email 7h30 kèm báo cáo đầy đủ (bản GĐSX): báo cáo máy chủ tạo (bcsVeBaoCao_ chạy lại mã web) phải GIỐNG HỆT bản web "Mở bản PDF".
 *   F=<bản xem thử .html, dựng với DATA + DH, GIO=…T07:30> node kpi-app/tests/bao-cao-sang-web.js
 */
let dem = 0, loi = 0; const ok = (d, t, c) => { dem++; if (d) console.log('  ✓ ' + t); else { loi++; console.log('  ✗ ' + t + (c !== undefined ? ' → ' + JSON.stringify(c).slice(0, 300) : '')); } };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1360, height: 900 }, timezoneId: 'Asia/Ho_Chi_Minh' })).newPage();
  const e = []; p.on('pageerror', x => e.push(x.message));
  await p.goto('file://' + process.env.F); await p.waitForSelector('#xtGoiY'); await p.click('#xtGoiY button:has-text("chienpham")');
  await p.waitForSelector('#app', { state: 'visible', timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => go('qt')); await p.waitForFunction(() => typeof dhBCPDFVe === 'function', null, { timeout: 60000 });
  const web = await p.evaluate(() => new Promise(xong => { call('layThayDoiDon', [], function(r) { DHTD = (r && r.ok) ? r : null; dhBCChot(function() { const o = []; dhBCPDFVe({ document: { open() {}, close() {}, write(s) { o.push(s); } } }); xong(o.join('')); }); }); }));
  const R = await p.evaluate(() => window.__MAY_CHU.bcsDuLieu_());
  const may = await p.evaluate(R => window.__MAY_CHU.bcsVeBaoCao_(R), R);
  ok(may.length > 20000 && may === web.replace(/ contenteditable(="[^"]*")?/g, ''), 'báo cáo máy chủ giống hệt bản web (bỏ ô sửa tay)', [web.length, may.length]);
  const R2 = JSON.parse(JSON.stringify(R)), i = R2.don.don.findIndex(o => o.thieu > 0); R2.don.don.splice(i, 1);
  ok(await p.evaluate(R => window.__MAY_CHU.bcsVeBaoCao_(R), R2) !== may, 'đối chứng: bớt 1 dòng đơn → báo cáo khác');
  const to = await p.evaluate(() => window.__MAY_CHU.dhGuiEmail_(true));
  ok(!!to && !e.length, 'gửi thử email chạy hết (bản xem thử không tạo được PDF → vẫn gửi, kèm HTML)', [to, e.slice(0, 2)]);
  await b.close(); console.log((loi ? '✗ ' : '✓ ') + (dem - loi) + '/' + dem + ' đạt'); process.exit(loi ? 1 : 0);
})();

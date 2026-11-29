// Xuất số đo (bộ thông số tab Cấu hình gậy) của 2 bản Radial / Uniloc ra JSON để dựng mô hình 3D
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const S = process.env.S || __dirname;   // thư mục chứa xt.html / so-do-3d.json (mặc định: thư mục này)
const BO = {
  radial: [['chuoi', 'Mix carbon/30.8/20.9/736/14.0-14.2'], ['ngon', 'Full Carbon/COCO/12.5/21.5/747/đạn 17/POM'], ['ren', 'Radial (3/8-8)'], ['phip', 'Mika 5/7'], ['tip', 'Time 3 (Crystal)'], ['co', 'POM']],
  uniloc: [['chuoi', 'Mix carbon/30.8/20.9/736/14.0-14.2'], ['ngon', 'Full Carbon/CYCO/12.5/21.5/747'], ['ren', 'Uniloc'], ['phip', 'Mika 5/7'], ['tip', 'Time 3 (Crystal)'], ['can', 'khong'], ['co', 'POM']],
};
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage(); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route(/cdnjs|fonts\.g|jsdelivr/, r => r.abort());
  await p.goto('file://' + S + '/xt.html'); await p.waitForSelector('#xtGoiY');
  await p.evaluate(() => { l_tk.value = 'phogd2'; l_mk.value = 'demo'; login(); });
  await p.waitForFunction(() => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === 'phogd2' && window.ME === D.me, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => go('cgay')); await p.waitForSelector('#cgDs .cg-it', { timeout: 30000 });
  const ra = {};
  for (const k of Object.keys(BO)) {
    await p.evaluate(() => { CG.sua = null; cgMo('RETRO'); }); await p.waitForFunction(() => CG.bv && CG.bv.dong.ma === 'RETRO' && document.querySelector('#cgCt svg.cg-dung'), null, { timeout: 20000 });
    await p.evaluate(() => cgBatSua()); await p.waitForSelector('.cg-k5');
    for (const [m, v] of BO[k]) await p.evaluate(([m, v]) => { const x = document.querySelector('select[data-m="' + m + '"]'); x.value = v; cgChonMuc(x); }, [m, v]);
    ra[k] = await p.evaluate(() => { const t = CG.sua, ds = cgDoan(t), L = cgDai(t), rt = cgRenTT(t.chuoi.pin.ren) || [];
      return { ten: CG.bv.dong.ten, t: t, L: L, ds: ds.map(s => ({ k: s.k, x0: s.x0, x1: s.x1, d0: s.d0, d1: s.d1, vl: s.vl })), xJoint: ds.xJoint, xOng: ds.xOng, tong: ds.tong,
        kim: cgKim(t.ngon), pilot: cgPilot(t.ngon), loBac: cgLoBac(t), chim: cgChim(t), renSau: cgRenSau(t.ngon), hinhPin: rt[10] || 'ren', tenRen: rt[1] || t.chuoi.pin.ren,
        kt: cgKiemTra(t, CG.bv.dong).filter(k => !/Lệch file SKU|khai trong Cấu hình/.test(k.t)).map(k => k.t) }; });
    console.log(k, ra[k].L, ra[k].kt);
  }
  fs.writeFileSync(S + '/so-do-3d.json', JSON.stringify(ra));
  console.log('loi', e); await b.close();
})();

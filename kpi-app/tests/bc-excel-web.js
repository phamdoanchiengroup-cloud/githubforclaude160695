// Kiểm thử nút "Tải Excel" của Báo cáo tháng (30/11) trên bản xem thử: XLSX_JS=<xlsx.full.min.js tải sẵn> node tests/bc-excel-web.js <xt.html>
// (không có XLSX_JS thì tải thư viện từ cdnjs). Dựng bản xem thử: xem tests/khvt-web.js
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const XT = process.argv[2], LIB = process.env.XLSX_JS;
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async (tk) => { const p = await (await b.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/fonts\.g|jsdelivr/, r => r.abort());
    if (LIB) await p.route(/cdnjs.*xlsx/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(LIB, 'utf8') }));
    await p.route(/cdnjs(?!.*xlsx)/, r => r.abort());
    await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(tk => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === tk, tk, { timeout: 60000 }); await p.waitForTimeout(800); return p; };
  const tai = async (p) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), p.click('#bc_excel')]);
    await p.waitForFunction(() => window.__bcxWb, null, { timeout: 30000 });
    const wb = await p.evaluate(() => { const w = window.__bcxWb; window.__bcxWb = null; const so = {}; let soSo = 0, kpi = null;
      w.SheetNames.forEach(n => { const ws = w.Sheets[n]; Object.keys(ws).forEach(k => { if (k[0] !== '!' && ws[k].t === 'n') soSo++; }); });
      const n = w.SheetNames.find(x => /KPI công nhân/.test(x));
      if (n) { const r = XLSX.utils.sheet_to_json(w.Sheets[n], { header: 1 }); kpi = { dong: r.length, dau: r.find(x => x.length > 4) }; }
      const ng = w.Sheets['Thống kê nghỉ']; return { ten: w.SheetNames, soSo, kpi, nghi: ng ? XLSX.utils.sheet_to_json(ng, { header: 1 }).map(x => x[0]).filter(Boolean).join(' / ').slice(0, 400) : '' }; });
    return { file: d.suggestedFilename(), wb }; };
  const p = await vao('chienpham');
  await p.evaluate(() => go('kpi')); await p.waitForSelector('#bc_excel', { timeout: 60000 });
  ok(await p.evaluate(() => { const b = document.getElementById('bc_excel'); return b && b.previousElementSibling && /Xem/.test(b.previousElementSibling.textContent) && /Tải Excel/.test(b.textContent); }), 'chủ sở hữu: nút "Tải Excel" cạnh Tải PDF / Xem & in');
  let r = await tai(p);
  ok(/^Bao-cao-KPI-\d{4}-\d{2}-Toan-nha-may\.xlsx$/.test(r.file), 'toàn nhà máy: tên file .xlsx', r.file);
  ok(r.wb.ten.join('|') === 'KPI quản lý|KPI công nhân theo xưởng|Thống kê nghỉ', 'chỉ 3 trang: KPI quản lý · KPI công nhân theo xưởng · Thống kê nghỉ', r.wb.ten);
  ok(r.wb.nghi && /Vắng mặt/.test(r.wb.nghi) && /Người vắng/.test(r.wb.nghi), 'Thống kê nghỉ gộp vắng theo xưởng + người vắng nhiều nhất', r.wb.nghi);
  ok(r.wb.kpi && r.wb.kpi.dong > 20 && r.wb.soSo > 100, 'bảng KPI đầy đủ có dữ liệu, số là số thật (cộng được trong Excel)', { kpi: r.wb.kpi, soSo: r.wb.soSo });
  ok(await p.evaluate(() => { const a = bcxSo('1.234,5'), b = bcxSo('12,5%'), c = bcxSo('056'), d = bcxSo('–'); return a.v === 1234.5 && Math.abs(b.v - 0.125) < 1e-9 && c === null && d === null; }), 'đổi số kiểu Việt Nam: 1.234,5 → 1234.5; 12,5% → 12,5%; mã "056" giữ chữ');
  const mx = await p.evaluate(() => { const s = document.getElementById('bc_xuong'); const o = [...s.options].find(x => x.value); s.value = o.value; return o.textContent; });
  r = await tai(p);
  ok(/^Bao-cao-KPI-\d{4}-\d{2}-[A-Za-z0-9-]+\.xlsx$/.test(r.file) && !/Toan-nha-may/.test(r.file) && r.wb.ten.join('|') === 'KPI quản lý|KPI công nhân theo xưởng|Thống kê nghỉ', 'chọn 1 xưởng (' + mx + '): báo cáo riêng xưởng', { f: r.file, t: r.wb.ten });
  const t = await vao('tpdg');
  await t.evaluate(() => go('kpi')); await t.waitForSelector('#bc_excel', { timeout: 60000 });
  r = await tai(t);
  ok(r.wb.ten.join('|') === 'KPI quản lý|KPI công nhân theo xưởng|Thống kê nghỉ' && !/Toan-nha-may/.test(r.file), 'trưởng phòng: tải được báo cáo xưởng mình', { f: r.file, t: r.wb.ten });
  ok(!e.length, 'không lỗi JavaScript', e);
  console.log(`\n${dat}/${dat + hong} đạt`); await b.close(); process.exit(hong ? 1 : 0);
})();

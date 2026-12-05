// Kiểm thử 05/12 tối: tài khoản Bán hàng (BH) xem tab Hàng lẻ + POD – CHỈ XEM + tra cứu. node tests/hang-le-bh-web.js <xt.html> [thư mục ảnh]
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const XT = process.argv[2], ANH = process.argv[3], TK = process.env.TK_BH || 'c163';
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async (tk, w) => { const p = await (await b.newContext({ viewport: { width: w || 1280, height: 860 } })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/fonts\.g|jsdelivr|cdnjs/, r => r.abort());
    await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(() => document.getElementById('app').style.display === 'block' && window.ME && ME.vaiTro, null, { timeout: 60000 }); await p.waitForTimeout(800); return p; };
  const p = await vao(TK);
  const tabs = await p.evaluate(() => ({ vt: ME.vaiTro, ds: dsTabHienCo().map(t => t[0]) }));
  ok(tabs.vt === 'BH' && tabs.ds.includes('hl') && tabs.ds.includes('bh'), 'Bán hàng thấy Order-Flow + Hàng lẻ + POD', tabs);
  ok(tabs.ds.length === 2, 'Bán hàng chỉ có 2 tab', tabs);
  await p.evaluate(() => go('hl')); await p.waitForFunction(() => window.HL && HL.d && (HL.d.ds || HL.d.loi), null, { timeout: 90000 });
  let s = await p.evaluate(() => ({ loi: HL.d.loi, xem: HL.d.xem, n: (HL.d.ds || []).length, nguoi: (HL.d.ds || []).some(x => 'nguoi' in x || 'dong' in x), url: HL.d.url,
    nut: [...document.querySelectorAll('#main button')].map(x => x.textContent.trim()).filter(t => /Quét|In tem|Giao nhận|Kiểm tra|quét thay|Nhận|Gửi khách|Hỏng/.test(t)),
    chiXem: /chỉ xem/.test(document.querySelector('#main .ptitle').textContent), tim: !!document.querySelector('.hl-tim'), cb: document.querySelectorAll('#main input[type=checkbox]').length }));
  ok(!s.loi && s.xem && s.n > 50, 'máy chủ trả dữ liệu chế độ chỉ xem', s);
  ok(!s.nguoi && !s.url, 'bản Bán hàng không có tên người quét / số dòng Sheet / link', s);
  ok(s.chiXem && s.tim && !s.nut.length, 'nhãn "chỉ xem", có ô tìm, KHÔNG có nút quét / in / biên bản / sửa', s);
  // tab kênh hiện mọi cây của kênh, mở card -> dòng là nút xem (không có ô tích)
  s = await p.evaluate(() => { const n = HL.d.ds.filter(x => hlKenhCua(x) === HL.kenh).length; document.querySelector('.hl-cdau').click(); return { n, hien: hlLoc().length, cb: document.querySelectorAll('#hlDs input[type=checkbox]').length, dong: document.querySelectorAll('#hlDs button.hl-dong').length, tac: document.querySelectorAll('.hl-tac').length, tt: (document.querySelector('#hlDs button.hl-dong') || {}).textContent || '' }; });
  ok(s.n === s.hien && s.dong > 0 && !s.cb && !s.tac, 'tab kênh = mọi cây của kênh; dòng chỉ xem, không ô tích, không nút thao tác', s);
  ok(/Chưa in|Đã in UV|Đang hoàn thiện|Đóng gói đã nhận|Đã gửi khách|Làm lại/.test(s.tt), 'mỗi dòng ghi rõ trạng thái', s.tt);
  // 07/12: cây đang ở Hoàn thiện có dòng "Dự kiến Đóng gói nhận" = ngày HT quét nhận + 2
  s = await p.evaluate(() => { const z = HL.d.ds.find(y => y.st === 'HT' && !y.lai); if (!z) return { khongHT: 1 };
    const quet = Object.assign({}, z, { doan: 0, luc: '2026-12-05 10:00' }), cu = Object.assign({}, z, { doan: 0, luc: '2026-12-01 10:00' });
    return { sheet: /chưa tính được/.test(hlDongXem(z)), quet: hlDongXem(quet).match(/Dự kiến Đóng gói nhận: [^<]*/)[0], cu: hlDongXem(cu).match(/Dự kiến Đóng gói nhận: [^<]*/)[0],
      khac: HL.d.ds.filter(y => y.st !== 'HT').slice(0, 40).some(y => /Dự kiến Đóng gói/.test(hlDongXem(y))) }; });
  ok(!s.khongHT && s.sheet && /07\/12 \(hôm nay\)/.test(s.quet) && /03\/12 \(đã quá dự kiến\)/.test(s.cu) && !s.khac, 'Đang Hoàn thiện: hiện "Dự kiến Đóng gói nhận" = ngày HT nhận + 2 (quá hạn tô đỏ); chưa quét thì ghi rõ chưa tính được; trạng thái khác không hiện', s);
  // tra cứu theo mã đơn
  const ma = await p.evaluate(() => HL.d.ds[5].ma);
  s = await p.evaluate(ma => { const i = document.querySelector('.hl-tim'); i.value = ma; HL.q = ma; hlVeDs(); return { n: hlLoc().length, ok: hlLoc().every(x => String(x.ma + x.sku + x.ten).toUpperCase().includes(ma.toUpperCase())) }; }, ma);
  ok(s.n >= 1 && s.ok, 'tìm theo mã đơn ra đúng cây', { ma, s });
  // bấm dòng -> hộp thông tin + lịch sử, không tên người quét
  await p.evaluate(() => { HL.mo = {}; const c = document.querySelector('.hl-cdau'); if (c) c.click(); const d = document.querySelector('#hlDs button.hl-dong'); d.click(); });
  await p.waitForSelector('#hlXemN', { timeout: 20000 });
  s = await p.evaluate(() => document.getElementById('hlXemN').textContent);
  ok(/Trạng thái/.test(s), 'bấm dòng mở thông tin cây', s.slice(0, 200));
  if (ANH) await p.screenshot({ path: ANH + '/hl-bh-xem.png' });
  await p.evaluate(() => document.getElementById('hlXemN').remove());
  // MÁY CHỦ chặn mọi thao tác ghi của Bán hàng
  const goi = (fn, args) => p.evaluate(([fn, args]) => new Promise(r => { google.script.run.withSuccessHandler(x => r(x)).withFailureHandler(x => r({ ok: false, msg: String(x && x.message || x) }))[fn].apply(null, [TOKEN].concat(args)); }), [fn, args]);
  const id = await p.evaluate(() => HL.d.ds.find(x => x.st === 'CHO').id);
  for (const [fn, args] of [['hlQuet', [[id], 'NHAN', { bp: 'UV' }]], ['hlQuet', [[id], 'GUI', {}]], ['hlThayLay', []], ['hlThayLuu', ['C001', 'UV']], ['hlKiemTraGhi', []], ['hlNhatKy', ['2026-12-01', '2026-12-07']]]) {
    const r = await goi(fn, args); ok(r && r.ok === false, 'máy chủ chặn ' + fn + ' với Bán hàng', r);
  }
  const sau = await p.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(r).layHangLe(TOKEN)));
  ok(sau.ds.find(x => x.id === id).st === 'CHO', 'trạng thái cây không đổi sau các lần gọi bị chặn');
  // điện thoại
  const m = await vao(TK, 390); await m.evaluate(() => go('hl')); await m.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'điện thoại 390px không tràn ngang');
  if (ANH) await m.screenshot({ path: ANH + '/hl-bh-dt.png' });
  // người phụ trách vẫn quét được (không bị ảnh hưởng)
  const c = await vao('c191'); await c.evaluate(() => go('hl')); await c.waitForFunction(() => window.HL && HL.d && HL.d.ds, null, { timeout: 90000 });
  ok(await c.evaluate(() => !HL.d.xem && !!document.querySelector('[onclick="hlQuetMo()"]')), 'Linh (Đóng gói) vẫn có nút Quét');
  ok(!e.length, 'không lỗi JS', e);
  console.log(dat + ' đạt, ' + hong + ' hỏng'); await b.close(); process.exit(hong ? 1 : 0);
})();

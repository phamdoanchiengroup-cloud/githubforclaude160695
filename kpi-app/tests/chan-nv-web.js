// Kiểm thử 07/12: C077 (phogd2) bị chặn 5 tab + Đơn hàng chỉ xem; C019 (giamdoc) không đổi. node tests/chan-nv-web.js <xt.html>
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const XT = process.argv[2];
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async tk => { const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/fonts\.g|jsdelivr|cdnjs/, r => r.abort());
    await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(() => document.getElementById('app').style.display === 'block' && window.ME && ME.vaiTro, null, { timeout: 60000 }); await p.waitForTimeout(800); return p; };
  const goi = (p, fn, args) => p.evaluate(([fn, args]) => new Promise(r => { google.script.run.withSuccessHandler(x => r(typeof x === 'string' ? JSON.parse(x) : x)).withFailureHandler(x => r({ ok: false, msg: String(x && x.message || x) }))[fn].apply(null, [TOKEN].concat(args)); }), [fn, args]);
  const CHAN = ['nk', 'khvt', 'bgx', 'dx', 'ns'];
  const p = await vao('phogd2');
  let s = await p.evaluate(() => ({ ma: ME.maNV, ds: dsTabHienCo().map(t => t[0]), nav: [...document.querySelectorAll('#nav button[data-k],#botbar button[data-k]')].map(x => x.dataset.k) }));
  ok(s.ma === 'C077' && CHAN.every(k => !s.ds.includes(k) && !s.nav.includes(k)), 'C077 không thấy Nhật ký, KH vật tư, Bàn giao xưởng, Định mức, Nhân sự', s);
  ok(s.ds.includes('dh'), 'C077 vẫn thấy Đơn hàng', s.ds);
  s = await p.evaluate(() => { go('ns'); return tabHienTai; });
  ok(s === 'homnay', 'gõ thẳng go("ns") bị đưa về Việc hôm nay', s);
  const may = [['layBGX', ['2026-12-01', '2026-12-07']], ['taoBGX', [{}]], ['layMucDongGay', []], ['duyetTatCaDeXuat', []], ['luuNhanSu', [{}]], ['layNhanSuNgoaiSX', []], ['chotCa', [[]]], ['hoSoNhanVien', ['C001']],
    ['luuGhiChuDon', [{}]], ['luuUuTienDon', [{}]], ['luuBangDon', [{}]], ['luuCotPhuDon', [{ tab: 'x', dong: 5 }]], ['luuDonGiaoNhan', [{ tab: 'x', dong: 5 }]], ['luuHanRieng', [{}]]];
  for (const [fn, a] of may) { const r = await goi(p, fn, a); ok(r && r.ok === false && /không được dùng|chỉ được xem/.test(r.msg || ''), 'máy chủ chặn ' + fn, r); }
  const r1 = await goi(p, 'hoSoNhanVien', ['C077']); ok(!(r1 && /không được dùng/.test(r1.msg || '')), 'C077 vẫn xem hồ sơ của chính mình', r1);
  const d = await goi(p, 'layDonHangXuong', []);
  ok(d && d.q && !d.q.note && !d.q.uuGan && !(d.q.sua || []).length, 'Đơn hàng: quyền trả về chỉ xem (không Note, không ★, không sửa)', d && d.q);
  const g = await vao('giamdoc');
  s = await g.evaluate(() => dsTabHienCo().map(t => t[0]));
  ok(CHAN.every(k => s.includes(k)), 'Giám đốc C019 vẫn đủ 5 tab', s);
  const d2 = await goi(g, 'layDonHangXuong', []); ok(d2 && d2.q && !d2.q.chiXem && d2.q.note && d2.q.uuGan, 'Giám đốc vẫn ghi Note / gắn ★', d2 && d2.q);
  const b2 = await goi(g, 'layBGX', ['2026-12-01', '2026-12-07']); ok(b2 && !/không được dùng/.test(b2.msg || ''), 'Giám đốc vẫn mở Bàn giao xưởng', b2 && b2.msg);
  ok(!e.length, 'không lỗi trang', e);
  console.log(`\n${dat}/${dat + hong} đạt`); await b.close(); process.exit(hong ? 1 : 0);
})();

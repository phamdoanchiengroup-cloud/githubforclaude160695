// Kiểm thử tab Kế hoạch vật tư (29/11) trên bản xem thử: node tests/khvt-web.js <xt.html> [thư mục ảnh]
// Dựng bản xem thử: DATA=… DH=… OUT=xt.html GIO=2026-11-30T07:30:00+07:00 BO_HO_SO=1 TZ=Asia/Ho_Chi_Minh node tests/tao-ban-xem-thu.js
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const XT = process.argv[2], ANH = process.argv[3];
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async (tk, w) => { const p = await (await b.newContext({ viewport: { width: w || 1360, height: 900 } })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/cdnjs|fonts\.g|jsdelivr/, r => r.abort()); await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(tk => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === tk && window.ME === D.me, tk, { timeout: 60000 }); await p.waitForTimeout(800); return p; };
  const p = await vao('chienpham');
  ok(await p.evaluate(() => dsTabHienCo().some(t => t[0] === 'khvt') && !!document.querySelector('[data-k="khvt"]')), 'chủ sở hữu thấy tab Kế hoạch vật tư trong menu Sản xuất');
  await p.evaluate(() => go('khvt'));
  await p.waitForFunction(() => document.querySelector('main .khvt-bang') && KHVT.muc, null, { timeout: 90000 });
  let s = await p.evaluate(() => {
    const the = [...document.querySelectorAll('main .dh-the b')].map(x => x.textContent), sum = [...document.querySelectorAll('main .khvt-the > details > summary')].map(x => x.textContent);
    /* tự cộng lại "còn thiếu" chuôi từ dữ liệu để đối chiếu */
    let c = 0, n = 0, all = 0; DH.don.forEach(o => { const p = o.pl || {}; if (!(o.thieu > 0) || o.dung) return; if (KHVT_LOAI[p.loai]) all += o.thieu; if (p.loai === 'GAY' || p.loai === 'CHUOI') c += o.thieu; if (p.loai === 'GAY' || p.loai === 'NGON') n += o.thieu; });
    return { the, sum, c, n, all };
  });
  const so = t => Number(String(t).replace(/\D/g, ''));
  ok(so(s.the[0]) === s.all && s.all > 0, 'Cần làm: ô "còn thiếu" = tổng còn thiếu gậy / chuôi / ngọn / gậy 1 khúc của đơn đang mở', s);
  ok(s.sum.length === 6 && so(s.sum[0].split('·')[1]) === s.c && so(s.sum[1].split('·')[1]) === s.n, 'bảng Chuôi / Ngọn cộng đúng số cây (5 mục + theo dòng gậy)', s.sum);
  ok(await p.evaluate(() => KHVT_MUC.every(k => true) && khvtPhip('Mika 5 ly') === 'Mika 5/7' && khvtPhip('mika 7 ly') === 'Mika 5/7' && khvtPhip('Bakelite nâu') === 'Bakelite nâu'), 'phíp "Mika 5 ly" (bản cũ) hiện là Mika 5/7');
  ok(await p.evaluate(() => { const m = khvtM({ loai: 'GAY', kieu: 'PHA', dong: '_X_', chuoi: '', ngon: '', tip: '', ren: '' }), n = khvtM({ loai: 'GAY', kieu: 'NHAY', dong: '_X_' }), g = khvtM({ loai: 'GAY', kieu: 'DANH', dong: '_X_' });
    return m.phip === 'Bakelite dark navy' && g.phip === 'Mika 5/7' && n.nRen === 2 && g.nRen === 1 && m.sku.phip; }), 'mặc định khi chưa có cấu hình: phíp gậy phá Bakelite dark navy, gậy đánh Mika 5/7; gậy nhảy 3 khúc 2 bộ ren');
  ok(await p.evaluate(() => { KHVT.muc = Object.assign({}, KHVT.muc, { _Y_: { chuoi: 'Mix carbon/30.8/20.9/736/14.0-14.2', phip: 'Mika 5 ly' } }); const m = khvtM({ loai: 'GAY', kieu: 'DANH', dong: '_Y_', tip: '' }); delete KHVT.muc._Y_;
    return m.chuoi === 'Mix carbon/30.8/20.9/736/14.0-14.2' && m.phip === 'Mika 5/7' && !m.sku.chuoi && m.sku.tip && m.cau; }), 'dòng có Cấu hình gậy đã duyệt: dùng 5 mục của bản đó, mục trống mới lấy theo SKU');
  if (ANH) await p.waitForTimeout(2500), await p.screenshot({ path: ANH + '/khvt-can.png', fullPage: false });
  // Việc từng bộ phận
  await p.evaluate(() => { KHVT.v = 'xuong'; khvtVe(); });
  s = await p.evaluate(() => { const sum = [...document.querySelectorAll('main .khvt-the > details > summary')].map(x => x.textContent); const K = dhTinh(); return { sum, phoi: K.X.PHOICB.tong + K.X.PHOITHO.tong, n: DH_CHANG_THU.length }; });
  ok(s.sum.length === s.n && /Phôi/.test(s.sum[0]) && /Đóng gói/.test(s.sum[6]), 'Việc từng bộ phận: 7 bộ phận theo thứ tự Phôi → Đóng gói', s.sum);
  ok(await p.evaluate(() => { let t = 0; DH.don.forEach(o => { const p = o.pl || {}; if (!(o.thieu > 0) || o.dung || p.loai === 'PK') return; if (p.loai === 'GAY' || p.loai === 'GAY1K' || p.loai === 'CHUOI' || p.loai === 'NOI') t += dhCon(o, 'PHOI', dhChuoi(p.loai, 'chuoi')); if (p.loai === 'GAY' || p.loai === 'NGON') t += dhCon(o, 'PHOI', dhChuoi(p.loai, 'ngon')); });
    return Number(document.querySelector('main .khvt-the summary').textContent.split('còn ')[1].split('·')[0].replace(/\D/g, '')) === t; }), 'Phôi = chuôi + ngọn còn phải làm phôi (cùng công thức tab Đơn hàng)');
  if (ANH) await p.waitForTimeout(2500), await p.screenshot({ path: ANH + '/khvt-xuong.png' });
  // Theo tháng
  await p.evaluate(() => { KHVT.v = 'thang'; khvtVe(); });
  await p.waitForFunction(() => window.DHHT && !DHHTTai && document.querySelector('main .khvt-bang'), null, { timeout: 90000 });
  s = await p.evaluate(() => ({ ht: (DHHT.don || []).length, col: (DHHT.donC || []).length || Object.keys((DHHT.don || [])[0] || {}).length, th: [...document.querySelectorAll('main .khvt-bang th')].map(x => x.textContent), rows: document.querySelectorAll('main .khvt-bang tbody tr').length }));
  ok(s.ht > 0 && s.th.length === 10 && /TB/.test(s.th[8]) && s.rows > 1, 'Theo tháng: đọc tab HT, bảng 7 tháng + TB/tháng + xu hướng', s);
  for (const m of ['ngon', 'ren', 'phip', 'tip', 'dong']) { await p.evaluate(m => { KHVT.thMuc = m; khvtVe(); }, m); }
  await p.evaluate(() => { KHVT.th = 'xong'; KHVT.thMuc = 'chuoi'; khvtVe(); });
  ok(await p.evaluate(() => document.querySelectorAll('main .khvt-bang tbody tr').length > 1), 'Theo tháng: chuyển "Đã hoàn tất" + đủ 6 mục không lỗi');
  if (ANH) await p.waitForTimeout(2500), await p.screenshot({ path: ANH + '/khvt-thang.png' });
  // Hao hụt
  await p.evaluate(() => { KHVT.v = 'hao'; khvtVe(); });
  s = await p.evaluate(() => { let mo = 0; DH.don.forEach(o => Object.keys(o.hong || {}).forEach(k => { if (DH_CHANG_THU.indexOf(k) >= 0) mo += o.hong[k] || 0; })); return { mo, o: Number(document.querySelector('main .dh-the b').textContent.replace(/\D/g, '')), bang: document.querySelectorAll('main .khvt-the').length }; });
  ok(s.o === s.mo && s.bang === 3, 'Hao hụt: ô hỏng đơn đang mở = tổng cột HỎNG, 3 bảng (bộ phận · loại · tháng)', s);
  if (ANH) await p.waitForTimeout(2500), await p.screenshot({ path: ANH + '/khvt-hao.png' });
  // quyền: trưởng phòng thấy; công nhân không
  const t = await vao('tpdg');
  ok(await t.evaluate(() => dsTabHienCo().some(x => x[0] === 'khvt')), 'trưởng phòng (tpdg) thấy tab');
  await t.evaluate(() => go('khvt')); await t.waitForFunction(() => document.querySelector('main .khvt-bang'), null, { timeout: 90000 });
  ok(true, 'trưởng phòng mở được tab');
  const c = await vao('c191');
  ok(await c.evaluate(() => ME.vaiTro !== 'ADMIN' && ME.vaiTro !== 'TP' ? !dsTabHienCo().some(x => x[0] === 'khvt') : 'bỏ qua'), 'tài khoản không phải ADMIN / TP không có tab', await c.evaluate(() => ME.vaiTro));
  ok(await c.evaluate(() => Object.keys(TABS).filter(k => TABS[k].some(x => x[0] === 'khvt')).join() === 'ADMIN,TP'), 'chỉ vai trò ADMIN và TP có tab');
  // điện thoại không tràn ngang
  const d = await vao('chienpham', 390); await d.evaluate(() => go('khvt')); await d.waitForFunction(() => document.querySelector('main .khvt-bang'), null, { timeout: 90000 });
  ok(await d.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'điện thoại 390 px: trang không tràn ngang (bảng cuộn trong khung)');
  if (ANH) await d.waitForTimeout(2500), await d.screenshot({ path: ANH + '/khvt-dt.png' });
  ok(!e.length, 'không lỗi JavaScript', e);
  console.log(`\n${dat}/${dat + hong} đạt`); await b.close(); process.exit(hong ? 1 : 0);
})();

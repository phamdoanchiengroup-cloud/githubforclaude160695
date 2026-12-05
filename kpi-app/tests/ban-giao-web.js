// Kiểm thử 06/12: tab Bàn giao xưởng. XLSX_JS=<xlsx.full.min.js> node tests/ban-giao-web.js <xt.html> [thư mục ảnh]
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), XT = process.argv[2], ANH = process.argv[3];
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
(async () => {
  const b = await chromium.launch(); const e = [];
  const vao = async (tk, w) => { const p = await (await b.newContext({ viewport: { width: w || 1280, height: 860 } })).newPage(); p.on('pageerror', x => e.push(tk + ': ' + x.message));
    await p.route(/fonts\.g|jsdelivr/, r => r.abort());
    if (process.env.XLSX_JS) await p.route(/cdnjs.*xlsx/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(process.env.XLSX_JS, 'utf8') }));
    await p.route(/cdnjs(?!.*xlsx)/, r => r.abort());
    await p.goto('file://' + XT); await p.waitForSelector('#xtGoiY');
    await p.evaluate(tk => { l_tk.value = tk; l_mk.value = 'demo'; login(); }, tk);
    await p.waitForFunction(tk => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === tk, tk, { timeout: 60000 }); await p.waitForTimeout(500); return p; };
  const goi = (p, fn, args) => p.evaluate(([fn, args]) => new Promise(r => google.script.run.withSuccessHandler(r)[fn].apply(null, args)), [fn, args]);
  const tok = (p, tk) => p.evaluate(tk => new Promise(r => google.script.run.withSuccessHandler(x => r(x.token)).dangNhap(tk, 'demo')), tk);
  const p = await vao('tpht');
  ok(await p.evaluate(() => dsTabHienCo().some(t => t[0] === 'bgx')), 'TP Hoàn thiện thấy tab Bàn giao xưởng');
  await p.evaluate(() => go('bgx')); await p.waitForFunction(() => window.BGX && BGX.d, null, { timeout: 120000 });
  let s = await p.evaluate(() => ({ x: BGX.d.x, chu: BGX.d.chu, dm: BGX.d.dm.length, dealer: BGX.d.dm.filter(x => x.kenh.Dealer).length, kho: BGX.d.dm.filter(x => x.kenh.Kho).length, le: BGX.d.dm.some(x => Object.keys(x.kenh).some(k => /lẻ|POD/i.test(k))) }));
  ok(s.x === 'HT' && !s.chu && s.dm > 10 && s.dealer > 0 && s.kho > 0 && !s.le, 'danh mục mã SP từ đơn đang mở (Dealer / Kho…, không có hàng lẻ)', s);
  // phiếu Dealer HT → ĐG: bắt mã đơn
  const sp = await p.evaluate(() => { const x = BGX.d.dm.find(y => y.kenh.Dealer); return { ma: x.ma, ten: x.ten, don: x.kenh.Dealer[0] }; });
  await p.evaluate(() => { bgxMoPhieu(); });
  s = await p.evaluate(() => ({ tu: BGX.f.tu, den: BGX.f.den }));
  ok(s.tu === 'HT' && s.den === 'DG', 'lập phiếu: mặc định giao xưởng kế tiếp (Hoàn thiện → Đóng gói)', s);
  await p.evaluate(sp => { $('bgxKenh').value = 'Dealer'; bgxDoi(); const d = document.querySelector('#bgxF .bgxDong'); d.querySelector('.bm').value = sp.ma; d.querySelector('.bs').value = '12'; let sent = 0; const c = window.call; window.call = function () { sent++; return c.apply(this, arguments); }; bgxLuu(); window.__sent = sent; window.call = c; }, sp);
  ok(await p.evaluate(() => window.__sent === 0 && /mã đơn/.test($('toast').textContent)), 'Dealer – Hoàn thiện giao Đóng gói: thiếu mã đơn thì chưa cho lưu');
  ok(await p.evaluate(() => /mã đơn/.test(document.getElementById('bgxF').textContent)), 'form nhắc ghi mã đơn cho Dealer');
  await p.evaluate(sp => { bgxDocForm(); BGX.f.ds = [{ ma: sp.ma, ten: '', sl: '12', don: sp.don, gc: '' }, { ma: 'MA-LA-XYZ', ten: 'Hàng thử', sl: '3', don: sp.don, gc: '' }]; bgxFormVe(); bgxLuu(); }, sp);
  await p.waitForFunction(() => BGX.d.phieu.length === 1, null, { timeout: 30000 });
  s = await p.evaluate(() => { const f = BGX.d.phieu[0]; return { tt: f.tt, n: f.ds.length, la: f.ds.map(x => x.la), ten: f.ds[0].ten, txt: document.getElementById('main').textContent }; });
  ok(s.tt === 'CHO' && s.n === 2 && s.la[0] === 0 && s.la[1] === 1 && s.ten && /chờ bên kia nhận/.test(s.txt), 'lưu phiếu: chờ nhận, tự điền tên, gắn cờ mã lạ, hiện ở "đã giao – chờ bên kia nhận"', s);
  const id = await p.evaluate(() => BGX.d.phieu[0].id);
  // chính bên giao không xác nhận được
  s = await goi(p, 'nhanBGX', [await p.evaluate(() => TOKEN), id, { ok: true }]);
  ok(s && !s.ok, 'bên giao không tự xác nhận được phiếu của mình', s);
  // Đóng gói (tpdg) xác nhận thiếu 1
  const tDG = await tok(p, 'tpdg');
  s = await goi(p, 'layBGX', [tDG, '', '']);
  ok(s.ok && s.phieu.some(x => x.id === id && x.tt === 'CHO'), 'TP Đóng gói thấy phiếu chờ nhận');
  s = await goi(p, 'nhanBGX', [tDG, id, { ok: true, nhan: { 1: 11 }, gc: 'thiếu 1' }]);
  const ph = s.phieu.find(x => x.id === id);
  ok(s.ok && ph.tt === 'NHAN' && ph.ds[0].nhan === 11 && ph.ds[1].nhan === 3, 'Đóng gói xác nhận, sửa số thực nhận dòng 1 = 11', ph);
  s = await goi(p, 'nhanBGX', [tDG, id, { ok: true }]);
  ok(s && !s.ok, 'không xác nhận 2 lần', s);
  // các luật khác
  const tHT = await p.evaluate(() => TOKEN), hn = await p.evaluate(() => BGX.d.hn);
  const lui3 = await p.evaluate(hn => bgxLui(hn, 3), hn);
  s = await goi(p, 'taoBGX', [tHT, { loai: 'GIAO', ngay: lui3, tu: 'HT', den: 'DG', kenh: 'Kho', ds: [{ ma: 'A', sl: 1 }] }]);
  ok(!s.ok && /2 ngày/.test(s.msg), 'ngày phiếu lùi quá 2 ngày bị chặn', s);
  s = await goi(p, 'taoBGX', [tHT, { loai: 'GIAO', ngay: hn, tu: 'SON', den: 'INUV', kenh: 'Kho', ds: [{ ma: 'A', sl: 1 }] }]);
  ok(!s.ok && /xưởng của mình/.test(s.msg), 'TP không lập phiếu thay xưởng khác', s);
  s = await goi(p, 'taoBGX', [tHT, { loai: 'GIAO', ngay: hn, tu: 'HT', den: 'DG', kenh: 'Kho', ds: [{ ma: 'A', sl: 1.5 }] }]);
  ok(!s.ok, 'số lượng lẻ bị chặn', s);
  s = await goi(p, 'taoBGX', [tHT, { loai: 'HONG', ngay: hn, tu: 'HT', kenh: 'Kho', ds: [{ ma: sp.ma, sl: 2, gc: 'nứt sơn' }] }]);
  ok(s.ok && s.phieu.find(x => x.id === s.moi).tt === 'NHAN' && s.phieu.find(x => x.id === s.moi).den === 'PHE', 'phiếu Hỏng / phế ghi nhận ngay, không cần bên nhận');
  s = await goi(p, 'taoBGX', [tHT, { loai: 'TRA', ngay: hn, tu: 'HT', den: 'INUV', kenh: 'Kho', ds: [{ ma: sp.ma, sl: 4 }] }]);
  const idTra = s.moi; ok(s.ok && s.phieu.find(x => x.id === idTra).tt === 'CHO', 'phiếu Trả lại xưởng trước (Hoàn thiện → In UV) chờ In UV nhận');
  const tUV = await tok(p, 'tpinuv');
  s = await goi(p, 'nhanBGX', [tUV, idTra, { ok: false, gc: 'không phải lỗi in' }]);
  ok(s.ok && s.phieu.find(x => x.id === idTra).tt === 'TUCHOI', 'In UV từ chối phiếu trả (có lý do)');
  s = await goi(p, 'taoBGX', [tHT, { loai: 'GIAO', ngay: hn, tu: 'HT', den: 'DG', kenh: 'Kho', ds: [{ ma: sp.ma, sl: 5 }] }]);
  const idHuy = s.moi; s = await goi(p, 'nhanBGX', [tUV, idHuy, { huy: true }]);
  ok(!s.ok, 'người ngoài không hủy được phiếu', s);
  s = await goi(p, 'nhanBGX', [tHT, idHuy, { huy: true }]);
  ok(s.ok && s.phieu.find(x => x.id === idHuy).tt === 'HUY', 'người lập hủy phiếu còn chờ');
  // giao diện: chép phiếu gần nhất
  await p.evaluate(() => { bgxTai(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { bgxMoPhieu(); $('bgxKenh').value = 'Dealer'; bgxDoi(); bgxChep(); });
  ok(await p.evaluate(() => BGX.f.ds.length === 2 && BGX.f.ds[0].sl === '12'), 'chép phiếu gần nhất cùng loại / xưởng / kênh');
  if (ANH) await p.screenshot({ path: ANH + '/bgx-form.png' });
  await p.evaluate(() => $('bgxF').remove());
  // phiếu chờ > 24 giờ tô vàng
  ok(await p.evaluate(() => bgxTre({ tt: 'CHO', luc: '2026-12-01 08:00' }) && !bgxTre({ tt: 'NHAN', luc: '2026-12-01 08:00' })), 'phiếu chờ quá 24 giờ được đánh dấu');
  // biên bản / tổng hợp
  await p.evaluate(() => { bgxBCMo(); bgxBCLam('pdf'); }); await p.waitForFunction(() => window.__bgxHtml, null, { timeout: 30000 });
  s = await p.evaluate(sp => { const g = window.__bgxGom, ht = g.ton.HT[sp.ma], dg = g.ton.DG[sp.ma]; return { cap: g.cap.length, ht, dg, html: /BIÊN BẢN BÀN GIAO GIỮA CÁC XƯỞNG/.test(window.__bgxHtml) && /CHÊNH LỆCH TRONG KỲ/.test(window.__bgxHtml) && /BÊN NHẬN/.test(window.__bgxHtml) && !/Chủ sở hữu|Rhino/i.test(window.__bgxHtml), don: window.__bgxHtml.includes(sp.don) }; }, sp);
  ok(s.html && s.don && s.cap >= 2 && s.ht.ra === 12 && s.ht.hong === 2 && s.dg.vao === 11, 'PDF: biên bản theo cặp xưởng (Dealer có mã đơn) + chênh lệch: HT giao 12, hỏng 2; ĐG nhận 11 (trừ phiếu hủy / từ chối)', s);
  if (process.env.XLSX_JS) { await p.evaluate(() => bgxBCLam('xlsx')); await p.waitForFunction(() => window.__bgxWb, null, { timeout: 30000 });
    ok(await p.evaluate(() => __bgxWb.SheetNames.includes('Chenh lech xuong') && __bgxWb.SheetNames.length >= 3), 'Excel: mỗi cặp xưởng 1 trang tính + trang chênh lệch'); }
  if (ANH) { await p.evaluate(() => { const n = $('bgxBC'); if (n) n.remove(); }); await p.screenshot({ path: ANH + '/bgx.png', fullPage: true }); }
  // quyền
  const cn = await vao('c117');
  ok(await cn.evaluate(() => !dsTabHienCo().some(t => t[0] === 'bgx')), 'công nhân không thấy tab');
  s = await goi(cn, 'layBGX', [await cn.evaluate(() => TOKEN), '', '']);
  ok(!s.ok, 'máy chủ chặn công nhân', s);
  const c = await vao('chienpham'); await c.evaluate(() => go('bgx')); await c.waitForFunction(() => window.BGX && BGX.d, null, { timeout: 120000 });
  ok(await c.evaluate(() => BGX.d.chu && !BGX.d.x && !!$('bgxXem')), 'ban điều hành: xem mọi xưởng, có ô chọn xưởng');
  const dt = await vao('tpht', 390); await dt.evaluate(() => go('bgx')); await dt.waitForFunction(() => window.BGX && BGX.d, null, { timeout: 120000 });
  await dt.evaluate(() => bgxMoPhieu());
  ok(await dt.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'điện thoại 390 px: form không tràn ngang');
  if (ANH) await dt.screenshot({ path: ANH + '/bgx-dt.png' });
  ok(!e.length, 'không lỗi JS', e);
  await b.close(); console.log(`\n${dat} đạt, ${hong} hỏng`); process.exit(hong ? 1 : 0);
})();

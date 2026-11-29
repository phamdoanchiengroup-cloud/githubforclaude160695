const { chromium } = require('/opt/node22/lib/node_modules/playwright');
/**
 * 29/11 – Tiện ích TP / PP / chủ sở hữu (tests/tien-ich/): tìm nhanh, hỏi, ghim, giao ca, khen, chuỗi ngày đạt, tổng kết tuần,
 * hôm qua nhà máy, TV, gửi Zalo, vuốt + hoàn tác duyệt, xem như TP, email báo việc.
 *   F=<bản xem thử dựng với DATA + DH> [CHUP=<thư mục ảnh>] node kpi-app/tests/tien-ich-web.js
 */
const CHUP = process.env.CHUP;
let dem = 0, loi = 0; const ok = (d, t, c) => { dem++; if (d) console.log('  ✓ ' + t); else { loi++; console.log('  ✗ ' + t + (c !== undefined ? ' → ' + JSON.stringify(c).slice(0, 400) : '')); } };
const vao = async (b, tk, w) => { const ctx = await b.newContext({ viewport: { width: w || 1360, height: 900 }, timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: w < 700 }); const p = await ctx.newPage(); p.__loi = []; p.on('pageerror', x => p.__loi.push(x.message)); p.on('dialog', d => d.accept());
  await p.goto('file://' + process.env.F); await p.waitForSelector('#xtGoiY'); await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await p.evaluate(tk => { document.getElementById('l_tk').value = tk; document.getElementById('l_mk').value = 'demo'; login(); }, tk); await p.waitForSelector('#app', { state: 'visible', timeout: 60000 }); await p.waitForTimeout(1500); return p; };
const goi = (p, fn, a) => p.evaluate(([fn, a]) => new Promise(r => { google.script.run.withSuccessHandler(r).withFailureHandler(e => r({ ok: false, msg: 'LỖI: ' + (e && e.message || e) }))[fn].apply(null, [TOKEN].concat(a)); }), [fn, a]);
const choKhoi = p => p.waitForFunction(() => { const k = document.getElementById('tiKhoi'); return k && TI.d && /Chuỗi ngày đạt/.test(k.textContent); }, null, { timeout: 60000 });
(async () => {
  const b = await chromium.launch();
  console.log('— chủ sở hữu (máy tính)');
  let p = await vao(b, 'chienpham');
  if (!process.env.BO_CHU) {
  await p.evaluate(() => go('dash')); await choKhoi(p);
  let s = await p.evaluate(() => ({ x: TI.d.chuoi.x.length, hq: TI.d.homQua, hop: TI.d.chuoi.x.every(z => z.kl >= z.hq && z.dai >= z.chuoi && z.chuoi >= 0), bv: TI.d.baoViec }));
  ok(s.x >= 8 && s.hop && Array.isArray(s.hq) && s.hq.length >= 2 && s.bv === false, 'Tổng quan chủ sở hữu: khối tiện ích, chuỗi mọi xưởng (kỷ lục ≥ hôm qua, dài nhất ≥ hiện tại), Hôm qua nhà máy, email báo việc đang tắt', s);
  s = await p.evaluate(() => { const C = TI.d.chuoi, z = C.x.find(x => x.ma === 'DG'); const xu = window.__MAY_CHU.dhSanLuongXuong_(z.hqN, z.hqN); return [z.hq, Math.round(xu.DG.ngay[z.hqN] || 0)]; });
  ok(s[0] === s[1], 'chuỗi: số "hôm qua" của Đóng gói = sản lượng bước xuất trong nhật ký', s);
  // Ctrl+K
  await p.keyboard.press('Control+k'); await p.waitForSelector('#tiPalO');
  await p.fill('#tiPalO', 'nhan su'); await p.waitForTimeout(100);
  s = await p.evaluate(() => [...document.querySelectorAll('#tiPalKq .ti-it')].map(e => e.textContent));
  ok(s.some(t => /Nhân sự/.test(t)), 'Ctrl+K: gõ không dấu "nhan su" ra trang Nhân sự', s.slice(0, 4));
  await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => tabHienTai === 'ns' && !document.getElementById('tiPalNen')), 'Enter → mở trang, đóng ô tìm');
  // ghim
  await p.evaluate(() => tiPal()); await p.fill('#tiPalO', 'thong ke'); await p.waitForTimeout(100);
  await p.click('#tiPalKq .ti-it:has-text("Thống kê") .ti-pin'); await p.waitForTimeout(800);
  ok(await p.evaluate(() => TI.d.ghim.some(g => g.k === 'tk')), '📌 ghim trang Thống kê (lưu máy chủ)');
  await p.keyboard.press('Escape'); await p.evaluate(() => go('dash')); await choKhoi(p);
  ok(await p.evaluate(() => /📌 Thống kê/.test(document.getElementById('tiKhoi').textContent)), 'chip 📌 Thống kê ở đầu Tổng quan');
  // hỏi
  await p.evaluate(() => tiPal('Kho còn thiếu bao nhiêu')); await p.waitForTimeout(150);
  await p.click('#tiPalKq .ti-it:has-text("Hỏi:")'); await p.waitForFunction(() => /Kho: còn thiếu/.test((document.querySelector('#tiPalKq .ti-tl') || {}).textContent || ''), null, { timeout: 30000 });
  const tl = await p.evaluate(() => document.querySelector('#tiPalKq .ti-tl').textContent);
  ok(/Kho: còn thiếu [\d.]+ sp/.test(tl), 'hỏi "Kho còn thiếu bao nhiêu" → trả lời từ Sheet đơn', tl);
  s = await goi(p, 'layTraLoi', ['đơn trễ của dealer']);
  ok(s.ok && /Dealer: \d+ đơn trễ hạn/i.test(s.tl.join(' ')), 'hỏi "đơn trễ của dealer"', s);
  s = await goi(p, 'layTraLoi', ['xin chào']);
  ok(s.ok && !s.tl.length && s.goiY.length >= 3, 'câu không hiểu → gợi ý câu hỏi mẫu', s);
  await p.keyboard.press('Escape');
  // giao ca + khen
  await p.evaluate(() => tiGiaoCa()); await p.selectOption('#tiGcX', 'SON').catch(() => {}); await p.fill('#tiGc1', 'Máy phun 2 rò khí'); await p.fill('#tiGc3', 'Ưu tiên đơn Dealer');
  await p.click('.ti-hop button:has-text("Lưu giao ca")'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => (TI.d.giaoCa || []).some(r => r.vd === 'Máy phun 2 rò khí') && !document.getElementById('tiHop')), 'ghi giao ca → hiện trong khối Giao ca');
  const cn = await p.evaluate(() => { const tk = window.__MAY_CHU.doc_('TaiKhoan').find(r => String(r.TenDangNhap).toLowerCase() === 'c191'); return tk ? String(tk.MaNV) : ''; });
  await p.evaluate(ma => tiKhenHop(ma), cn); await p.fill('#tiKhLy', 'Làm thêm 30 cây giúp kịp đơn'); await p.click('.ti-hop button:has-text("Gửi lời khen")'); await p.waitForTimeout(1500);
  ok(await p.evaluate(ma => (TI.d.khen || []).some(k => k.ma === ma), cn), 'khen tại chỗ (chủ sở hữu khen ' + cn + ')');
  s = await goi(p, 'tiKhen', [await p.evaluate(() => ME.maNV), 'tự khen thử']);
  ok(!s.ok, 'không tự khen mình', s.msg);
  s = await goi(p, 'tiGhiGiaoCa', [{ xuong: 'SON', vanDe: '=HYPERLINK("x")' }]);
  ok(s.ok && (await p.evaluate(() => window.__MAY_CHU.doc_('GiaoCa').some(r => String(r.VanDe).indexOf("'=") === 0))), 'ghi Sheet chặn công thức (thêm dấu \')');
  // tổng kết tuần
  await p.evaluate(() => tiTuanHop()); await p.waitForSelector('#tiTuanThe');
  s = await p.evaluate(() => document.querySelectorAll('#tiTuanThe tbody tr').length);
  ok(s >= 8, 'Tổng kết tuần: mỗi xưởng 1 dòng', s);
  if (CHUP) await p.screenshot({ path: CHUP + '/tuan.png' });
  await p.evaluate(() => tiHopDong());
  if (CHUP) { await p.evaluate(() => { document.querySelectorAll('#tiKhoi details').forEach(d => d.open = true); }); await p.screenshot({ path: CHUP + '/tong-quan.png', fullPage: false }); }
  // TV
  await p.evaluate(() => tiTV()); await p.waitForFunction(() => document.querySelector('#tvThan h2'), null, { timeout: 30000 });
  s = await p.evaluate(() => { const a = document.querySelector('#tvThan h2').textContent; TV.i++; tiTVVe(); return [a, document.querySelector('#tvThan h2').textContent, document.querySelectorAll('#tvCham span').length]; });
  ok(s[2] >= 4 && s[0] !== s[1], '📺 TV: ≥ 4 trang tự xoay', s);
  await p.waitForFunction(() => TV.d && TV.d.tk, null, { timeout: 30000 });
  s = await p.evaluate(() => { clearInterval(TV.t); const n = document.querySelectorAll('#tvCham span').length, t = []; for (let i = 0; i < n; i++) { TV.i = i; tiTVVe(); t.push([...document.querySelectorAll('#tvThan h2')].map(h => h.textContent).join(' | ')); } return t; });
  ok(['Đi làm', 'Vắng tháng', 'Hiệu suất xưởng', 'Điểm KPI trung bình 4 phần', 'Xếp loại KPI', 'Vi phạm tháng'].every(k => s.some(t => t.includes(k))), '📺 TV (29/11): thêm màn từ Thống kê – đi làm hôm qua, vắng tháng, hiệu suất, điểm KPI 4 phần, xếp loại + tiến bộ, vi phạm', s);
  if (CHUP) await p.screenshot({ path: CHUP + '/tv.png' });
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.getElementById('tiTV')), 'Esc thoát TV');
  // xem như TP
  await p.evaluate(() => tiXemNhu('SON')); await p.waitForTimeout(1200);
  s = await p.evaluate(() => [ME.vaiTro, ME.laOwner, dsTabHienCo().some(t => t[0] === 'pq'), !!document.getElementById('tiXemNhu')]);
  ok(s[0] === 'TP' && !s[1] && !s[2] && s[3], '👁 Xem như TP Sơn: menu của TP (không có Tài khoản), dải báo đang xem', s);
  s = await p.evaluate(() => { let r = null; call('tiGhiGiaoCa', [{ vanDe: 'x' }], x => { r = x; }); return document.querySelector('#toast,.toast') ? document.querySelector('#toast,.toast').textContent : ''; });
  ok(/chỉ xem, không lưu/.test(s), 'đang xem như TP: bấm lưu bị chặn', s);
  await p.evaluate(() => tiXemNhuTat()); await p.waitForTimeout(800);
  ok(await p.evaluate(() => ME.laOwner && ME.vaiTro === 'ADMIN' && !document.getElementById('tiXemNhu')), 'Thoát → về lại chủ sở hữu');
  }
  const CN = await p.evaluate(() => { const nv = {}; window.__MAY_CHU.doc_('NhanSu').forEach(r => { nv[String(r.MaNV)] = r; });
    const t = window.__MAY_CHU.doc_('TaiKhoan').find(r => String(r.VaiTro).trim() === 'CN' && String(r.TrangThai).trim() === 'Đang dùng' && r.MaNV && nv[String(r.MaNV)] && String(nv[String(r.MaNV)].TrangThai || '').indexOf('Nghỉ') < 0);
    return t ? { tk: String(t.TenDangNhap), ma: String(t.MaNV) } : null; });
  s = CN ? await goi(p, 'tiKhen', [CN.ma, 'Giữ sạch khu vực đóng gói']) : { ok: false };
  ok(CN && s.ok, 'chủ sở hữu khen công nhân ' + (CN && CN.tk), s);
  // email báo việc
  s = await goi(p, 'tiBatBaoViec', [true]);
  ok(s.ok && s.bat, '🔔 bật email báo việc (chủ sở hữu)', s);
  s = await goi(p, 'tiBatBaoViec', [false]);
  ok(s.ok && !s.bat, 'tắt email báo việc');
  // gửi Zalo: chỉ kiểm có tạo được ảnh (thư viện ngoài có thể không tải được ở máy ảo)
  ok(await p.evaluate(() => typeof tiChupGui === 'function' && typeof tiGuiZalo === 'function'), '📤 có nút Gửi Zalo (chụp ảnh bằng html2canvas tải khi bấm)');
  ok(!p.__loi.length, 'không lỗi trang (chủ sở hữu)', p.__loi.slice(0, 3));
  await p.context().close();

  console.log('— trưởng phòng Đóng gói (điện thoại)');
  p = await vao(b, 'tpdg', 390);
  await p.evaluate(() => go('homnay')); await choKhoi(p);
  s = await p.evaluate(() => [TI.d.chuoi.x.map(z => z.ma), TI.d.homQua === undefined, ME.xuong]);
  ok(s[0].length === 1 && s[0][0] === s[2] && s[1], 'TP: chuỗi chỉ xưởng mình, không có "Hôm qua nhà máy"', s);
  s = await goi(p, 'tiKhen', [await p.evaluate(() => String(window.__MAY_CHU.doc_('NhanSu').find(x => String(x.MaXuong) !== String(ME.xuong) && String(x.TrangThai || '').indexOf('Nghỉ') < 0).MaNV)), 'thử khen người xưởng khác']);
  ok(!s.ok && /xưởng mình/.test(s.msg), 'TP không khen người xưởng khác', s.msg);
  s = await goi(p, 'tiBatBaoViec', [true]);
  ok(!s.ok, 'TP không bật được email báo việc của chủ sở hữu');
  ok(await p.evaluate(() => !!document.getElementById('tiNutTim')), 'điện thoại: có nút 🔍 nổi');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'điện thoại 390px: không tràn ngang');
  if (CHUP) await p.screenshot({ path: CHUP + '/tp-dien-thoai.png', fullPage: false });
  // vuốt duyệt + hoàn tác
  await p.evaluate(() => go('duyetsl')); await p.waitForTimeout(800);
  const coDuyet = await p.evaluate(() => !!document.querySelector('.sl-tick'));
  if (coDuyet) {
    await p.evaluate(() => { const c = document.querySelector('.sl-tick'); c.checked = true; slTick(); });
    await p.evaluate(() => duyetDaChonSL()); await p.waitForSelector('.ti-hoan');
    await p.click('.ti-hoan button'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.querySelector('.ti-hoan') && document.querySelectorAll('.sl-tick:checked').length === 1), 'bấm duyệt → 5 giây "Hoàn tác" → hoàn tác: chưa duyệt gì');
  } else console.log('  (không có dòng chờ duyệt trong dữ liệu – bỏ qua vuốt)');
  ok(!p.__loi.length, 'không lỗi trang (TP)', p.__loi.slice(0, 3));
  await p.context().close();

  console.log('— công nhân ' + (CN && CN.tk) + ' (điện thoại)');
  p = await vao(b, CN.tk, 390);
  await p.evaluate(ma => { const M = window.__MAY_CHU, nv = M.doc_('NhanSu').find(r => String(r.MaNV) === ma);   // máy chủ giả mới cho mỗi trang: ghi lời khen ngay trong trang này
    M.tiSheet_('LoiKhen', M.TI_KH_COT ? M.TI_KH_COT : ['Id','Luc','Ngay','Tk','NguoiKhen','MaNV','HoTen','MaXuong','LyDo']).appendRow(['KH1', M.homNayVN_() + ' 07:00', M.homNayVN_(), 'tpdg', 'TP Đóng gói', ma, nv.HoTen, String(nv.MaXuong), 'Giữ sạch khu vực đóng gói']);
    TI.d = null; const m = document.getElementById('main'); go(tabHienTai); }, CN.ma);
  await p.waitForTimeout(4000);
  s = await p.evaluate(() => [tabHienTai, document.getElementById('tiKhen') ? document.getElementById('tiKhen').textContent : '', !!document.getElementById('tiKhoi')]);
  ok(/Bạn được khen/.test(s[1]) && !s[2], 'công nhân: thấy "👏 Bạn được khen" ở trang đầu, không có khối quản lý', s);
  s = await goi(p, 'tiKhen', ['C056', 'thử']);
  ok(!s.ok, 'công nhân không gửi lời khen được');
  s = await goi(p, 'layTraLoi', ['kho còn thiếu']);
  ok(!s.ok, 'công nhân không hỏi số đơn hàng được');
  if (CHUP) await p.screenshot({ path: CHUP + '/cn.png' });
  ok(!p.__loi.length, 'không lỗi trang (CN)', p.__loi.slice(0, 3));
  await b.close(); console.log((loi ? '✗ ' : '✓ ') + (dem - loi) + '/' + dem + ' đạt'); process.exit(loi ? 1 : 0);
})();

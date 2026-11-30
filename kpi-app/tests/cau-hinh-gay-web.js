const { chromium } = require('/opt/node22/lib/node_modules/playwright');
/**
 * Kiểm tra tab "Cấu hình gậy" (08/11) trên bản xem thử: quyền 4 mã NV, bản vẽ tự vẽ, C077 sửa + lưu, C019 duyệt, PDF có dấu chìm.
 *   F=<bản xem thử .html> [LIB=<thư mục node_modules có jspdf + html2canvas>] [CHUP=<thư mục ảnh>] node tests/cau-hinh-gay-web.js
 */
const fs = require('fs'), path = require('path');
const F = 'file://' + process.env.F, CHUP = process.env.CHUP, LIB = process.env.LIB;
let dem = 0, loi = 0; const ok = (d, t, c) => { dem++; if (d) console.log('  ✓ ' + t); else { loi++; console.log('  ✗ ' + t + (c !== undefined ? ' → ' + JSON.stringify(c).slice(0, 300) : '')); } };
const vao = async (p, tk) => { await p.evaluate(t => { l_tk.value = t; l_mk.value = 'demo'; login(); }, tk);
  await p.waitForFunction(t => document.getElementById('app').style.display === 'block' && window.D && D.me && D.me.tk === t && window.ME === D.me, tk, { timeout: 60000 }); await p.waitForTimeout(1200); };
const ra = async p => { await p.waitForTimeout(300); };   // không gọi logout(): trang xem thử tải lại sẽ mất dữ liệu đã lưu – đăng nhập đè tài khoản khác
(async () => {
  const b = await chromium.launch();
  for (const [w, ten] of [[1360, 'máy tính'], [390, 'điện thoại']]) {
    console.log('— ' + ten);
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, timezoneId: 'Asia/Ho_Chi_Minh', acceptDownloads: true });
    const p = await ctx.newPage(); const e = []; p.on('pageerror', x => e.push(x.message));
    if (LIB) await p.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/(jspdf|html2canvas)\//, r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(/jspdf/.test(u) ? path.join(LIB, 'jspdf/dist/jspdf.umd.min.js') : path.join(LIB, 'html2canvas/dist/html2canvas.min.js'), 'utf8') }); });
    else await p.route(/cdnjs\.cloudflare\.com/, r => r.abort());
    await p.route(/fonts\.g|jsdelivr/, r => r.abort());
    await p.goto(F); await p.waitForSelector('#xtGoiY');
    // trưởng phòng: không thấy tab
    await vao(p, 'tpdg');
    ok(await p.evaluate(() => !ME.cg && !dsTabHienCo().some(t => t[0] === 'cgay') && !document.querySelector('#nav button[data-k="cgay"]')), 'trưởng phòng: không có tab Cấu hình gậy');
    await ra(p);
    // C077 (phogd2): sửa
    await vao(p, 'phogd2');
    ok(await p.evaluate(() => ME.cg === 'sua' && !!document.querySelector('#nav button[data-k="cgay"]')), 'C077: có tab, quyền sửa');
    ok(await p.evaluate(() => typeof cgVeTrang === 'undefined'), 'chưa mở tab: chưa tải bộ vẽ (Index nhẹ)');
    await p.evaluate(() => go('cgay')); await p.waitForSelector('#cgDs .cg-it', { timeout: 30000 });
    let s = await p.evaluate(() => ({ n: document.querySelectorAll('#cgDs .cg-it').length, nh: [...document.querySelectorAll('#cgDs .cg-nh span:first-child')].map(x => x.textContent), kieu: [...document.querySelectorAll('#cgDs .cg-nh2 b')].map(x => x.textContent), mat: !!document.querySelector('.cg-mat') }));
    ok(s.n > 40 && s.nh[0] === 'Gậy 2 khúc (đủ bộ)' && s.kieu[0] === 'Gậy đánh' && s.mat, 'danh sách nhóm theo loại → kiểu (đánh / nhảy / phá) → chất liệu, nhãn TÀI LIỆU MẬT', s);
    await p.evaluate(() => cgMo('RETRO')); await p.waitForSelector('#cgCt svg', { timeout: 20000 });
    s = await p.evaluate(() => ({ svg: document.querySelectorAll('#cgCt svg.cg-dung').length, mau: /chưa có thông số đo/.test(document.querySelector('#cgCt').textContent), kt: document.querySelector('#cgCt .cg-bao.vang, #cgCt .cg-bao.xanh, #cgCt .cg-bao.do') ? 1 : 0,
      tong: (document.querySelector('#cgCt').textContent.match(/1\.?492(,0)? mm/) || [''])[0], o5: !!document.querySelector('#cgCt .cg-o5'), bang: document.querySelectorAll('#cgCt .cg-bang tbody tr').length, nut: [...document.querySelectorAll('#cgCt .cg-nut button')].map(b => b.textContent) }));
    ok(s.svg === 5 && s.mau && s.tong && s.bang >= 14 && s.o5, 'Retro chưa đo: hiện mẫu theo bản vẽ nhà máy (29/11: "747" trong SKU = dài ngọn → ngọn 747 + tip 7 + pad 1,2, chuôi 736 = 1.491,2 mm; 30/11: Retro tip Time 3 Crystal → pad 2 lớp 2 mm = 1.492 mm), khung 5 mục, 5 hình dựng đứng (ngọn, chuôi, chi tiết A / C / D), bảng chi tiết', s);
    ok(s.nut.some(t => /Sửa thông số/.test(t)) && s.nut.some(t => /Tải PDF/.test(t)), 'C077 có nút Sửa thông số + Tải PDF', s.nut);
    // kiểm tra ghép mặc định: mẫu có bậc cap 31,75 / sleeve 31,2 → cảnh báo vàng
    const cb = await p.evaluate(() => { const x = document.querySelector('#cgCt').textContent; return { kt: [...document.querySelectorAll('#cgCt .cg-bao li')].map(l => l.textContent), co: ['Khối giữ pin Epoxy AB đen', 'Ống cân POM đen', 'ren 5/8-11', 'quả cân Đồng thau', 'Lõi Foam xanh nhạt', 'Lõi Foam xanh đậm', 'Cục nặng Sắt Ø12', 'Ren cắm bumper', 'ỐNG QUẢ CÂN'].filter(t => !x.includes(t)) }; });
    ok(!cb.co.length, 'chuôi carbon theo ảnh mặt cắt nhà máy (29/11): khối giữ pin epoxy AB đen, lõi foam 2 màu, cục nặng sắt Ø12 ở ranh foam, ống cân POM ren 5/8-11 + quả đồng, bumper ren', cb);
    // 09/11: gậy 3 khúc (bản vẽ nhà máy Nhảy 350-150 / Phá nhảy lùn 380-250): tên "(390-100)" → khúc trên 390 + đuôi rời 100
    for (const [ma, tren, duoi] of [['TKNHAY', 390, 100], ['EVOVAL', 350, 385]]) {
      await p.evaluate(m => cgMo(m), ma); await p.waitForFunction(m => CG.bv && CG.bv.dong.ma === m && document.querySelector('#cgCt svg.cg-dung'), ma, { timeout: 20000 });
      const k3 = await p.evaluate(() => { const x = document.querySelector('#cgCt').textContent; return { h5: [...document.querySelectorAll('#cgCt h5')].map(h => h.textContent), co: ['KHỚP GIỮA', 'KHÚC TRÊN', 'ĐUÔI RỜI', 'Pin nối', 'Ống ren khúc trên'].filter(t => !x.includes(t)), kt: [...document.querySelectorAll('#cgCt .cg-bao li')].map(l => l.textContent).filter(t => !/5 mục chính/.test(t)), tren: (x.match(/KHÚC TRÊN ([\d,]+)/) || [])[1], duoi: (x.match(/ĐUÔI RỜI ([\d,]+)/) || [])[1] }; });
      ok(k3.h5.includes('K · KHỚP GIỮA') && !k3.co.length && !k3.kt.length && k3.tren === tren + ',0' && k3.duoi === duoi + ',0', ma + ': gậy 3 khúc – khúc trên ' + tren + ' + đuôi rời ' + duoi + ', chi tiết K khớp giữa, không cảnh báo', k3);
    }
    // 09/11: file SKU – ghép mã vào dòng, điền sẵn mẫu, kiểm tra chéo
    await p.evaluate(() => cgMo('CBZ')); await p.waitForFunction(() => CG.bv && CG.bv.dong.ma === 'CBZ' && document.querySelector('#cgCt svg.cg-dung'), null, { timeout: 20000 });
    let sk = await p.evaluate(() => { const t = cgBanHien().dl, g = cgSkuGhep(), x = document.querySelector('#cgCt').textContent;
      const t2 = JSON.parse(JSON.stringify(t)); t2.ngon.tip.d = 13.2; t2.chuoi.vo.day = 1.5; const kt = cgKiemTra(t2, CG.bv.dong).map(k => k.t);
      return { n: (g.CBZ || []).length, tong: Object.values(g).reduce((a, v) => a + v.length, 0), tip: t.ngon.tip.d, vach: t.chuoi.vo.day, duoi: t.chuoi.sleeve.dCuoi, hop: /Mã SKU của dòng này \(5\)/.test(x), ds: !!document.querySelector('.cg-skuds'), kt }; });
    ok(sk.n === 5 && sk.tong >= 130 && sk.tip === 12.5 && sk.vach === 2 && sk.duoi === 31.3 && sk.hop && sk.ds, 'file SKU: ghép mã vào dòng (CBZ 5 mã), mẫu lấy Ø tip 12,5 · vách 2 · Ø đuôi 31,3, có khung "Mã SKU của dòng này"', sk);
    ok(sk.kt.some(t => /Lệch file SKU – Ø tip/.test(t)) && sk.kt.some(t => /Lệch file SKU – vách chuôi/.test(t)), 'số đo lệch file SKU → cảnh báo vàng', sk.kt);
    await p.evaluate(() => cgMo('RETRO')); await p.waitForFunction(() => CG.bv && CG.bv.dong.ma === 'RETRO' && document.querySelector('#cgCt svg.cg-dung'), null, { timeout: 20000 });
    ok(await p.evaluate(() => !/KHỚP GIỮA/.test(document.querySelector('#cgCt').textContent)), 'gậy đánh 2 khúc: không có khớp giữa');
    // sửa
    await p.evaluate(() => cgBatSua()); await p.waitForSelector('.cg-form');
    s = await p.evaluate(() => ({ o: document.querySelectorAll('.cg-ct .cg-o').length, vang: document.querySelectorAll('.cg-ct .cg-o.chua').length, m5: [...document.querySelectorAll('.cg-k5 select')].map(x => x.dataset.m + '=' + x.value), dong: !document.querySelector('details.cg-ct').open }));
    ok(s.o >= 60 && s.vang === s.o, 'chi tiết kỹ thuật ' + s.o + ' ô, tất cả vàng "chưa đo"', s);
    ok(s.m5.length === 8 && s.m5.includes('canC=') && s.m5.includes('ren=Radial (3/8-8)') && s.m5.includes('co=POM') && s.m5.includes('chuoi=') && s.dong, '29/11: 5 mục chính + cục nặng + cổ ngọn lên đầu (điền sẵn ren / cổ theo Cấu hình sản phẩm), ô đo chi tiết thu gọn', s.m5);
    // 29/11: chọn 5 mục → tự điền số đo + bản vẽ cổ ngọn / ren cái / cục nặng
    const chon = (k, v) => p.evaluate(([k, v]) => { const x = document.querySelector('select[data-m="' + k + '"]'); x.value = v; cgChonMuc(x); return document.querySelector('select[data-m="' + k + '"]').value; }, [k, v]);
    await chon('ngon', 'Full Carbon/COCO/12.5/21.5/747/đạn 17/POM'); await chon('ren', 'Uniloc'); await chon('chuoi', 'Mix carbon/30.8/20.9/736/14.0-14.2'); await chon('phip', 'Mika 5/7'); await chon('tip', 'Time 3 (Crystal)');
    s = await p.evaluate(() => { const t = CG.sua, x = document.querySelector('#cgCt').textContent; return { tip: t.ngon.tip.d, dai: t.ngon.ong.dai, pro: t.ngon.ong.proDai, can: [t.muc.can, t.ngon.can.vt], kim: t.ngon.insert.kieu, ins: t.ngon.insert.l, co: t.ngon.co.l, sl: t.chuoi.sleeve.dCuoi, pin: [t.chuoi.pin.ren, t.chuoi.pin.d], fer: t.ngon.ferrule.vl,
      hinh: ['Ren cái Đồng thau', 'Khối cổ POM', 'Bulong lục giác chìm', 'đạn cách cổ 170', 'Đoạn trên: côn đều (COCO)', 'Lỗ bậc đầu chuôi', 'Vai pin chìm 25'].filter(k => !x.includes(k)), thieu: /Chưa chọn đủ 5 mục/.test(x) }; });
    ok(s.tip === 12.5 && s.dai === 739 && s.pro === 370 && s.can[0] === '17' && s.can[1] === 170 && s.kim === 'Ren cái kim loại' && s.co >= s.ins && s.sl === 30.8 && s.pin[0] === 'Uniloc' && s.fer === 'Mika 5/7' && !s.hinh.length && !s.thieu,
      'chọn ngọn COCO đạn 17 + ren Uniloc + chuôi 30.8: tự điền Ø tip 12,5 · ống 739 · côn đều · đạn ở 170 mm · ren cái kim loại trong cổ POM · Ø đáy 30,8; bản vẽ có đủ chi tiết', s);
    await chon('ren', '3/8-10'); await chon('can', 'pom'); await chon('co', 'Bakelite');
    s = await p.evaluate(() => { const t = CG.sua, x = document.querySelector('#cgCt').textContent; return { kim: t.ngon.insert.kieu, can: t.ngon.can.vt, coL: t.ngon.co.l, co: t.ngon.co.vl, tarô: /Ren tarô thẳng vào Bakelite 3\/8-10/.test(x), kt: [...document.querySelectorAll('#cgCt .cg-bao li')].map(l => l.textContent).filter(t => /ren cái|Cục nặng/i.test(t)) }; });
    ok(s.kim === 'Tarô thẳng vào cổ ngọn' && s.can === s.coL && s.co === 'Bakelite' && s.tarô && !s.kt.length, 'đổi ren 3/8-10 → tarô thẳng vào cổ Bakelite (không ren cái kim loại), đạn gắn sau khối cổ', s);
    // 30/11 (chủ dự án): phíp Mika 3/7, cổ Epoxy AB, cục nặng chuôi có / không, tip Time 1/2/4 Crystal, Time 9 xanh 2 đen, crystal / clear = pad 2 lớp
    s = await p.evaluate(() => ({ phip: cgDm('phip').map(x => x.ma), tip: cgDm('tip').map(x => x.ma), co: [...document.querySelectorAll('select[data-m="co"] option')].map(x => x.value), canC: [...document.querySelectorAll('select[data-m="canC"] option')].map(x => x.value) }));
    ok(s.phip.includes('Mika 3/7') && s.co.includes('Epoxy AB') && s.canC.join() === ',co,khong' && ['Time 1 Crystal', 'Time 2 Crystal', 'Time 4 Crystal', 'Time 9 xanh 2 đen'].every(x => s.tip.includes(x)) && !s.tip.includes('Time 9 xanh 1 đen'),
      'lựa chọn mới: Mika 3/7 · cổ Epoxy AB · cục nặng chuôi có / không · Time 1 / 2 / 4 Crystal · Time 9 xanh 2 đen', s);
    await chon('co', 'Epoxy AB'); await chon('phip', 'Mika 3/7'); await chon('canC', 'khong');
    s = await p.evaluate(() => ({ co: CG.sua.ngon.co.vl, fer: CG.sua.ngon.ferrule.vl, kc: CG.sua.chuoi.khoiCan.dai, o5: (d => { d.innerHTML = cgO5(CG.sua, 1); return d.textContent; })(document.createElement('div')) }));
    ok(s.co === 'Epoxy AB' && s.fer === 'Mika 3/7' && s.kc === 0 && /CỤC NẶNG CHUÔIKhông/.test(s.o5), 'chọn cổ Epoxy AB + phíp Mika 3/7 + không cục nặng chuôi → khối đối trọng 0, khung 5 mục ghi "Không"', s);
    await chon('canC', 'co');
    ok(await p.evaluate(() => CG.sua.chuoi.khoiCan.dai === 70 && CG.sua.chuoi.khoiCan.vt > 0), 'có cục nặng chuôi → khối đối trọng 70 mm');
    await chon('tip', 'Time 2 Crystal');
    s = await p.evaluate(() => { const n = CG.sua.ngon, ds = cgDoan(CG.sua); return { h: n.pad.h, vl: n.pad.vl, tip: n.tip.vl, lop: ds.filter(z => /^pad/.test(z.k)).map(z => z.k + ':' + (z.x1 - z.x0)), tim: cgTim(ds, 'pad').x1 - cgTim(ds, 'pad').x0, x: document.querySelector('#cgCt').textContent.includes('Pad 2 lớp') || /2 lớp: đen 1 mm/.test(document.querySelector('#cgCt').textContent) }; });
    ok(s.h === 2 && /2 lớp: đen 1 mm \+ trong suốt 1 mm/.test(s.vl) && s.tip === 'Da thuộc' && s.lop.join() === 'pad:1,pad2:1' && s.tim === 2 && s.x, 'tip Crystal = pad 2 lớp: pad đen 1 mm + pad trong suốt 1 mm (bản vẽ 2 lớp, đo pad 2 mm)', s);
    await chon('tip', 'Kamui');
    ok(await p.evaluate(() => CG.sua.ngon.pad.h === 1.2 && CG.sua.ngon.pad.vl === 'Sợi đen' && CG.sua.ngon.tip.vl === 'Kamui' && cgDoan(CG.sua).filter(z => z.k === 'pad2').length === 0), 'đổi sang tip thường (Kamui) → pad trở lại 1 lớp');
    await chon('tip', 'Time 3 (Crystal)'); await chon('phip', 'Mika 5/7'); await chon('co', 'Bakelite');
    await p.evaluate(() => { const i = document.querySelector('.cg-o input[data-p="ngon.insert.kieu"]'); i.value = 'Tarô thẳng vào cổ ngọn'; cgDoiO(i); });
    await chon('ren', '5/16-18');
    s = await p.evaluate(() => [...document.querySelectorAll('#cgCt .cg-bao li')].map(l => l.textContent).filter(t => /REN CÁI KIM LOẠI/.test(t)));
    ok(s.length === 1, 'ren 5/16-18 mà để tarô thẳng (ô đã đo) → ⛔ cần ren cái kim loại', s);
    await p.evaluate(() => { const i = document.querySelector('.cg-o input[data-p="ngon.insert.kieu"]'); i.value = 'Ren cái kim loại'; cgDoiO(i); });
    for (const [k, v] of [['ren', 'Radial (3/8-8)'], ['can', 'khong']]) await chon(k, v);
    const svg0 = await p.evaluate(() => document.querySelector('#cgCt .cg-giay svg').outerHTML.length);
    await p.evaluate(() => { const i = document.querySelector('.cg-o input[data-p="chuoi.collar.d"]'); i.value = '21.2'; cgDoiO(i); });
    s = await p.evaluate(() => ({ da: document.querySelector('.cg-o input[data-p="chuoi.collar.d"]').closest('.cg-o').className, loi: /Collar ngọn Ø21,5 khác collar chuôi Ø21,2/.test(document.querySelector('#cgCt').textContent), kt: [...document.querySelectorAll('#cgCt .cg-bao li')].map(l => l.textContent), sai: document.querySelectorAll('.cg-o.sai').length }));
    ok(/da/.test(s.da) && s.loi && s.sai >= 2, 'nhập collar chuôi 21,2: ô xanh "đã đo", báo ⛔ lệch joint, tô đỏ 2 ô liên quan', s);
    await p.evaluate(() => { const i = document.querySelector('.cg-o input[data-p="chuoi.collar.d"]'); i.value = '21.5'; cgDoiO(i); const j = document.querySelector('.cg-o input[data-p="chuoi.pin.tho"]'); j.value = '19'; cgDoiO(j); cgXacNhan('ngon.tip.d'); });
    s = await p.evaluate(() => ({ loi: /Collar ngọn Ø21,5 khác/.test(document.querySelector('#cgCt').textContent), tip: document.querySelector('.cg-o input[data-p="ngon.tip.d"]').closest('.cg-o').className, pin: /thò 19/.test(document.querySelector('#cgCt').innerHTML) }));
    ok(!s.loi && /da/.test(s.tip) && s.pin, 'sửa lại 21,5 (Ø cổ theo mã ngọn) hết lỗi; ✓ xác nhận số mẫu; bản vẽ cập nhật (pin thò 19)', s);
    p.on('dialog', d => d.accept());
    await p.evaluate(() => { document.getElementById('cgGhiChu').value = 'đo 3 cây mẫu'; cgLuu(); });
    await p.waitForFunction(() => CG.bv && CG.bv.choDuyet, null, { timeout: 20000 });
    s = await p.evaluate(() => ({ cho: CG.bv.choDuyet.tt.pb, chip: (document.querySelector('#cgDs .cg-it.on .cg-chip') || {}).textContent, xem: /Bản chờ duyệt v1/.test(document.querySelector('#cgCt').textContent), daDo: Object.keys(CG.bv.choDuyet.dl.daDo || {}).length, muc: CG.bv.choDuyet.dl.muc, can: CG.bv.choDuyet.dl.ngon.can }));
    ok(s.cho === 1 && s.chip === 'Chờ duyệt' && s.xem && s.daDo >= 3 && s.muc && s.muc.ren === 'Radial (3/8-8)' && s.muc.can === 'khong' && s.muc.phip === 'Mika 5/7' && s.can.vt === 0, 'lưu → bản chờ duyệt v1 (máy chủ giữ 5 mục + cục nặng), danh sách hiện "Chờ duyệt"', s);
    await ra(p);
    // C019 (giamdoc): duyệt
    await vao(p, 'giamdoc');
    ok(await p.evaluate(() => ME.cg === 'duyet'), 'C019: quyền duyệt');
    await p.evaluate(() => go('homnay')); await p.waitForTimeout(2500);
    ok(await p.evaluate(() => /Cấu hình gậy chờ bạn duyệt/.test(document.getElementById('main').textContent)), 'Việc hôm nay: "Cấu hình gậy chờ bạn duyệt"');
    await p.evaluate(() => go('cgay')); await p.waitForSelector('#cgDs .cg-it', { timeout: 30000 });
    await p.evaluate(() => cgMo('RETRO')); await p.waitForSelector('.cg-doi', { timeout: 20000 });
    s = await p.evaluate(() => ({ doi: [...document.querySelectorAll('.cg-doi tr')].map(t => t.textContent), sua: [...document.querySelectorAll('#cgCt .cg-nut button')].some(b => /Sửa thông số/.test(b.textContent)) }));
    ok(s.doi.some(t => /Pin thò/.test(t) && /35\.85/.test(t) && /19/.test(t)) && s.sua, 'C019 thấy bảng thay đổi (pin thò 35,85 theo bản vẽ Radial → 19), có cả nút Sửa (09/11)', s);
    if (CHUP) await p.screenshot({ path: path.join(CHUP, 'cg-duyet-' + w + '.png'), fullPage: false });
    await p.evaluate(() => cgDuyet(1)); await p.waitForFunction(() => CG.bv && CG.bv.hieuLuc, null, { timeout: 20000 });
    s = await p.evaluate(() => ({ pb: CG.bv.hieuLuc.tt.pb, chip: (document.querySelector('#cgDs .cg-it.on .cg-chip') || {}).textContent, mau: /chưa có thông số đo/.test(document.querySelector('#cgCt').textContent) }));
    ok(s.pb === 1 && s.chip === 'v1' && !s.mau, 'duyệt → v1 hiệu lực, đủ 5 mục, danh sách "v1"', s);
    // 29/11: danh mục bán thành phẩm – C019 thêm phíp mới (có hiệu lực ngay), ẩn 1 loại tip
    await p.evaluate(() => cgMoDm('phip')); await p.waitForSelector('#cgDmMa');
    s = await p.evaluate(() => ({ tab: [...document.querySelectorAll('.cg-dm-tab button')].map(b => b.textContent), n: document.querySelectorAll('.cg-dm tbody tr').length }));
    ok(s.tab.length === 5 && /Chuôi · 18/.test(s.tab[0]) && /Ngọn · 41/.test(s.tab[1]) && s.n === 5, 'trang Danh mục bán thành phẩm: 5 nhóm (chuôi 18 · ngọn 41 từ 2 file thông số), phíp mặc định 5 (Mika 5/7, Mika 3/7 + 3 loại bakelite)', s);
    await p.evaluate(() => { $('cgDmMa').value = 'Phíp thử 6 ly'; $('cgDmGhi').value = 'kiểm thử'; cgLuuDm($('cgDmMa').value, $('cgDmGhi').value, 0); });
    await p.waitForFunction(() => cgDm('phip').some(x => x.ma === 'Phíp thử 6 ly'), null, { timeout: 20000 });
    await p.evaluate(() => { CG.dmLoai = 'phip'; cgLuuDm('Bakelite nâu', '', 1); });
    await p.waitForFunction(() => !cgDm('phip').some(x => x.ma === 'Bakelite nâu'), null, { timeout: 20000 });
    ok(await p.evaluate(() => cgDm('phip').length === 5 && cgDm('phip', 1).some(x => x.ma === 'Bakelite nâu' && x.an)), 'C019 thêm "Phíp thử 6 ly" (có ngay) + ẩn "Bakelite nâu" (vẫn xem được ở mục đã ẩn)');
    await p.evaluate(() => { CG.dmLoai = 0; cgMo('RETRO'); }); await p.waitForSelector('#cgCt svg.cg-dung', { timeout: 20000 });
    // PDF
    if (LIB) {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.evaluate(() => cgTaiPdf())]);
      const f = await dl.path(), buf = fs.readFileSync(f), txt = buf.toString('latin1');
      ok(/^%PDF/.test(txt) && (txt.match(/\/Type\s*\/Page[^s]/g) || []).length === 2 && dl.suggestedFilename() === 'Cau-hinh-gay-RETRO-v1.pdf', 'tải PDF: 2 trang A4 dọc, tên Cau-hinh-gay-RETRO-v1.pdf (' + Math.round(buf.length / 1024) + ' KB)', dl.suggestedFilename());
      if (CHUP) fs.copyFileSync(f, path.join(CHUP, 'Cau-hinh-gay-RETRO-v1-' + w + '.pdf'));
    }
    if (CHUP) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: path.join(CHUP, 'cg-' + w + '.png'), fullPage: true }); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'không tràn ngang');
    await ra(p);
    // C067: chỉ xem
    await vao(p, 'chienpham');   // C056 chủ sở hữu: chỉ xem (C067 kiểm ở cau-hinh-gay.js – bản xem thử đổi tên đăng nhập kimloan)
    ok(await p.evaluate(() => ME.cg === 'duyet'), 'C056 (chủ sở hữu): sửa + duyệt (09/11)');
    await p.evaluate(() => go('cgay')); await p.waitForSelector('#cgDs .cg-it', { timeout: 30000 }); await p.evaluate(() => cgMo('RETRO')); await p.waitForSelector('#cgCt svg', { timeout: 20000 });
    s = await p.evaluate(() => [...document.querySelectorAll('#cgCt .cg-nut button')].map(b => b.textContent));
    ok(s.some(t => /Tải PDF/.test(t)) && s.some(t => /Sửa thông số/.test(t)), 'C056: có Tải PDF + Sửa thông số', s);
    ok(!e.length, 'không lỗi trang', e);
    await ctx.close();
  }
  await b.close();
  console.log('\n' + (dem - loi) + '/' + dem + ' đạt' + (loi ? ' – ' + loi + ' LỖI' : ''));
  process.exit(loi ? 1 : 0);
})();

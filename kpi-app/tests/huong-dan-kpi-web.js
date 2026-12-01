// Kiểm thử mục 61 (01/12): trang Cẩm nang + khung KPI quản lý ghi đúng công thức đang chạy. node tests/huong-dan-kpi-web.js <xt.html>
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
let dat = 0, hong = 0; const ok = (c, t, x) => { if (c) { dat++; console.log('✓', t); } else { hong++; console.log('✗', t, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(), e = [], p = await b.newPage(); p.on('pageerror', x => e.push(x.message));
  await p.route(/cdnjs|fonts\.g|jsdelivr/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForSelector('#xtGoiY');
  await p.evaluate(() => { l_tk.value = 'chienpham'; l_mk.value = 'demo'; login(); });
  await p.waitForFunction(() => window.ME && document.getElementById('app').style.display === 'block', null, { timeout: 60000 });
  const chu = vt => p.evaluate(vt => { const d = document.createElement('div'); d.innerHTML = camNangChiTiet(vt); return d.textContent; }, vt);
  const cn = await chu('CN'), tp = await chu('TP'), ad = await chu('ADMIN');
  const cu = /40%Sản lượng|30%Chất lượng|15%Tuân thủ|15%An toàn|SL×40|muộn −5\/ngày|≥ 95|Bắt đầu 100 điểm, trừ dần|trừ 2 điểm vận hành/;
  ok(!cu.test(cn) && !cu.test(tp) && !cu.test(ad), 'không còn trọng số / cách trừ cũ (40/30/15/15, S ≥ 95, vận hành −5/−2)', [cn.match(cu), tp.match(cu), ad.match(cu)]);
  ok(/70%Sản lượng/.test(cn) && /20%Chất lượng/.test(cn) && /5%Tuân thủ/.test(cn) && /5%An toàn/.test(cn) && /tối đa 150%/.test(cn), 'Cẩm nang công nhân: 70 / 20 / 5 / 5, trần 150%');
  ok(/thứ hạng trong xưởng/.test(cn) && /Thiếu công/.test(cn) && /−15\/ngày/.test(cn), 'Cẩm nang công nhân: xếp loại theo thứ hạng + chuyên cần theo chấm công');
  ok(/tối đa 130%/.test(tp) && /A\+ từ 90/.test(tp) && /0,5 lỗi điểm danh/.test(tp) && /trừ thêm 10 điểm/.test(tp), 'Cẩm nang trưởng phòng: trần 130%, ngưỡng loại, công thức Vận hành mới');
  ok(/SL×70 \+ CL×20 \+ TT×5 \+ AT×5/.test(ad) && /130%/.test(ad), 'Cẩm nang ban điều hành: công thức đúng');
  ok(!e.length, 'không lỗi JavaScript', e);
  console.log(`\n${dat}/${dat + hong} đạt`); await b.close(); process.exit(hong ? 1 : 0);
})();

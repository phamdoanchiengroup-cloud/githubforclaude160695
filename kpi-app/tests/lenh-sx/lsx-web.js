/* ===== LỆNH SẢN XUẤT (05/12/2026, chủ dự án) =====
   Tab Đơn hàng → ⋯ → "🧾 Lệnh sản xuất": chọn kênh (tiêu đề "LỆNH SẢN XUẤT · ĐƠN <KÊNH> THÁNG mm/yyyy"), tích các mã đơn muốn in → xem & in (Lưu thành PDF).
   Mẫu theo file "Lệnh sản xuất đơn Kho tháng 12" của chủ dự án; thêm SKU, PCS (gậy 2 · COMBOMAX 3 · ngọn / chuôi / nối 1 · phụ kiện 0), tiến độ từng bộ phận lấy từ Sheet đơn.
   Quyền: ban điều hành (vai ADMIN). Chỉ đọc DH đã tải – không ghi gì. */
var LSX={kenh:'KHO',chon:{},so:'',ngay:'',ky:'GIÁM ĐỐC SẢN XUẤT',ten:''};
function lsxCo(){ return !!(ME&&ME.vaiTro==='ADMIN'); }
function lsxPcs(o){ var t=String((o.ten||'')+' '+(o.sku||'')); if(/COMBOMAX|MAXBING/i.test(t)) return 3; var l=(o.pl||{}).loai; if(l==='PK') return 0; if(l==='GAY') return 2; if(l==='GAY1K'||l==='NGON'||l==='CHUOI'||l==='NOI') return 1; if(/GLOVE|CASE|WEIGHT ?BOLT/i.test(t)) return 0; return 2; }
function lsxKenhTen(k){ var d=(DH&&DH.kenhDs)||[]; for(var i=0;i<d.length;i++) if(d[i][0]===k) return d[i][1]; return k; }
function lsxDon(k){   /* gom dòng theo mã đơn của 1 kênh (ĐƠN ƯU TIÊN tính vào Kho) */
  var m={}, ds=[];
  ((DH&&DH.don)||[]).forEach(function(o){ if(dhTabK(o.tab)!==k||!(o.sl>0)) return; var ma=o.maDon||'(không mã)', g=m[ma];
    if(!g){ g=m[ma]={ma:ma,dong:[],sl:0,thieu:0,pcs:0,dl:''}; ds.push(g); }
    g.dong.push(o); g.sl+=o.sl; if(!o.dung){ g.thieu+=(o.thieu||0); g.pcs+=(o.thieu||0)*lsxPcs(o); } else g.dung=(g.dung||0)+(o.thieu||0);   /* dòng tạm dừng: không tính vào phải làm */ if(o.dl&&(!g.dl||o.dl<g.dl)) g.dl=o.dl; });
  ds.sort(function(a,b){ return (a.dl||'9999')<(b.dl||'9999')?-1:(a.dl||'9999')>(b.dl||'9999')?1:(a.ma<b.ma?-1:1); });
  return ds; }
function lsxNg(s){ return s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):''; }
function lsxMo(){
  if(!lsxCo()){ toast('Chỉ ban điều hành in lệnh sản xuất'); return; }
  if(!DH||DH.loi){ toast('Chưa đọc được Sheet đơn'); return; }
  if(!LSX.ngay) LSX.ngay=dhHomNay();
  var cu=document.getElementById('lsxNen'); if(cu) cu.remove();
  var n=document.createElement('div'); n.id='lsxNen'; n.setAttribute('role','dialog'); n.setAttribute('aria-label','In lệnh sản xuất');
  n.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(10,20,25,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px';
  n.onclick=function(e){ if(e.target===n) n.remove(); };
  document.body.appendChild(n); lsxVe(); }
function lsxVe(){
  var n=document.getElementById('lsxNen'); if(!n) return;
  var kd={}; ((DH&&DH.don)||[]).forEach(function(o){ if(o.sl>0) kd[dhTabK(o.tab)]=1; });
  var kenh=((DH&&DH.kenhDs)||[]).filter(function(x){ return kd[x[0]]; });
  if(!kd[LSX.kenh]&&kenh.length) LSX.kenh=kenh[0][0];
  var ds=lsxDon(LSX.kenh), soChon=ds.filter(function(g){ return LSX.chon[LSX.kenh+'|'+g.ma]; }).length;
  var h='<div class="card" style="max-width:760px;width:100%;margin:0;background:var(--panel,#fff)">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">🧾 In lệnh sản xuất</h3><button class="btn sm" type="button" onclick="document.getElementById(\'lsxNen\').remove()" aria-label="Đóng">✕</button></div>'+
    '<div class="row r3" style="margin-top:10px"><div><label>Kênh</label><select id="lsxKenh" onchange="LSX.kenh=this.value;lsxVe()">'+kenh.map(function(x){ return '<option value="'+esc(x[0])+'"'+(x[0]===LSX.kenh?' selected':'')+'>'+esc(x[1])+'</option>'; }).join('')+'</select></div>'+
    '<div><label>Số lệnh</label><input id="lsxSo" value="'+esc(LSX.so)+'" placeholder="để trống = ......" oninput="LSX.so=this.value"></div>'+
    '<div><label>Ngày ban hành</label><input id="lsxNgay" type="date" value="'+esc(LSX.ngay)+'" onchange="LSX.ngay=this.value"></div></div>'+
    '<div class="row r2"><div><label>Chức danh người ký</label><input value="'+esc(LSX.ky)+'" oninput="LSX.ky=this.value"></div><div><label>Họ tên người ký</label><input value="'+esc(LSX.ten)+'" placeholder="để trống = ký tay" oninput="LSX.ten=this.value"></div></div>'+
    '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 4px;gap:8px;flex-wrap:wrap"><b>Chọn đơn muốn in (<span id="lsxDem">'+soChon+'</span>/'+ds.length+')</b><span><button class="btn sm" type="button" onclick="lsxHet(1)">Chọn hết</button> <button class="btn sm" type="button" onclick="lsxHet(0)">Bỏ hết</button> <button class="btn sm" type="button" onclick="lsxHet(2)">Chỉ đơn còn thiếu</button></span></div>'+
    '<div class="tw" style="max-height:46vh;overflow:auto"><table class="tbl"><thead><tr><th></th><th>Mã đơn</th><th class="n">Số mã</th><th class="n">SL đặt</th><th class="n">Còn phải làm</th><th class="n">PCS</th><th>Deadline</th></tr></thead><tbody>'+
    (ds.length?ds.map(function(g,i){ var k=LSX.kenh+'|'+g.ma; return '<tr><td><input type="checkbox" id="lsxC'+i+'" data-k="'+esc(k)+'"'+(LSX.chon[k]?' checked':'')+' onchange="LSX.chon[this.dataset.k]=this.checked;lsxDem()" aria-label="Chọn đơn '+esc(g.ma)+'"></td><td><label for="lsxC'+i+'">'+esc(g.ma)+'</label></td><td class="n">'+g.dong.length+'</td><td class="n">'+qtSo(g.sl,0)+'</td><td class="n">'+qtSo(g.thieu,0)+'</td><td class="n">'+qtSo(g.pcs,0)+'</td><td>'+esc(lsxNg(g.dl))+'</td></tr>'; }).join(''):'<tr><td colspan="7">Kênh này chưa có đơn.</td></tr>')+
    '</tbody></table></div>'+
    '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn pri" type="button" id="lsxIn" onclick="lsxIn()">Xem &amp; in PDF</button></div>'+
    '<div class="note" style="margin-top:8px">Bản in lấy số từ Sheet đơn web vừa đọc ('+esc((DH&&DH.luc)||'')+'). Cột Tiến độ = số đã qua từng bộ phận ghi trong Sheet. Trong hộp in chọn "Lưu thành PDF".</div></div>';
  n.innerHTML=h; }
function lsxDem(){ var e=document.getElementById('lsxDem'); if(e) e.textContent=lsxDon(LSX.kenh).filter(function(g){ return LSX.chon[LSX.kenh+'|'+g.ma]; }).length; }   /* chỉ cập nhật số đếm – giữ vị trí cuộn, không vẽ lại */
function lsxHet(v){ lsxDon(LSX.kenh).forEach(function(g){ LSX.chon[LSX.kenh+'|'+g.ma]=v===2?g.thieu>0:!!v; }); lsxVe(); }
function lsxTienDo(o){
  var p=o.pl||{}, ch=p.loai==='GAY1K'?DH_CHUOI_CHANG.mot:p.loai==='NGON'?DH_CHUOI_CHANG.ngonLe:p.loai==='CHUOI'?DH_CHUOI_CHANG.chuoi:DH_CHANG_THU, r=[];
  (ch||DH_CHANG_THU).forEach(function(c){ var v=o.qua&&o.qua[c]; if(v!=null&&v!=='') r.push((DH_CHANG_TEN[c]||c).replace('Làm đầu / ','')+' '+v); });
  return r.length?r.join(' · '):(o.thieu>=o.sl?'Chưa vào sản xuất':''); }
function lsxHtml(ds){
  var E=function(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
  var so=function(v){ return Number(v||0).toLocaleString('vi-VN'); };
  var kn=lsxKenhTen(LSX.kenh), knH=kn.toUpperCase(), d=LSX.ngay||dhHomNay(), th=Number(d.slice(5,7)), nam=d.slice(0,4);
  var dau='<div class="dau"><div><b>CÔNG TY TNHH CARBON BILLIARDS</b><br>Khối Sản xuất</div><div style="text-align:center"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b style="font-weight:600">Độc lập – Tự do – Hạnh phúc</b></div></div>'+
    '<div class="so"><span>Số: '+E(LSX.so||'......../LSX-SX')+'</span><i>Ngày '+d.slice(8,10)+' tháng '+d.slice(5,7)+' năm '+nam+'</i></div>';
  var tSL=0,tTh=0,tP=0; ds.forEach(function(g){ tSL+=g.sl; tTh+=g.thieu; tP+=g.pcs; });
  var h='<div class="trang1">'+dau+'<h1>LỆNH SẢN XUẤT</h1><p class="ve">ĐƠN '+E(knH)+' THÁNG '+('0'+th).slice(-2)+'/'+nam+'</p>'+
    '<p><b>Kính gửi:</b> Thành viên Ban điều hành, giám sát, trưởng / phó bộ phận, nhân viên kho và toàn thể công nhân sản xuất.</p>'+
    '<p>Căn cứ đơn '+E(kn)+' đã tổng hợp ngày '+E(lsxNg(dhHomNay()))+', Khối Sản xuất ban hành lệnh sản xuất dưới đây để các bộ phận triển khai theo đúng mã hàng, số lượng và tiến độ từng đơn.</p>'+
    '<h2>TỔNG HỢP NHANH</h2><table><thead><tr><th>Đơn hàng</th><th>Deadline</th><th class="r">Số mã</th><th class="r">SL đặt</th><th class="r">Còn phải làm</th><th class="r">PCS còn phải làm</th></tr></thead>'+
    ds.map(function(g){ return '<tr><td>'+E(g.ma)+(g.dung?'<br><span class="sku">tạm dừng '+so(g.dung)+' sp – không tính</span>':'')+'</td><td>'+E(lsxNg(g.dl))+'</td><td class="r">'+g.dong.length+'</td><td class="r">'+so(g.sl)+'</td><td class="r">'+so(g.thieu)+'</td><td class="r">'+so(g.pcs)+'</td></tr>'; }).join('')+
    '<tr class="tong"><td>TỔNG CỘNG</td><td></td><td class="r">'+ds.reduce(function(a,g){return a+g.dong.length},0)+'</td><td class="r">'+so(tSL)+'</td><td class="r">'+so(tTh)+'</td><td class="r">'+so(tP)+'</td></tr></table>'+
    '<p class="nho">PCS = số chi tiết phải làm: 1 gậy (chuôi + ngọn) = 2 pcs · 1 COMBOMAX (gậy + nối) = 3 pcs · ngọn / chuôi / tay nối = 1 pc · phụ kiện = 0.</p>'+
    '<div class="ky"><div><b>Nơi nhận:</b><br>– Các bộ phận sản xuất, kho (để thực hiện);<br>– Phòng HC-NS, Kế toán (để theo dõi);<br>– Lưu: VP.</div><div class="kt"><b>'+E((LSX.ky||'').toUpperCase())+'</b><i>(Ký, ghi rõ họ tên)</i><b class="ten">'+E(LSX.ten)+'</b></div></div></div>';
  ds.forEach(function(g){
    h+='<div class="don"><h2>ĐƠN '+E(g.ma)+(g.dl?' — DEADLINE '+E(lsxNg(g.dl)):'')+' — '+so(g.sl)+' sản phẩm</h2><table><thead><tr><th style="width:5%">STT</th><th>SẢN PHẨM</th><th style="width:30%">TIẾN ĐỘ</th><th class="r" style="width:9%">SỐ LƯỢNG</th><th class="r" style="width:10%">CÒN PHẢI LÀM</th><th class="r" style="width:8%">PCS CÒN PHẢI LÀM</th></tr></thead>'+
      g.dong.map(function(o,i){ return '<tr><td class="c">'+(i+1)+'</td><td>'+E(o.ten)+(o.sku&&o.sku!==o.ten?'<br><span class="sku">'+E(o.sku)+'</span>':'')+(o.dung?' <span class="sku">(tạm dừng – không tính vào phải làm)</span>':'')+'</td><td class="td">'+E(lsxTienDo(o))+'</td><td class="r">'+so(o.sl)+'</td><td class="r">'+(o.dung?'('+so(o.thieu)+')':so(o.thieu))+'</td><td class="r">'+(o.dung?'–':so((o.thieu||0)*lsxPcs(o)))+'</td></tr>'; }).join('')+
      '<tr class="tong"><td></td><td>TỔNG SỐ LƯỢNG</td><td></td><td class="r">'+so(g.sl)+'</td><td class="r">'+so(g.thieu)+'</td><td class="r">'+so(g.pcs)+'</td></tr></table></div>'; });
  var css='@page{size:A4;margin:12mm 13mm 14mm 13mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"Be Vietnam Pro",Arial,sans-serif;font-size:10pt;color:#1d2a33;margin:0}'+
    '.dau{display:flex;justify-content:space-between;font-size:10pt;border-bottom:2px solid #0f4c5c;padding-bottom:6px}.dau b{color:#0f4c5c}.so{display:flex;justify-content:space-between;font-size:9.5pt;color:#5b6770;margin:6px 0}'+
    'h1{text-align:center;font-size:19pt;color:#0f4c5c;margin:16px 0 0;letter-spacing:1px}.ve{text-align:center;font-weight:700;font-size:12pt;margin:2px 0 12px}h2{font-size:11pt;color:#fff;background:#0f4c5c;padding:4px 9px;border-radius:4px;margin:14px 0 6px}'+
    'table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{border:1px solid #c9d1d7;padding:4px 6px;text-align:left;vertical-align:top}th{background:#e7eff1;color:#0f4c5c}td.r,th.r{text-align:right}td.c{text-align:center}tr{break-inside:avoid}'+
    'tr.tong td{font-weight:800;background:#fff3e0}.sku{font-size:8pt;color:#5b6770}.td{font-size:8.5pt;color:#33424c}.nho{font-size:8.5pt;color:#5b6770}'+
    '.ky{display:flex;justify-content:space-between;margin-top:22px;font-size:9.5pt}.kt{text-align:center;width:45%}.kt b{display:block}.kt i{display:block;color:#8a949c;margin-bottom:64px}.ten{font-size:11pt}'+
    '.trang1{break-after:page}.don{break-inside:auto}.don h2{break-after:avoid}';
  return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Lệnh sản xuất đơn '+E(kn)+' tháng '+th+'/'+nam+'</title><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap" rel="stylesheet"><style>'+css+'</style></head><body>'+h+'</body></html>'; }
function lsxIn(){
  var ds=lsxDon(LSX.kenh).filter(function(g){ return LSX.chon[LSX.kenh+'|'+g.ma]; });
  if(!ds.length){ toast('Chọn ít nhất 1 đơn'); return; }
  var html=lsxHtml(ds); window.__lsxHtml=html;
  var cu=document.getElementById('lsxFrame'); if(cu) cu.remove();
  var f=document.createElement('iframe'); f.id='lsxFrame'; f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  var dd=f.contentWindow.document; dd.open(); dd.write(html); dd.close();
  var inNgay=function(){ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){ var w=window.open('','_blank'); if(w){ w.document.write(html); w.document.close(); } } }, xong=false, chay=function(){ if(xong) return; xong=true; inNgay(); };
  setTimeout(function(){ try{ var fo=f.contentWindow.document.fonts; if(fo&&fo.ready){ fo.ready.then(chay); setTimeout(chay,4000); return; } }catch(e){} chay(); },300); }   /* chờ phông chữ tải xong (tối đa 4 giây) rồi mới in */

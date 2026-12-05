/* ===== 63. SẢN LƯỢNG ĐÓNG GÓI THEO PCS (06/12) – sổ riêng của TP Đóng gói Tuyết Anh (C069) + ban điều hành. Máy chủ: laySLDG / luuSLDG ===== */
var SLDG={d:null,thang:'',ngay:''}, SLDG_MUC=[['ngon','Ngọn',1],['chuoi','Chuôi',1],['noi','Nối',1],['gay','Gậy',2],['combo','Combo',3]];
function sldgCoXem(){ return !!(ME&&(ME.laOwner||String(ME.maNV||'').toUpperCase()==='C069')); }
function sldgSo(n){ return Number(n||0).toLocaleString('vi-VN'); }
function sldgNg(x){ return x.slice(8,10)+'/'+x.slice(5,7); }
function vSLDG(){
  if(!sldgCoXem()){ $('main').innerHTML='<div class="alert a-wn">Sổ này mở cho TP Đóng gói và ban điều hành.</div>'; return; }
  $('main').innerHTML='<div class="ptitle">Sản lượng Đóng gói</div><div class="pdesc">Đang tải…</div>';
  call('laySLDG',[SLDG.thang||''],sldgNhan);
}
function sldgNhan(r){
  if(tabHienTai!=='sldg') return;
  if(!r||!r.ok){ $('main').innerHTML='<div class="ptitle">Sản lượng Đóng gói</div><div class="alert a-bd">'+esc((r&&r.msg)||'Không tải được.')+'</div>'; return; }
  SLDG.d=r; SLDG.thang=r.thang; if(!SLDG.ngay||SLDG.ngay.slice(0,7)!==r.thang) SLDG.ngay=(r.hn.slice(0,7)===r.thang)?r.hn:(r.ds.length?r.ds[r.ds.length-1].ngay:r.thang+'-01');
  sldgVe();
}
function sldgThang(buoc){ var p=SLDG.thang.split('-'), d=new Date(Date.UTC(+p[0],+p[1]-1+buoc,1)); var t=d.toISOString().slice(0,7); if(t>SLDG.d.hn.slice(0,7)) return; SLDG.thang=t; SLDG.ngay=''; vSLDG(); }
function sldgVe(){
  var r=SLDG.d, theo={}; r.ds.forEach(function(x){ theo[x.ngay]=x; });
  var soNgay=r.ngayLam.length, dmThang=soNgay*r.dmNgay, tong=0; r.ds.forEach(function(x){ tong+=x.pcs; });
  var daQua=r.ngayLam.filter(function(n){ return n<=r.hn; }).length, dmDenNay=daQua*r.dmNgay;
  var pt=dmThang?Math.round(tong*1000/dmThang)/10:0, ptMoc=dmThang?Math.min(100,dmDenNay*100/dmThang):0;
  var homNay=theo[r.hn], cuoi=r.ds.length?r.ds[r.ds.length-1]:null, nhan=(r.hn.slice(0,7)===r.thang)?'Hôm nay':'Ngày cuối có số', ngayO=(r.hn.slice(0,7)===r.thang)?homNay:cuoi;
  var mau=tong>=dmDenNay?'#1e9e6a':'#d9822b';
  var h='<div class="ptitle">Sản lượng Đóng gói</div><div class="pdesc">Sổ riêng của bộ phận Đóng gói – tự nhập mỗi ngày. Quy đổi: ngọn / chuôi / nối = 1 pcs · gậy = 2 pcs · combo = 3 pcs. Định mức tháng = '+soNgay+' ngày làm việc × '+sldgSo(r.dmNgay)+' pcs.</div>';
  h+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><button class="btn sm" type="button" onclick="sldgThang(-1)" aria-label="Tháng trước">‹</button><b style="font-size:16px">Tháng '+r.thang.slice(5,7)+'/'+r.thang.slice(0,4)+'</b><button class="btn sm" type="button" onclick="sldgThang(1)" aria-label="Tháng sau"'+(r.thang>=r.hn.slice(0,7)?' disabled':'')+'>›</button></div>';
  /* ô tổng */
  var o=function(t,v,p){ return '<div class="card" style="flex:1 1 150px;margin:0;padding:12px 14px"><div style="font-size:12px;color:var(--ink3)">'+t+'</div><div style="font-size:24px;font-weight:800">'+v+'</div>'+(p?'<div style="font-size:12px;color:var(--ink3)">'+p+'</div>':'')+'</div>'; };
  h+='<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">'+o(nhan+(ngayO?' ('+sldgNg(ngayO.ngay)+')':''),ngayO?sldgSo(ngayO.pcs)+' pcs':'—',ngayO?Math.round(ngayO.pcs*100/r.dmNgay)+'% định mức ngày':'chưa nhập')+
    o('Lũy kế từ đầu tháng',sldgSo(tong)+' pcs',r.ds.length+' ngày có số · TB '+sldgSo(r.ds.length?Math.round(tong/r.ds.length):0)+' pcs/ngày')+o('Định mức tháng',sldgSo(dmThang)+' pcs',soNgay+' ngày × '+r.dmNgay)+'</div>';
  /* thanh % */
  h+='<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><b>Đạt '+pt.toLocaleString('vi-VN')+'% định mức tháng</b><span style="color:var(--ink3)">còn '+sldgSo(Math.max(0,dmThang-tong))+' pcs</span></div>'+
    '<div style="position:relative;height:18px;background:var(--panel2);border-radius:9px;overflow:hidden" role="progressbar" aria-valuenow="'+pt+'" aria-valuemin="0" aria-valuemax="100"><div style="height:100%;width:'+Math.min(100,pt)+'%;background:'+mau+';border-radius:9px"></div>'+
    (r.thang===r.hn.slice(0,7)?'<div title="Mốc định mức đến hôm nay" style="position:absolute;top:0;bottom:0;left:'+ptMoc+'%;width:2px;background:var(--ink)"></div>':'')+'</div>'+
    (r.thang===r.hn.slice(0,7)?'<div style="font-size:12px;color:var(--ink3);margin-top:6px">Vạch đen = mốc cần đạt đến hôm nay ('+daQua+' ngày × '+r.dmNgay+' = '+sldgSo(dmDenNay)+' pcs) · '+(tong>=dmDenNay?'<b style="color:#1e9e6a">đang vượt '+sldgSo(tong-dmDenNay)+' pcs</b>':'<b style="color:#d9822b">đang thiếu '+sldgSo(dmDenNay-tong)+' pcs</b>')+'</div>':'')+'</div>';
  /* nhập */
  var x=theo[SLDG.ngay]||{};
  h+='<div class="card" style="padding:14px"><h3>Nhập số đóng gói trong ngày</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">'+
    '<label style="font-size:12px">Ngày<br><input type="date" id="sldgNgay" value="'+esc(SLDG.ngay)+'" max="'+esc(r.hn)+'" onchange="SLDG.ngay=this.value;if(this.value.slice(0,7)!==SLDG.thang){SLDG.thang=this.value.slice(0,7);vSLDG();}else sldgVe()"></label>'+
    SLDG_MUC.map(function(m){ return '<label style="font-size:12px">'+m[1]+(m[2]>1?' <span style="color:var(--ink3)">×'+m[2]+'</span>':'')+'<br><input type="number" inputmode="numeric" min="0" step="1" id="sldg_'+m[0]+'" value="'+(x[m[0]]||'')+'" style="width:80px" oninput="sldgTinh()"></label>'; }).join('')+
    '<label style="font-size:12px;flex:1 1 160px">Ghi chú<br><input id="sldgGc" value="'+esc(x.gc||'')+'" maxlength="200" style="width:100%"></label></div>'+
    '<div style="display:flex;align-items:center;gap:10px;margin-top:10px"><b id="sldgPcs" style="font-size:18px"></b><button class="btn pri" type="button" onclick="sldgLuu()">Lưu ngày '+sldgNg(SLDG.ngay)+'</button>'+(x.ngay?'<span style="font-size:12px;color:var(--ink3)">Đã có số – lưu sẽ ghi đè'+(x.ai?' (lần trước: '+esc(x.ai)+')':'')+'</span>':'')+'</div></div>';
  /* biểu đồ */
  h+='<div class="card" style="padding:14px"><h3>Biến động pcs theo ngày <span>cột = pcs đóng gói · vạch đứt = định mức '+r.dmNgay+'/ngày</span></h3>'+sldgBieuDo(r,theo)+'</div>';
  /* bảng */
  var lk=0;
  h+='<div class="card" style="padding:14px"><h3>Chi tiết theo ngày</h3><div class="tw"><table><thead><tr><th>Ngày</th>'+SLDG_MUC.map(function(m){ return '<th style="text-align:right">'+m[1]+'</th>'; }).join('')+'<th style="text-align:right">Pcs</th><th style="text-align:right">% ĐM ngày</th><th style="text-align:right">Lũy kế</th><th>Ghi chú</th></tr></thead><tbody>'+
    (r.ds.length?r.ds.map(function(d){ lk+=d.pcs; return '<tr style="cursor:pointer" onclick="SLDG.ngay=\''+d.ngay+'\';sldgVe();window.scrollTo(0,0)"><td>'+sldgNg(d.ngay)+'</td>'+SLDG_MUC.map(function(m){ return '<td style="text-align:right">'+sldgSo(d[m[0]])+'</td>'; }).join('')+'<td style="text-align:right;font-weight:700">'+sldgSo(d.pcs)+'</td><td style="text-align:right;color:'+(d.pcs>=r.dmNgay?'#1e9e6a':'#d9822b')+'">'+Math.round(d.pcs*100/r.dmNgay)+'%</td><td style="text-align:right">'+sldgSo(lk)+'</td><td>'+esc(d.gc)+'</td></tr>'; }).join(''):'<tr><td colspan="10" style="color:var(--ink3)">Tháng này chưa có số.</td></tr>')+
    (r.ds.length?'<tr style="font-weight:700"><td>Tổng</td>'+SLDG_MUC.map(function(m){ var t=0; r.ds.forEach(function(d){ t+=d[m[0]]; }); return '<td style="text-align:right">'+sldgSo(t)+'</td>'; }).join('')+'<td style="text-align:right">'+sldgSo(tong)+'</td><td style="text-align:right">'+pt.toLocaleString('vi-VN')+'% tháng</td><td></td><td></td></tr>':'')+
    '</tbody></table></div><div style="margin-top:8px"><button class="btn sm" type="button" onclick="sldgCsv()">⬇ Tải Excel (CSV)</button></div></div>';
  $('main').innerHTML=h; sldgTinh();
}
function sldgBieuDo(r,theo){
  var ds=r.ngayLam.filter(function(n){ return n<=r.hn||theo[n]; }); r.ds.forEach(function(d){ if(ds.indexOf(d.ngay)<0) ds.push(d.ngay); }); ds.sort();
  if(!ds.length) return '<div style="color:var(--ink3);font-size:13px">Chưa có ngày làm việc nào trong tháng.</div>';
  var max=r.dmNgay*1.3; ds.forEach(function(n){ if(theo[n]&&theo[n].pcs>max) max=theo[n].pcs; });
  var W=Math.max(320,ds.length*26+40), H=200, L=38, B=24, cao=H-B-10, bw=Math.min(18,(W-L)/ds.length-6);
  var y=function(v){ return H-B-v/max*cao; };
  var s='<div style="overflow-x:auto"><svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Biểu đồ pcs đóng gói theo ngày" style="max-width:none;font-size:10px">';
  [0,0.5,1].forEach(function(f){ var v=Math.round(max*f/50)*50; s+='<line x1="'+L+'" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="currentColor" stroke-opacity=".12"/><text x="'+(L-4)+'" y="'+(y(v)+3)+'" text-anchor="end" fill="currentColor" fill-opacity=".6">'+v+'</text>'; });
  ds.forEach(function(n,i){ var d=theo[n], cx=L+8+i*((W-L-8)/ds.length), v=d?d.pcs:0;
    s+='<g><title>'+sldgNg(n)+': '+(d?sldgSo(v)+' pcs':'chưa nhập')+'</title>'+(d?'<rect x="'+cx+'" y="'+y(v)+'" width="'+bw+'" height="'+Math.max(1,H-B-y(v))+'" rx="3" fill="'+(v>=r.dmNgay?'#1e9e6a':'#d9822b')+'"/>':'<rect x="'+cx+'" y="'+(H-B-2)+'" width="'+bw+'" height="2" fill="currentColor" fill-opacity=".25"/>')+'</g>'+
      '<text x="'+(cx+bw/2)+'" y="'+(H-B+13)+'" text-anchor="middle" fill="currentColor" fill-opacity=".7">'+n.slice(8,10)+'</text>'; });
  s+='<line x1="'+L+'" x2="'+W+'" y1="'+y(r.dmNgay)+'" y2="'+y(r.dmNgay)+'" stroke="currentColor" stroke-dasharray="5 4" stroke-opacity=".8"/><text x="'+(W-4)+'" y="'+(y(r.dmNgay)-4)+'" text-anchor="end" fill="currentColor">'+r.dmNgay+'</text></svg></div>';
  return s;
}
function sldgTinh(){ var t=0; SLDG_MUC.forEach(function(m){ var e=document.getElementById('sldg_'+m[0]); t+=(Number(e&&e.value)||0)*m[2]; }); var b=document.getElementById('sldgPcs'); if(b) b.textContent='= '+sldgSo(t)+' pcs'; }
function sldgLuu(){
  var o={gc:($('sldgGc')||{}).value||''}, loi='';
  SLDG_MUC.forEach(function(m){ var v=String(($('sldg_'+m[0])||{}).value||'').trim(); if(v!==''&&!(+v>=0&&Math.floor(+v)===+v)) loi='Số '+m[1]+' phải là số nguyên ≥ 0'; o[m[0]]=v; });
  if(loi){ toast(loi); return; }
  call('luuSLDG',[SLDG.ngay,o],function(r){ if(r&&r.ok) toast('Đã lưu ngày '+sldgNg(SLDG.ngay),true); sldgNhan(r); });
}
function sldgCsv(){
  var r=SLDG.d, lk=0, dong=[['Ngày'].concat(SLDG_MUC.map(function(m){ return m[1]; }),['Pcs','% ĐM ngày','Lũy kế','Ghi chú','Người nhập'])];
  r.ds.forEach(function(d){ lk+=d.pcs; dong.push([sldgNg(d.ngay)+'/'+d.ngay.slice(0,4)].concat(SLDG_MUC.map(function(m){ return d[m[0]]; }),[d.pcs,Math.round(d.pcs*100/r.dmNgay)+'%',lk,d.gc,d.ai])); });
  dong.push(['Định mức tháng',r.ngayLam.length+' ngày × '+r.dmNgay,'','','','',r.ngayLam.length*r.dmNgay]);
  var csv='﻿'+dong.map(function(a){ return a.map(function(v){ v=String(v==null?'':v); return /[",;\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; }).join(','); }).join('\r\n');
  var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='San-luong-dong-goi-'+r.thang+'.csv'; document.body.appendChild(a); a.click(); setTimeout(function(){ a.remove(); },500);
}

/* ===== KẾ HOẠCH VẬT TƯ (29/11, chủ dự án) – tab riêng: chủ sở hữu, ban điều hành (GĐSX), trưởng phòng các xưởng =====
   Nguồn: cùng dữ liệu tab Đơn hàng – DH (đơn đang mở, layDonHangXuong) + DHHT (tab HT-<năm>, layDonHoanThien)
   + 5 mục chính của bản Cấu hình gậy ĐÃ DUYỆT mỗi dòng (layMucDongGay). Dòng chưa có cấu hình: chuôi / ngọn / tip / ren theo phân loại SKU,
   phíp mặc định (gậy phá / nhảy / phá nhảy: Bakelite dark navy, còn lại Mika 5/7).
   Chia bộ phận (chủ dự án chốt 29/11): Phôi → chuôi + ngọn · Taro → ren · Làm đầu / Tip → tip + phíp · Sơn, In UV, Hoàn thiện, Đóng gói → số cây theo dòng gậy.
   Hao hụt = hỏng cần làm bù (cột HỎNG trong Sheet đơn). Vật tư xuất kho so định mức: làm sau (chủ dự án chốt 29/11). */
(function(){ if(document.getElementById('khvtCss')) return; var st=document.createElement('style'); st.id='khvtCss';
  st.textContent='.khvt-bang{width:100%;border-collapse:collapse;font-size:13px}.khvt-bang th{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink3);background:var(--panel2);text-align:right;padding:6px 8px;white-space:nowrap}.khvt-bang th:first-child,.khvt-bang td:first-child{text-align:left}.khvt-bang td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums}.khvt-bang td:first-child{white-space:normal;overflow-wrap:anywhere;min-width:140px}.khvt-bang tr.nh td{background:var(--panel2);font-weight:700}.khvt-bang tr.tong td{font-weight:700;border-top:2px solid var(--line)}.khvt-bang .tre{color:var(--red)}.khvt-bang small{color:var(--ink3)}.khvt-cuon{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:4px 0 12px}.khvt-the{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 12px;background:var(--panel)}.khvt-the h3{font-size:15px;margin:0 0 4px}.khvt-the>details>summary{cursor:pointer;font-weight:700;font-size:14.5px;padding:4px 0}.khvt-the>details>summary span{font-weight:400;color:var(--ink3);font-size:12.5px}.khvt-chon{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.khvt-chon button{border:1px solid var(--line);background:var(--panel2);color:var(--ink2);border-radius:16px;padding:5px 12px;font:inherit;font-size:12.5px;cursor:pointer}.khvt-chon button.on{border-color:var(--cyan,#2fd3c6);color:var(--ink);font-weight:600}.khvt-len{color:var(--red)}.khvt-xuong{color:var(--green,#2fae6a)}.khvt-sku{color:var(--ink3);font-size:11px}';
  document.head.appendChild(st); })();
var KHVT={v:'can',muc:null,mucTai:false,mucLoi:'',th:'moi',thMuc:'chuoi'};
var KHVT_MUC=[['chuoi','Chuôi'],['ngon','Ngọn'],['ren','Ren (joint)'],['phip','Phíp'],['tip','Tip']];
var KHVT_TAB=[['can','Cần làm'],['xuong','Việc từng bộ phận'],['thang','Theo tháng'],['hao','Hao hụt']];
var KHVT_LOAI={GAY:1,GAY1K:1,CHUOI:1,NGON:1};
/* Phíp mika là 1 khối nguyên (ferrule + tenon): trên 5 ly, dưới 7 ly → "Mika 5/7" (chủ dự án 29/11) */
/* 30/11 (chủ dự án): tip tên có crystal / clear = chỉ phần PAD, 2 lớp (pad đen 1 mm + pad trong suốt 1 mm) */
function khvtTip(x){ x=String(x||'').trim(); if(x==='Time 9 xanh 1 đen') x='Time 9 xanh 2 đen'; return /crystal|clear/i.test(x)&&!/pad 2 lớp/.test(x)?x+' · pad 2 lớp (đen + trong suốt)':x; }
function khvtPhip(x){ x=String(x||'').trim(); return /^mika\s*[57]\s*(ly|mm)?$/i.test(x)?'Mika 5/7':x; }
function khvtTen(b,k){ return (k&&k!=='KHONG'&&k!=='—')?dhTen(b,k):''; }
function khvtDongTen(p){ var d=DH&&DH.dongMap&&DH.dongMap[p.dong]; return (d&&d[1])||(p.dong?p.dong:PL_LOAI_TEN(p.loai)); }
/* 5 mục của 1 dòng đơn: ưu tiên bản Cấu hình gậy đã duyệt, thiếu mục nào thì lấy theo phân loại SKU */
function khvtTre(o){ var h=(o.hanRieng&&o.hanRieng.han)||o.dl||(typeof dhDlNgam==='function'?dhDlNgam(o):''); return dhHan(h)==='tre'; }   /* như tab Đơn hàng: hạn riêng → deadline → hạn tự tính đơn lẻ / POD */
function khvtM(p){ var m=(KHVT.muc&&KHVT.muc[p.dong])||{}, coC=p.loai==='GAY'||p.loai==='CHUOI', coN=p.loai==='GAY'||p.loai==='NGON', mot=p.loai==='GAY1K',
    bk=/^(PHA|NHAY|PHANHAY)$/.test(p.kieu||''), k3=(p.kieu==='NHAY'||p.kieu==='PHANHAY')&&coC&&!/2\s*khúc/i.test(khvtDongTen(p)), sku={};
  var lay=function(k,v){ if(m[k]) return k==='phip'?khvtPhip(m[k]):m[k]; sku[k]=1; return v; };
  var o={ coC:coC, coN:coN, mot:mot,
    chuoi:coC?lay('chuoi',khvtTen('chuoi',p.chuoi)||'Chuôi chưa rõ loại'):'',
    ngon:coN?lay('ngon',khvtTen('ngon',p.ngon)||'Ngọn chưa rõ loại'):'',
    ren:(coC||coN)?lay('ren',khvtTen('ren',p.ren)||'Ren chưa rõ'):'',
    phip:(coN||mot)?lay('phip',bk?'Bakelite dark navy':'Mika 5/7'):'',
    tip:(coN||mot)?khvtTip(lay('tip',khvtTen('tip',p.tip)||'Tip chưa rõ')):'',
    nRen:(coC||coN)?(k3?2:1):0 };   /* gậy nhảy / phá nhảy 3 khúc: 2 bộ ren (khớp giữa giống hệt khớp chính) */
  o.sku=sku; o.cau=!!(KHVT.muc&&KHVT.muc[p.dong]); return o; }
function khvtNhomVL(k,p){ return k==='chuoi'?(p.vlC||'KHAC'):k==='ngon'?(p.vlN||'KHAC'):''; }
/* Cộng dồn: A[muc][ten] = {g, so..., dong:{}} */
function khvtCong(A,muc,ten,g,cot,v,dong,sku){ if(!ten||!(v>0)) return; var x=(A[muc]=A[muc]||{}), kk=(g||'')+'|'+ten, r=x[kk]||(x[kk]={g:g||'',ten:ten,dong:{},sku:0});   /* khóa theo nhóm chất liệu + tên (cùng tên khác chất liệu không dồn nhóm) */ r[cot]=(r[cot]||0)+v; if(dong) r.dong[dong]=1; if(sku) r.sku=1; }
function khvtSo(v){ return v?qtSo(v,0):'<small>–</small>'; }
function khvtThangDs(n){ var t=dhHomNay().slice(0,7), a=[t]; for(var i=1;i<n;i++){ var y=+t.slice(0,4), m=+t.slice(5,7)-1; if(m<1){ m=12; y--; } t=y+'-'+('0'+m).slice(-2); a.unshift(t); } return a; }
function khvtTh(t){ return t.slice(5,7)+'/'+t.slice(2,4); }
/* Bảng theo 1 mục: nhóm chất liệu (chuôi / ngọn) có tổng nhóm; cot = [[khóa, nhãn, lớp]] */
function khvtBang(R,cot,muc,nhanCot1,kSap){ var ten=Object.keys(R||{}); if(!ten.length) return '<div class="pdesc">Không có số.</div>';
  var k0=kSap||cot[0][0], so=function(a,b){ return (R[b][k0]||0)-(R[a][k0]||0)||String(R[a].ten||a).localeCompare(String(R[b].ten||b)); }, nh=(muc==='chuoi'||muc==='ngon');
  var dong=function(n,r,lop){ return '<tr'+(lop?' class="'+lop+'"':'')+'><td>'+n+'</td>'+cot.map(function(c){ var v=r[c[0]]; return '<td'+(c[2]&&v?' class="'+c[2]+'"':'')+'>'+(c[3]?c[3](v,r):khvtSo(v))+'</td>'; }).join('')+'</tr>'; };
  var cong=function(ds){ var t={}; ds.forEach(function(n){ cot.forEach(function(c){ if(!c[4]&&typeof R[n][c[0]]==='number') t[c[0]]=(t[c[0]]||0)+R[n][c[0]]; }); }); return t; };
  var h='<div class="khvt-cuon"><table class="khvt-bang"><thead><tr><th>'+(nhanCot1||'Loại')+'</th>'+cot.map(function(c){return '<th>'+c[1]+'</th>'}).join('')+'</tr></thead><tbody>';
  var tenDong=function(n){ return esc(R[n].ten||n)+(R[n].sku?' <span class="khvt-sku" title="Dòng gậy chưa có bản Cấu hình gậy đã duyệt – tên theo phân loại SKU">· SKU</span>':''); };
  if(nh){ DH_VL.forEach(function(g){ var ds=ten.filter(function(n){ return (R[n].g||'KHAC')===g; }).sort(so); if(!ds.length) return;
      h+=dong(esc(DH_VL_TEN[g])+' <small>('+ds.length+' loại)</small>',cong(ds),'nh'); ds.forEach(function(n){ h+=dong(tenDong(n),R[n]); }); }); }
  else ten.sort(so).forEach(function(n){ h+=dong(tenDong(n),R[n]); });
  return h+dong('Tổng',cong(ten),'tong')+'</tbody></table></div>'; }
function khvtCho(){ var h='';
  if(!DH){ if(!DHTai) dhTai(false); h+='<div class="pdesc">Đang đọc Sheet "Trạng thái đơn hàng"…</div>'; }
  else if(DH.loi) h+='<div class="alert a-bd">'+esc(DH.loi)+' <button class="btn sm" type="button" onclick="DH=null;dhTai(true)">Thử lại</button></div>';
  if(!KHVT.muc&&!KHVT.mucTai&&!KHVT.mucLoi){ KHVT.mucTai=true; dhDocNen('layMucDongGay',[],function(r){ KHVT.mucTai=false; if(r&&r.ok) KHVT.muc=r.muc||{}; else { KHVT.mucLoi=(r&&r.msg)||'Không tải được cấu hình 5 mục.'; KHVT.muc={}; } if(tabHienTai==='khvt') khvtVe(); }); }
  if(KHVT.mucTai) h+='<div class="pdesc">Đang tải 5 mục chính của các dòng gậy…</div>';
  return h; }
function khvtVe(){
  var h='<div class="dh-dau" style="flex-wrap:wrap"><div style="min-width:0;flex:1 1 260px"><div class="ptitle">Kế hoạch vật tư</div><div class="dh-mota">Số chuôi · ngọn · ren · phíp · tip cần làm, việc từng bộ phận, trung bình hằng tháng và hao hụt (hỏng làm bù) – tính từ Sheet đơn hàng + Cấu hình gậy đã duyệt.</div></div>'+
    '<div class="dh-cu"><button class="btn sm" type="button" onclick="DH=null;DHHT=null;KHVT.muc=null;KHVT.mucTai=false;KHVT.mucLoi=\'\';dhTai(true);khvtVe()">↻ Tải lại</button></div></div>';
  h+='<div class="dh-nav"><div class="dh-sub" role="tablist">'+KHVT_TAB.map(function(t){ return '<button type="button" role="tab"'+(KHVT.v===t[0]?' class="on" aria-current="page"':'')+' onclick="KHVT.v=\''+t[0]+'\';khvtVe()">'+t[1]+'</button>'; }).join('')+'</div></div>';
  var cho=khvtCho(); if(cho||!DH||DH.loi){ $('main').innerHTML=h+cho; return; }
  if(KHVT.mucLoi) h+='<div class="alert a-wn">'+esc(KHVT.mucLoi)+' – tạm dùng phân loại SKU cho mọi dòng.</div>';
  try{ h+=KHVT.v==='xuong'?khvtXuong():KHVT.v==='thang'?khvtThang():KHVT.v==='hao'?khvtHao():khvtCan(); }
  catch(e){ h+='<div class="alert a-bd">Lỗi tính số: '+esc(e&&e.message||e)+'</div>'; }
  $('main').innerHTML=h; }

/* ---------- 1. CẦN LÀM (đơn đang mở) ---------- */
function khvtCan(){ var A={}, D={}, t={thieu:0,tre:0,cau:0,dong:{}};
  DH.don.forEach(function(o){ var p=o.pl||{}; if(!(o.thieu>0)||!KHVT_LOAI[p.loai]) return; if(o.dung){ t.dung=(t.dung||0)+o.thieu; return; }   /* mã tạm dừng không tính việc phải làm (như dhLaSX) */
    var m=khvtM(p), tre=khvtTre(o)?o.thieu:0, dn=khvtDongTen(p), cC=dhChuoi(p.loai,'chuoi'), cN=dhChuoi(p.loai,'ngon');
    t.thieu+=o.thieu; t.tre+=tre; if(m.cau) t.cau+=o.thieu; t.dong[p.dong||dn]=1;
    var them=function(k,sl,chua){ khvtCong(A,k,m[k],khvtNhomVL(k,p),'thieu',sl,dn,m.sku[k]); khvtCong(A,k,m[k],khvtNhomVL(k,p),'tre',tre*(sl/o.thieu),dn); khvtCong(A,k,m[k],khvtNhomVL(k,p),'chua',chua,dn); };
    if(m.coC) them('chuoi',o.thieu,dhCon(o,'PHOI',cC));
    if(m.coN) them('ngon',o.thieu,dhCon(o,'PHOI',cN));
    if(m.nRen) them('ren',o.thieu*m.nRen,(m.coN?dhCon(o,'TARO',cN):dhCon(o,'PHOI',cC))*m.nRen);
    if(m.coN||m.mot){ var ct=dhCon(o,'TIP',m.mot?dhChuoi('GAY1K'):cN); them('tip',o.thieu,ct); them('phip',o.thieu,ct); }
    var kh=dhKhoiSKU(p), r=(D[kh]=D[kh]||{})[dn]||(D[kh][dn]={thieu:0,tre:0,chua:0,don:0}); r.thieu+=o.thieu; r.tre+=tre; r.don++; r.chua+=dhCon(o,'PHOI',p.loai==='NGON'?cN:cC);
  });
  var nd=Object.keys(t.dong).length, pc=t.thieu?Math.round(t.cau/t.thieu*100):0;
  var h='<div class="dh-the"><button type="button"><b>'+qtSo(t.thieu,0)+'</b><small>cây / khúc còn thiếu (đơn đang mở)</small></button><button type="button"><b class="'+(t.tre?'khvt-len':'')+'">'+qtSo(t.tre,0)+'</b><small>đã trễ hạn</small></button><button type="button"><b>'+nd+'</b><small>dòng gậy đang có đơn</small></button><button type="button"><b>'+pc+'%</b><small>số cây đã có Cấu hình gậy 5 mục (còn lại theo SKU)</small></button></div>'+(t.dung?'<div class="dh-ghi">Không tính '+qtSo(t.dung,0)+' cây của mã đang <b>tạm dừng</b> (như tab Đơn hàng).</div>':'');
  var cot=[['thieu','Còn thiếu'],['tre','Trễ hạn','khvt-len'],['chua','Chưa vào bộ phận đầu'],['dong','Số dòng gậy',null,function(v){ return Object.keys(v||{}).length||'–'; }]];
  KHVT_MUC.forEach(function(k){ h+='<div class="khvt-the"><details'+(k[0]==='chuoi'||k[0]==='ngon'?' open':'')+'><summary>'+k[1]+' <span>· '+qtSo(Object.keys(A[k[0]]||{}).reduce(function(s,n){return s+(A[k[0]][n].thieu||0)},0),0)+' cần làm · '+Object.keys(A[k[0]]||{}).length+' loại</span></summary>'+khvtBang(A[k[0]],cot,k[0])+'</details></div>'; });
  /* theo dòng gậy – nhóm gậy đánh / nhảy / phá / phá nhảy, ngọn lẻ, chuôi lẻ… */
  var kh=Object.keys(D).sort(function(a,b){ return dhThuKhoi(a)-dhThuKhoi(b); }), hd='';
  kh.forEach(function(k){ var ds=Object.keys(D[k]).sort(function(a,b){ return D[k][b].thieu-D[k][a].thieu; }), tg={thieu:0,tre:0,chua:0,don:0}; ds.forEach(function(n){ for(var c in tg) tg[c]+=D[k][n][c]; });
    hd+='<tr class="nh"><td>'+esc(k)+' <small>('+ds.length+' dòng)</small></td><td>'+khvtSo(tg.don)+'</td><td>'+khvtSo(tg.thieu)+'</td><td class="'+(tg.tre?'tre':'')+'">'+khvtSo(tg.tre)+'</td><td>'+khvtSo(tg.chua)+'</td></tr>';
    ds.forEach(function(n){ var r=D[k][n]; hd+='<tr><td>'+esc(n)+'</td><td>'+khvtSo(r.don)+'</td><td>'+khvtSo(r.thieu)+'</td><td class="'+(r.tre?'tre':'')+'">'+khvtSo(r.tre)+'</td><td>'+khvtSo(r.chua)+'</td></tr>'; }); });
  h+='<div class="khvt-the"><details open><summary>Theo dòng gậy <span>· '+nd+' dòng</span></summary><div class="khvt-cuon"><table class="khvt-bang"><thead><tr><th>Dòng gậy</th><th>Dòng đơn</th><th>Còn thiếu</th><th>Trễ hạn</th><th>Chưa làm phôi</th></tr></thead><tbody>'+hd+'</tbody></table></div></details></div>';
  return h+dhCachDoc('<b>Còn thiếu</b> = số chưa giao của đơn đang mở (như cột "Còn thiếu" Sheet đơn). <b>Chưa vào bộ phận đầu</b> = phần chưa qua bộ phận đầu tiên của mục đó (chuôi, ngọn: Phôi · ren: Taro · tip, phíp: Làm đầu / Tip), cộng hỏng cần làm bù. Ren: gậy nhảy / phá nhảy 3 khúc tính 2 bộ (khớp giữa giống hệt khớp chính). Tên có dấu <span class="khvt-sku">· SKU</span> = dòng gậy chưa có bản Cấu hình gậy đã duyệt nên lấy theo phân loại SKU; phíp mặc định Mika 5/7 (gậy phá / nhảy / phá nhảy: Bakelite dark navy).'); }

/* ---------- 2. VIỆC TỪNG BỘ PHẬN ---------- */
function khvtXuong(){ var B={};
  DH_CHANG_THU.forEach(function(c){ B[c]={tong:0,tre:0,A:{}}; });
  DH.don.forEach(function(o){ var p=o.pl||{}; if(!(o.thieu>0)||o.dung||!(KHVT_LOAI[p.loai]||p.loai==='NOI')) return;
    var m=p.loai==='NOI'?{coC:0,coN:0,mot:0,sku:{},nRen:0}:khvtM(p), tre=khvtTre(o), dn=khvtDongTen(p), cC=dhChuoi(p.loai,'chuoi'), cN=dhChuoi(p.loai,'ngon');
    var them=function(c,muc,ten,g,v,sku){ if(!(v>0)) return; var b=B[c]; b.tong+=v; if(tre) b.tre+=v; khvtCong(b.A,muc,ten,g,'so',v,dn,sku); if(tre) khvtCong(b.A,muc,ten,g,'tre',v,dn); };
    /* Phôi: chuôi + ngọn theo loại */
    if(m.coC) them('PHOI','chuoi',m.chuoi,khvtNhomVL('chuoi',p),dhCon(o,'PHOI',cC),m.sku.chuoi);
    else if(p.loai==='NOI'||m.mot) them('PHOI','khac',p.loai==='NOI'?'Tay nối':'Gậy 1 khúc (nguyên cây)','',dhCon(o,'PHOI',cC));
    if(m.coN) them('PHOI','ngon',m.ngon,khvtNhomVL('ngon',p),dhCon(o,'PHOI',cN),m.sku.ngon);
    /* Taro: ren theo loại (ngọn) */
    if(m.coN&&m.nRen) them('TARO','ren',m.ren,'',dhCon(o,'TARO',cN)*m.nRen,m.sku.ren);
    /* Làm đầu / Tip: tip + phíp theo loại */
    if(m.coN||m.mot){ var ct=dhCon(o,'TIP',m.mot?dhChuoi('GAY1K'):cN); them('TIP','tip',m.tip,'',ct,m.sku.tip); khvtCong(B.TIP.A,'phip',m.phip,'','so',ct,dn,m.sku.phip); if(tre) khvtCong(B.TIP.A,'phip',m.phip,'','tre',ct,dn); }
    /* Sơn, In UV (chuôi), Hoàn thiện, Đóng gói: số cây theo dòng gậy */
    if(p.loai!=='NGON'){ ['SON','UV'].forEach(function(c){ them(c,'dong',dn,'',dhCon(o,c,cC)); }); }
    ['HT','DG'].forEach(function(c){ them(c,'dong',dn,'',dhCon(o,c,p.loai==='NGON'?cN:cC)); });
  });
  var tenMuc={chuoi:'Chuôi',ngon:'Ngọn',khac:'Gậy 1 khúc / tay nối',ren:'Ren',tip:'Tip',phip:'Phíp',dong:'Dòng gậy'}, cot=[['so','Còn làm'],['tre','Trong đó trễ','khvt-len'],['dong','Số dòng gậy',null,function(v){ return Object.keys(v||{}).length||'–'; }]];
  var h='<div class="dh-ghi">Mỗi bộ phận còn phải làm bao nhiêu, theo từng loại (đơn đang mở, đã trừ phần đã qua bộ phận đó hoặc bộ phận sau, cộng hỏng cần làm bù). Tip và phíp cùng làm ở bộ phận Làm đầu / Tip nên tổng bộ phận tính theo tip.</div>';
  DH_CHANG_THU.forEach(function(c,i){ var b=B[c], ks=Object.keys(b.A);
    h+='<div class="khvt-the"><details'+(i<2?' open':'')+'><summary>'+esc(DH_CHANG_TEN[c])+' <span>· còn '+qtSo(b.tong,0)+(b.tre?' · <b class="khvt-len">'+qtSo(b.tre,0)+' trễ</b>':'')+'</span></summary>';
    if(!ks.length) h+='<div class="pdesc">Không còn việc.</div>';
    ['chuoi','ngon','khac','ren','tip','phip','dong'].forEach(function(k){ if(b.A[k]) h+='<h3>'+tenMuc[k]+'</h3>'+khvtBang(b.A[k],cot,k,k==='dong'?'Dòng gậy':'Loại'); });
    h+='</details></div>'; });
  return h; }

/* ---------- 3. THEO THÁNG ---------- */
function khvtHTDs(){ return (DHHT&&!DHHT.loi&&DHHT.don)||[]; }
function khvtHTp(o){ return {loai:o.loai,kieu:o.kieu,dong:o.dong,chuoi:o.chuoi,ngon:o.ngon,tip:o.tip,ren:o.ren,vlC:o.vlC,vlN:o.vlN}; }
function khvtThang(){
  if(!DHHT&&!DHHTTai) dhTaiHT(false);
  var TH=khvtThangDs(7), cu=TH.slice(0,6), nay=TH[6], A={}, T={}, khongNgay=0, muc=KHVT.thMuc;
  var cong=function(p,th,sl){ if(TH.indexOf(th)<0||!(sl>0)||!KHVT_LOAI[p.loai]) return; var m=khvtM(p), n=muc==='dong'?khvtDongTen(p):m[muc], v=muc==='ren'?sl*m.nRen:sl;
    T[th]=(T[th]||0)+sl; if(!n||!(v>0)) return; khvtCong(A,'x',n,khvtNhomVL(muc,p),th,v,'',m.sku[muc]); };
  if(KHVT.th==='moi'){ DH.don.forEach(function(o){ if(!o.ngayDat){ if(KHVT_LOAI[(o.pl||{}).loai]) khongNgay+=o.sl||0; return; } cong(o.pl||{},o.ngayDat.slice(0,7),o.sl); });
    khvtHTDs().forEach(function(o){ if(o.ngayDat) cong(khvtHTp(o),String(o.ngayDat).slice(0,7),Number(o.sl)||0); else if(KHVT_LOAI[o.loai]) khongNgay+=Number(o.sl)||0; }); }
  else khvtHTDs().forEach(function(o){ if(!o.thang&&KHVT_LOAI[o.loai]) khongNgay+=Math.max(0,(Number(o.sl)||0)-(Number(o.thieu)||0)); cong(khvtHTp(o),String(o.thang||'').slice(0,7),Math.max(0,(Number(o.sl)||0)-(Number(o.thieu)||0))); });
  var R=A.x||{}; Object.keys(R).forEach(function(n){ var r=R[n], s=0, c=0; cu.forEach(function(t){ s+=r[t]||0; }); r.tb=s/6; var a=(r[cu[3]]||0)+(r[cu[4]]||0)+(r[cu[5]]||0), b=(r[cu[0]]||0)+(r[cu[1]]||0)+(r[cu[2]]||0); r.xh=b>0?Math.round((a-b)/b*100):(a>0?999:0); });
  var tbT=cu.reduce(function(s,t){return s+(T[t]||0)},0)/6;
  var h='<div class="khvt-chon">'+[['moi','Đơn mới vào (theo ngày đặt)'],['xong','Đã hoàn tất (tab HT, theo tháng hạn)']].map(function(x){ return '<button type="button"'+(KHVT.th===x[0]?' class="on"':'')+' onclick="KHVT.th=\''+x[0]+'\';khvtVe()">'+x[1]+'</button>'; }).join('')+'</div>';
  h+='<div class="khvt-chon">'+KHVT_MUC.concat([['dong','Dòng gậy']]).map(function(x){ return '<button type="button"'+(muc===x[0]?' class="on"':'')+' onclick="KHVT.thMuc=\''+x[0]+'\';khvtVe()">'+x[1]+'</button>'; }).join('')+'</div>';
  if(!DHHT||DHHTTai) h+='<div class="pdesc">Đang đọc tab HT (đơn đã hoàn tất)…</div>'; else if(DHHT.loi) h+='<div class="alert a-wn">'+esc(DHHT.loi)+'</div>';
  h+='<div class="dh-the"><button type="button"><b>'+qtSo(Math.round(tbT),0)+'</b><small>cây / khúc trung bình mỗi tháng (6 tháng đủ, '+khvtTh(cu[0])+'–'+khvtTh(cu[5])+')</small></button><button type="button"><b>'+qtSo(T[nay]||0,0)+'</b><small>tháng này ('+khvtTh(nay)+', chưa hết tháng)</small></button><button type="button"><b>'+Object.keys(R).length+'</b><small>loại '+esc((KHVT_MUC.concat([['dong','dòng gậy']]).filter(function(x){return x[0]===muc})[0]||[])[1]||'').toLowerCase()+' có số</small></button></div>';
  var xh=function(v,r){ if(v==null||(!r.tb&&!v)) return '<small>–</small>'; if(v===999) return '<span class="khvt-xuong">mới</span>'; return v>=10?'<span class="khvt-xuong">▲ '+v+'%</span>':v<=-10?'<span class="khvt-len">▼ '+(-v)+'%</span>':'<small>≈ '+(v>0?'+':'')+v+'%</small>'; };
  var cot=TH.map(function(t){ return [t,khvtTh(t)+(t===nay?'*':'')]; }).concat([['tb','TB/tháng',null,function(v){ return v?qtSo(v,v<10?1:0):'<small>–</small>'; }],['xh','Xu hướng',null,xh,1]]);
  h+='<div class="khvt-the">'+khvtBang(R,cot,muc,muc==='dong'?'Dòng gậy':'Loại','tb')+'</div>';
  if(khongNgay) h+='<div class="dh-ghi">'+qtSo(khongNgay,0)+' cây '+(KHVT.th==='moi'?'không có ngày đặt trong mã đơn':'ở tab HT không có hạn (deadline / hạn mới)')+' – không xếp được vào tháng, chưa tính vào trung bình.</div>';
  return h+dhCachDoc('<b>TB/tháng</b> = trung bình 6 tháng đã trọn ('+khvtTh(cu[0])+' → '+khvtTh(cu[5])+'), không tính tháng này (*). <b>Xu hướng</b> = 3 tháng gần so với 3 tháng trước đó (▲ tăng / ▼ giảm từ 10%). Đơn mới vào = mọi đơn (đang mở + đã hoàn tất) xếp theo ngày đặt ghi trong mã đơn; Đã hoàn tất = số đã giao của đơn ở tab HT-<năm>, xếp theo tháng hạn. Tab HT chỉ đọc năm nay và năm trước.'); }

/* ---------- 4. HAO HỤT – hỏng cần làm bù ---------- */
function khvtHongHT(s){ var o={}; String(s||'').split(';').forEach(function(x){ var a=x.split(':'); if(a[0]&&+a[1]>0) o[a[0]]=+a[1]; }); return o; }
function khvtTuyen(c,loai){ return DH_TUYEN.some(function(t){ return t[2]===c&&t[3][loai]; }); }
function khvtHao(){
  if(!DHHT&&!DHHTTai) dhTaiHT(false);
  var TH=khvtThangDs(7), cu=TH.slice(0,6), B={}, L={}, M={}, tMo=0, tHT=0;
  DH_CHANG_THU.forEach(function(c){ B[c]={mo:0,qua:0,ht:0,slHT:0}; M[c]={}; });
  /* loại bị hỏng: Phôi → chuôi / ngọn (gậy 2 khúc: chưa tách được nên ghi theo dòng gậy) · Sơn, UV → chuôi · Taro → ren · Tip → tip · Hoàn thiện, Đóng gói → dòng gậy */
  var loaiHong=function(c,p){ if(!KHVT_LOAI[p.loai]) return khvtDongTen(p); var m=khvtM(p);
    if(c==='PHOI') return p.loai==='CHUOI'?'Chuôi · '+m.chuoi:p.loai==='NGON'?'Ngọn · '+m.ngon:'Phôi '+khvtDongTen(p);
    if((c==='SON'||c==='UV')&&m.coC) return 'Chuôi · '+m.chuoi; if(c==='TARO'&&m.ren) return 'Ren · '+m.ren; if(c==='TIP'&&m.tip) return 'Tip · '+m.tip; return khvtDongTen(p); };
  /* đã qua 1 bộ phận = lớn nhất số đã qua bộ phận đó hoặc bộ phận sau (như dhCon – cột đã qua hay bị bỏ trống) */
  var daQua=function(o,c){ var p=o.pl||{}; if(!khvtTuyen(c,p.loai)) return 0; var ch=dhChuoi(p.loai,(c==='TARO'||c==='TIP'||p.loai==='NGON')?'ngon':'chuoi'), i=ch.indexOf(c), q=0; if(i<0) return Number(o.qua&&o.qua[c])||0; for(var j=i;j<ch.length;j++) q=Math.max(q,Number(o.qua&&o.qua[ch[j]])||0); return Math.min(q,Number(o.sl)||q); };
  DH.don.forEach(function(o){ var p=o.pl||{}; DH_CHANG_THU.forEach(function(c){ var v=(o.hong&&o.hong[c])||0, q=daQua(o,c); if(q>0) B[c].qua+=q; if(v>0){ B[c].mo+=v; tMo+=v; var k=loaiHong(c,p); (L[c+'|'+k]=L[c+'|'+k]||{c:c,k:k,mo:0,ht:0}).mo+=v; } }); });
  khvtHTDs().forEach(function(o){ var th=String(o.thang||'').slice(0,7); if(cu.indexOf(th)<0&&th!==TH[6]) return; var p=khvtHTp(o), hg=khvtHongHT(o.hong), sl=Math.max(0,(Number(o.sl)||0)-(Number(o.thieu)||0));   /* chỉ số đã giao – phần thiếu lúc chuyển HT (hủy / dừng) chưa qua bộ phận */
    DH_CHANG_THU.forEach(function(c){ if(cu.indexOf(th)>=0&&khvtTuyen(c,p.loai)) B[c].slHT+=sl; var v=hg[c]||0; if(!(v>0)) return; M[c][th]=(M[c][th]||0)+v; if(cu.indexOf(th)<0) return; B[c].ht+=v; tHT+=v; var k=loaiHong(c,p); (L[c+'|'+k]=L[c+'|'+k]||{c:c,k:k,mo:0,ht:0}).ht+=v; }); });
  var pct=function(a,b){ return b>0?(a/b*100).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%':'–'; };
  var slHT=Math.max.apply(null,DH_CHANG_THU.map(function(c){return B[c].slHT}).concat([0]));
  var h='<div class="dh-the"><button type="button"><b class="'+(tMo?'khvt-len':'')+'">'+qtSo(tMo,0)+'</b><small>hỏng cần làm bù – đơn đang mở</small></button><button type="button"><b>'+qtSo(tHT,0)+'</b><small>hỏng ở đơn đã hoàn tất 6 tháng ('+khvtTh(cu[0])+'–'+khvtTh(cu[5])+')</small></button><button type="button"><b>'+pct(tHT,slHT)+'</b><small>hỏng / số cây đã hoàn tất 6 tháng</small></button></div>';
  if(!DHHT||DHHTTai) h+='<div class="pdesc">Đang đọc tab HT (đơn đã hoàn tất)…</div>'; else if(DHHT.loi) h+='<div class="alert a-wn">'+esc(DHHT.loi)+'</div>';
  h+='<div class="khvt-the"><h3>Theo bộ phận</h3><div class="khvt-cuon"><table class="khvt-bang"><thead><tr><th>Bộ phận</th><th>Hỏng – đơn đang mở</th><th>Đã qua bộ phận</th><th>Tỷ lệ</th><th>Hỏng – HT 6 tháng</th><th>Cây HT qua bộ phận</th><th>Tỷ lệ</th></tr></thead><tbody>'+
    DH_CHANG_THU.map(function(c){ var b=B[c]; return '<tr><td>'+esc(DH_CHANG_TEN[c])+'</td><td class="'+(b.mo?'tre':'')+'">'+khvtSo(b.mo)+'</td><td>'+khvtSo(b.qua)+'</td><td>'+pct(b.mo,b.qua+b.mo)+'</td><td>'+khvtSo(b.ht)+'</td><td>'+khvtSo(b.slHT)+'</td><td>'+pct(b.ht,b.slHT)+'</td></tr>'; }).join('')+'</tbody></table></div></div>';
  var ds=Object.keys(L).map(function(k){return L[k]}).sort(function(a,b){ return (b.mo+b.ht)-(a.mo+a.ht); });
  h+='<div class="khvt-the"><h3>Hỏng theo loại</h3>'+(ds.length?'<div class="khvt-cuon"><table class="khvt-bang"><thead><tr><th>Bộ phận · loại</th><th>Đơn đang mở</th><th>HT 6 tháng</th><th>Cộng</th></tr></thead><tbody>'+
    DH_CHANG_THU.map(function(c){ var dc=ds.filter(function(x){return x.c===c}); if(!dc.length) return ''; var s=[0,0]; dc.forEach(function(x){ s[0]+=x.mo; s[1]+=x.ht; });
      return '<tr class="nh"><td>'+esc(DH_CHANG_TEN[c])+'</td><td>'+khvtSo(s[0])+'</td><td>'+khvtSo(s[1])+'</td><td>'+khvtSo(s[0]+s[1])+'</td></tr>'+dc.map(function(x){ return '<tr><td>'+esc(x.k)+'</td><td>'+khvtSo(x.mo)+'</td><td>'+khvtSo(x.ht)+'</td><td>'+khvtSo(x.mo+x.ht)+'</td></tr>'; }).join(''); }).join('')+'</tbody></table></div>':'<div class="pdesc">Chưa có ô "Hỏng cần làm bù" nào có số.</div>')+'</div>';
  h+='<div class="khvt-the"><h3>Hỏng theo tháng (đơn đã hoàn tất, theo tháng hạn)</h3><div class="khvt-cuon"><table class="khvt-bang"><thead><tr><th>Bộ phận</th>'+TH.map(function(t){return '<th>'+khvtTh(t)+(t===TH[6]?'*':'')+'</th>'}).join('')+'</tr></thead><tbody>'+
    DH_CHANG_THU.map(function(c){ return '<tr><td>'+esc(DH_CHANG_TEN[c])+'</td>'+TH.map(function(t){ return '<td>'+khvtSo(M[c][t])+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div></div>';
  h+='<div class="dh-ghi">Vật tư xuất kho so với định mức: làm sau, khi có số xuất kho hằng tháng (chủ dự án chốt 29/11).</div>';
  return h+dhCachDoc('Số hỏng lấy từ các cột <b>"Hỏng cần làm bù"</b> trong Sheet đơn (ô trống = chưa ghi). <b>Tỷ lệ đơn đang mở</b> = hỏng ÷ (đã qua bộ phận + hỏng). <b>Tỷ lệ HT</b> = hỏng ÷ số cây đã giao của đơn đã hoàn tất có đi qua bộ phận đó. Đã qua bộ phận = số lớn nhất ở bộ phận đó hoặc bộ phận sau. Phôi của gậy 2 khúc chưa tách được chuôi hay ngọn hỏng nên ghi theo dòng gậy. Bộ phận ít ghi cột hỏng thì tỷ lệ thấp hơn thật.'); }

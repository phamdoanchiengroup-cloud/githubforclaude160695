/* ===== 60. BÁO CÁO THÁNG – TẢI EXCEL (30/11, chủ dự án) =====
   Lấy nội dung báo cáo PDF (layBaoCaoThang dạng 'html' – cùng quyền ADMIN / TP), chỉ giữ 3 trang (bcxLoc, chủ dự án chốt 30/11).
   Số kiểu Việt Nam (1.234,5 · 12,5%) đổi thành số thật để cộng / lọc trong Excel. Thư viện SheetJS tải từ cdnjs như các nút Excel khác. */
function bcxSo(t){
  var s=String(t).trim(), pt=/%$/.test(s); if(pt) s=s.slice(0,-1).trim();
  if(!/^-?\d{1,3}(\.\d{3})*(,\d+)?$/.test(s) || /^-?0\d/.test(s)) return null;
  var v=Number(s.replace(/\./g,'').replace(',','.')); if(isNaN(v)) return null;
  return pt?{v:v/100,z:(s.indexOf(',')>=0?'0.0%':'0%')}:{v:v,z:(s.indexOf(',')>=0?'#,##0.0':'#,##0')};
}
function bcxChu(n){ return String(n.textContent||'').replace(/\s+/g,' ').trim(); }
function bcxDong(n){                   /* giữ xuống dòng của <br> (ô "số người <br> %") */
  var c=n.cloneNode(true); [].forEach.call(c.querySelectorAll('br'),function(b){ b.replaceWith('\n'); });
  return String(c.textContent||'').split('\n').map(function(x){return x.replace(/\s+/g,' ').trim();}).filter(function(x){return x;}).join('\n');
}
function bcxO(td){                     /* ô có nhiều khối <div> (ô tóm tắt: nhãn / số / so sánh) → nhiều cột */
  var d=[].filter.call(td.children,function(x){return x.tagName==='DIV'&&bcxChu(x)});
  return d.length>1?d.map(bcxChu):[bcxDong(td)];
}
function bcxBang(t, R){
  if(/height:\s*14px/.test(t.getAttribute('style')||'')) return;   /* thanh màu phân loại – chỉ là hình */
  var hang=[];
  [].forEach.call(t.rows,function(tr){
    if(tr.closest('table')!==t) return;
    var o=[], long=false;
    [].forEach.call(tr.cells,function(td){
      var con=td.querySelector('table');
      if(con&&!bcxChu(con)){ o.push(''); return; }   /* thanh màu (hiệu suất…) → ô trống, giữ đúng cột */
      if(con){ long=true; var tam=[]; bcxBang(con,tam); tam.forEach(function(r){ hang.push({o:r}); }); return; }
      bcxO(td).forEach(function(x){ o.push(x); });
      for(var k=1;k<(td.colSpan||1);k++) o.push('');
    });
    if(long && !o.some(function(x){return x;})) return;
    var nd=Math.max.apply(null,o.map(function(x){return String(x).split('\n').length;}).concat([1]));
    for(var j=0;j<nd;j++) hang.push({o:o.map(function(x){ return String(x).split('\n')[j]||''; })});
  });
  hang=hang.filter(function(h){ return h.o.some(function(x){return x;}); });
  if(!hang.length) return;
  var n=Math.max.apply(null,hang.map(function(h){return h.o.length}));
  var rong=[]; for(var c=0;c<n;c++) rong[c]=hang.every(function(h){return !h.o[c];});   /* bỏ cột trống (ô chấm màu) */
  hang.forEach(function(h){ R.push(h.o.filter(function(x,c){return !rong[c];})); });
}
function bcxDoc(html){
  var doc=new DOMParser().parseFromString(html,'text/html'), muc=[], cur={ten:'Thông tin',R:[]};
  muc.push(cur);
  var di=function(el){
    [].forEach.call(el.children,function(x){
      var tg=x.tagName;
      if(tg==='STYLE'||tg==='SCRIPT') return;
      if(tg==='H2'){ cur={ten:bcxChu(x),R:[[bcxChu(x)]]}; muc.push(cur); return; }
      if(tg==='H3'){ cur.R.push([]); cur.R.push([bcxChu(x)]); return; }
      if(tg==='TABLE'){ bcxBang(x,cur.R); cur.R.push([]); return; }
      if(tg==='UL'||tg==='OL'){ [].forEach.call(x.children,function(li){ var s=bcxChu(li); if(s) cur.R.push(['• '+s]); }); return; }
      if(x.querySelector('table,h2,h3,ul,ol')){ di(x); return; }
      var s=bcxChu(x); if(s) cur.R.push([s]);
    });
  };
  di(doc.body);
  return muc.filter(function(m){ return m.R.some(function(r){return r.length&&r.some(function(x){return x;});}); });
}
/* 30/11 (chủ dự án): Excel chỉ cần 3 trang – KPI quản lý · KPI công nhân theo xưởng · Thống kê nghỉ (gộp vắng theo xưởng, người vắng nhiều, chuyên cần) */
var BCX_TRANG=[['KPI quản lý',/^KPI quản lý/],['KPI công nhân theo xưởng',/^(Bảng KPI đầy đủ|KPI từng công nhân)/],['Thống kê nghỉ',/^(Vắng mặt|Người vắng|Chuyên cần)/]];
function bcxLoc(muc){
  return BCX_TRANG.map(function(t){
    var R=[];
    muc.forEach(function(m){ if(t[1].test(m.ten.replace(/^\d+\.\s*/,''))){ if(R.length) R.push([]); m.R[0]=[m.ten.replace(/^\d+\.\s*/,'')]; R=R.concat(m.R); } });
    return R.length?{ten:t[0],R:R}:null;
  }).filter(function(x){return x;});
}
function bcxSheet(R){
  var ws={}, rong=[], maxC=0;
  R.forEach(function(r,i){
    r.forEach(function(x,c){
      if(x===''||x==null) return;
      var so=bcxSo(x), o=so?{t:'n',v:so.v,z:so.z}:{t:'s',v:String(x)};
      ws[XLSX.utils.encode_cell({r:i,c:c})]=o;
      var l=String(x).length; if(r.length>1) rong[c]=Math.max(rong[c]||8,Math.min(l+2,48));
      if(c+1>maxC) maxC=c+1;
    });
  });
  ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:Math.max(0,R.length-1),c:Math.max(0,maxC-1)}});
  ws['!cols']=[]; for(var c=0;c<maxC;c++) ws['!cols'].push({wch:rong[c]||(c===0?60:10)});
  return ws;
}
function bcxTenTrang(s, da){
  var t=String(s).replace(/[\[\]:*?\/\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,31)||'Trang', g=t, i=2;
  while(da[t.toLowerCase()]){ t=g.slice(0,28)+' ('+(i++)+')'; }
  da[t.toLowerCase()]=1; return t;
}
function bcxTenFile(ky, mx){
  var ten=mx?((D.phongban||[]).filter(function(p){return String(p.MaXuong)===String(mx)})[0]||{}).TenXuong||mx:'Toan nha may';
  var bo=String(ten).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return 'Bao-cao-KPI-'+ky+'-'+bo+'.xlsx';
}
function taiBaoCaoExcel(){
  var ky=$('bc_ky').value, mx=ME.vaiTro==='TP'?(ME.xuong||''):($('bc_xuong')?$('bc_xuong').value:'');
  var th='tháng '+Number(ky.slice(5))+'/'+ky.slice(0,4);
  ltMo('xuat-excel','Đang tạo file Excel…','Báo cáo '+th+' – khoảng 10–40 giây',true);
  call('layBaoCaoThang',[ky,mx,'html'],function(r){
    if(!r||!r.ok){ ltDong(); toast((r&&r.msg)||'Không tạo được báo cáo'); return; }
    napThuVien('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','XLSX',function(){
      var muc=bcxLoc(bcxDoc(r.html)), wb=XLSX.utils.book_new(), da={};
      if(!muc.length) throw new Error('báo cáo chưa có KPI / số nghỉ tháng này');
      muc.forEach(function(m){ XLSX.utils.book_append_sheet(wb, bcxSheet(m.R), bcxTenTrang(m.ten,da)); });
      var ten=bcxTenFile(ky,mx); window.__bcxWb=wb;
      XLSX.writeFile(wb, ten);
      ltXong('Đã tải file Excel', ten, 'xuat-excel', 2200);
    });
  });
}

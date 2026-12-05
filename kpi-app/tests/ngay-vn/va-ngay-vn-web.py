# -*- coding: utf-8 -*-
"""Vá Index.html – mục 65 (07/12, chủ dự án: "Trên web có rất nhiều chỗ đang để định dạng mm/dd/yyyy, chuyển hết về dd/mm/yyyy").
Nguyên nhân: ô <input type="date"> do trình duyệt vẽ theo ngôn ngữ máy (Chrome tiếng Anh -> mm/dd/yyyy); web không đặt được định dạng.
Cách làm: giữ ô ngày gốc (giá trị vẫn yyyy-mm-dd, mọi mã cũ chạy nguyên), giấu chữ gốc và vẽ đè chữ dd/mm/yyyy (::before + data-dd).
Áp cho mọi ô ngày trên trang, kể cả ô sinh sau (mảnh QuyTrinh / DonBan…) nhờ MutationObserver; gán .value bằng mã cũng tự cập nhật.
Chỉ bật trên trình duyệt nhân Chromium (Chrome, Edge, Cốc Cốc, Chrome Android) – nơi có lỗi; Safari / Firefox để nguyên. Kiểm thử: tests/ngay-vn-web.js
07/12 (lần 3): điện thoại Android vẽ ngày trong ::-webkit-date-and-time-value -> giấu thêm lớp này (hết cảnh 2 ngày chồng nhau).
07/12 (lần 2, chủ dự án: "kiểm tra toàn bộ hiển thị web để đưa về chung 1 định dạng ngày"): quét mọi tab bằng Chrome tiếng Anh thấy còn
  ngày dạng 2026-12-07 (Tổng quan, Đơn hàng, Hàng lẻ, Duyệt định mức, Đề xuất, Máy móc, Nhật ký thao tác…), giờ kiểu "Sat Nov 28 2026 13:05:00 GMT+0700"
  (Tài khoản › đăng nhập cuối) và ô chọn tháng "December 2026". Thêm bộ đổi chữ chung: mọi chữ ngày trên trang (mọi trình duyệt) đổi sang dd/mm/yyyy,
  tháng yyyy-mm -> mm/yyyy; ô chọn tháng hiện mm/yyyy. Không đụng ô nhập, mã, kiểu chữ – chỉ chữ hiển thị."""
_k65 = s.rfind('</body>')
s = s[:_k65] + """<style>
/* 65. Ô ngày luôn hiện dd/mm/yyyy (07/12) */
html.dd-on input.dd-vn{position:relative}
html.dd-on input.dd-vn::-webkit-datetime-edit{color:transparent}
html.dd-on input.dd-vn::-webkit-datetime-edit-fields-wrapper{color:transparent}
/* 07/12 (lần 3, ảnh điện thoại chủ dự án: 2 ngày chồng nhau): Chrome Android / Samsung vẽ ngày trong lớp RIÊNG ::-webkit-date-and-time-value
   (không phải ::-webkit-datetime-edit như máy tính) -> trước đây không giấu được, chữ gốc đè lên chữ dd/mm/yyyy. Giấu cả lớp này. */
html.dd-on input.dd-vn::-webkit-date-and-time-value{color:transparent!important;-webkit-text-fill-color:transparent!important}
html.dd-on input.dd-vn::-webkit-datetime-edit{-webkit-text-fill-color:transparent}
html.dd-on input.dd-vn::before{-webkit-text-fill-color:var(--dd-mau,currentColor)}
html.dd-on input.dd-vn::-webkit-datetime-edit-day-field:focus,html.dd-on input.dd-vn::-webkit-datetime-edit-month-field:focus,html.dd-on input.dd-vn::-webkit-datetime-edit-year-field:focus{background:transparent;color:transparent}
html.dd-on input.dd-vn::before{content:attr(data-dd);position:absolute;left:var(--dd-pl,12px);top:50%;transform:translateY(-50%);color:var(--dd-mau,inherit);pointer-events:none;white-space:nowrap}
html.dd-on input.dd-vn.dd-rong::before{opacity:.55}
html.dd-on input.dd-vn[type=month]::-webkit-datetime-edit-month-field:focus{background:transparent;color:transparent}
</style>
<script>
/* ===== 65. Ô NGÀY dd/mm/yyyy (07/12) ===== */
(function(){
  var ua=navigator.userAgent||''; if(!/Chrome\\/|CriOS|Edg\\//.test(ua)||/iPhone|iPad|iPod/.test(ua)) return;   /* Chromium máy tính + Android */
  document.documentElement.classList.add('dd-on');
  function vn(v){ return /^\\d{4}-\\d{2}-\\d{2}$/.test(v)?v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4):(/^\\d{4}-\\d{2}$/.test(v)?v.slice(5,7)+'/'+v.slice(0,4):''); }
  function ve(el){ var t=vn(el.value); el.setAttribute('data-dd',t||(el.type==='month'?'mm/yyyy':'dd/mm/yyyy')); el.classList.toggle('dd-rong',!t); }
  function nang(el){ if(el.__dd) { ve(el); return; } el.__dd=1; el.classList.add('dd-vn');
    try{ var cs=getComputedStyle(el); el.style.setProperty('--dd-pl',(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.borderLeftWidth)||0)+'px'); el.style.setProperty('--dd-mau',cs.color); }catch(e){}
    el.addEventListener('input',function(){ ve(el); }); el.addEventListener('change',function(){ ve(el); }); ve(el); }
  window.ddNang=function(goc){ var a=(goc||document).querySelectorAll('input[type=date],input[type=month]'); for(var i=0;i<a.length;i++) nang(a[i]); };
  /* gán .value / .valueAsDate bằng mã -> cập nhật chữ */
  ['value','valueAsDate','valueAsNumber'].forEach(function(k){ var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,k); if(!d||!d.set) return;
    Object.defineProperty(HTMLInputElement.prototype,k,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){ d.set.call(this,v); if(this.__dd) ve(this); }}); });
  var hen=0; function quet(){ hen=0; ddNang(); }
  try{ new MutationObserver(function(){ if(!hen){ hen=1; (window.requestAnimationFrame||setTimeout)(quet); } }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',quet); else quet();
})();
</script>
<script>
/* ===== 65b. CHỮ NGÀY TRÊN TRANG -> dd/mm/yyyy (07/12) – mọi trình duyệt =====
   2026-12-07 -> 07/12/2026 · 2026-12-07 09:30(:00) -> 07/12/2026 09:30 · 2026-12 -> 12/2026 · "Sat Nov 28 2026 13:05:00 GMT+0700 (…)" -> 28/11/2026 13:05.
   Chỉ đổi chữ hiển thị (nút văn bản), bỏ qua script / style / ô nhập / vùng soạn thảo / phần tử có class "giu-ngay". */
(function(){
  var TH={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
  var R1=/(^|[^\\d\\/\\-.])(20\\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])(?:[T ](\\d{2}:\\d{2})(?::\\d{2}(?:\\.\\d+)?)?(?:Z|[+-]\\d{2}:?\\d{2})?)?(?![\\d\\-])/g;
  var R2=/(^|[^\\w\\/\\-.])(20\\d{2})-(0[1-9]|1[0-2])(?![\\d\\/\\-])/g;
  var R3=/\\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\\d{2}) (\\d{4})(?: (\\d{2}:\\d{2})(?::\\d{2})?(?: GMT[+-]\\d{4})?(?: \\([^)]*\\))?)?/g;
  var thu=/20\\d{2}-|(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) [A-Z]/;
  function doi(t){ if(!t||!thu.test(t)) return t;
    return t.replace(R3,function(m,mo,d,y,h){ return d+'/'+TH[mo]+'/'+y+(h?' '+h:''); })
            .replace(R1,function(m,a,y,mo,d,h){ return a+d+'/'+mo+'/'+y+(h?' '+h:''); })
            .replace(R2,function(m,a,y,mo){ return a+mo+'/'+y; }); }
  window.ddDoiChu=doi;
  var BO={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:0,NOSCRIPT:1,CODE:1,PRE:1};
  function bo(n){ for(var e=n.parentNode;e&&e.nodeType===1;e=e.parentNode){ if(BO[e.tagName]||e.isContentEditable||(e.classList&&e.classList.contains('giu-ngay'))) return true; } return false; }
  function quet(goc){ if(!goc) return; if(goc.nodeType===3){ if(!bo(goc)){ var v=doi(goc.nodeValue); if(v!==goc.nodeValue) goc.nodeValue=v; } return; }
    if(goc.nodeType!==1&&goc.nodeType!==9&&goc.nodeType!==11) return;
    if(goc.tagName==='IFRAME'){ try{ moc(goc.contentDocument); }catch(e){} return; }
    var w=(goc.ownerDocument||goc).createTreeWalker(goc,NodeFilter.SHOW_TEXT,null), n, ds=[]; while((n=w.nextNode())) if(thu.test(n.nodeValue)) ds.push(n);
    ds.forEach(function(x){ if(!bo(x)){ var v=doi(x.nodeValue); if(v!==x.nodeValue) x.nodeValue=v; } });
    if(goc.nodeType===1&&goc.title&&thu.test(goc.title)) goc.title=doi(goc.title); }
  window.ddQuet=quet;
  /* bản in / PDF viết vào khung ẩn (iframe) hoặc cửa sổ mới: đổi chữ ngày khi viết xong (document.close) */
  function moc(d){ if(!d) return; try{ if(d.body) quet(d.body); }catch(e){} if(d.__dd) return; d.__dd=1; var c=d.close;
    d.close=function(){ var r=c.apply(this,arguments); try{ quet(this.body); }catch(e){} return r; }; }
  /* file Excel tải từ web: ô chữ có ngày yyyy-mm-dd -> dd/mm/yyyy (ô số giữ nguyên) */
  var nap0=window.napThuVien;
  if(typeof nap0==='function') window.napThuVien=function(u,b,cb){ return nap0.call(this,u,b,function(){
    try{ if(window.XLSX&&XLSX.utils&&!XLSX.__dd){ XLSX.__dd=1; var a=XLSX.utils.aoa_to_sheet;
      XLSX.utils.aoa_to_sheet=function(rows,o){ return a.call(this,(rows||[]).map(function(r){ return Array.isArray(r)?r.map(function(v){ return typeof v==='string'?doi(v):v; }):r; }),o); }; } }catch(e){}
    return cb.apply(this,arguments); }); };
  var mo=window.open; window.open=function(){ var w=mo.apply(this,arguments); try{ if(w) moc(w.document); }catch(e){} return w; };
  var cho=[], hen=0;
  function xu(){ hen=0; var a=cho; cho=[]; for(var i=0;i<a.length;i++) if(a[i].isConnected!==false) quet(a[i]); }
  try{ new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var m=ms[i]; if(m.type==='characterData') cho.push(m.target); else for(var j=0;j<m.addedNodes.length;j++) cho.push(m.addedNodes[j]); }
      if(cho.length&&!hen){ hen=1; (window.queueMicrotask||setTimeout)(xu); } })
    .observe(document.documentElement,{childList:true,subtree:true,characterData:true}); }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ quet(document.body); }); else quet(document.body);
})();
</script>
""" + s[_k65:]

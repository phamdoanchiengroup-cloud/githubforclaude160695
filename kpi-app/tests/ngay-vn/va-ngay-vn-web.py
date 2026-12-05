# -*- coding: utf-8 -*-
"""Vá Index.html – mục 65 (07/12, chủ dự án: "Trên web có rất nhiều chỗ đang để định dạng mm/dd/yyyy, chuyển hết về dd/mm/yyyy").
Nguyên nhân: ô <input type="date"> do trình duyệt vẽ theo ngôn ngữ máy (Chrome tiếng Anh -> mm/dd/yyyy); web không đặt được định dạng.
Cách làm: giữ ô ngày gốc (giá trị vẫn yyyy-mm-dd, mọi mã cũ chạy nguyên), giấu chữ gốc và vẽ đè chữ dd/mm/yyyy (::before + data-dd).
Áp cho mọi ô ngày trên trang, kể cả ô sinh sau (mảnh QuyTrinh / DonBan…) nhờ MutationObserver; gán .value bằng mã cũng tự cập nhật.
Chỉ bật trên trình duyệt nhân Chromium (Chrome, Edge, Cốc Cốc, Chrome Android) – nơi có lỗi; Safari / Firefox để nguyên. Kiểm thử: tests/ngay-vn-web.js"""
_k65 = s.rfind('</body>')
s = s[:_k65] + """<style>
/* 65. Ô ngày luôn hiện dd/mm/yyyy (07/12) */
html.dd-on input.dd-vn{position:relative}
html.dd-on input.dd-vn::-webkit-datetime-edit{color:transparent}
html.dd-on input.dd-vn::-webkit-datetime-edit-fields-wrapper{color:transparent}
html.dd-on input.dd-vn::-webkit-datetime-edit-day-field:focus,html.dd-on input.dd-vn::-webkit-datetime-edit-month-field:focus,html.dd-on input.dd-vn::-webkit-datetime-edit-year-field:focus{background:transparent;color:transparent}
html.dd-on input.dd-vn::before{content:attr(data-dd);position:absolute;left:var(--dd-pl,12px);top:50%;transform:translateY(-50%);color:var(--dd-mau,inherit);pointer-events:none;white-space:nowrap}
html.dd-on input.dd-vn.dd-rong::before{opacity:.55}
</style>
<script>
/* ===== 65. Ô NGÀY dd/mm/yyyy (07/12) ===== */
(function(){
  var ua=navigator.userAgent||''; if(!/Chrome\\/|CriOS|Edg\\//.test(ua)||/iPhone|iPad|iPod/.test(ua)) return;   /* Chromium máy tính + Android */
  document.documentElement.classList.add('dd-on');
  function vn(v){ return /^\\d{4}-\\d{2}-\\d{2}$/.test(v)?v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4):''; }
  function ve(el){ var t=vn(el.value); el.setAttribute('data-dd',t||'dd/mm/yyyy'); el.classList.toggle('dd-rong',!t); }
  function nang(el){ if(el.__dd) { ve(el); return; } el.__dd=1; el.classList.add('dd-vn');
    try{ var cs=getComputedStyle(el); el.style.setProperty('--dd-pl',(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.borderLeftWidth)||0)+'px'); el.style.setProperty('--dd-mau',cs.color); }catch(e){}
    el.addEventListener('input',function(){ ve(el); }); el.addEventListener('change',function(){ ve(el); }); ve(el); }
  window.ddNang=function(goc){ var a=(goc||document).querySelectorAll('input[type=date]'); for(var i=0;i<a.length;i++) nang(a[i]); };
  /* gán .value / .valueAsDate bằng mã -> cập nhật chữ */
  ['value','valueAsDate','valueAsNumber'].forEach(function(k){ var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,k); if(!d||!d.set) return;
    Object.defineProperty(HTMLInputElement.prototype,k,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){ d.set.call(this,v); if(this.__dd) ve(this); }}); });
  var hen=0; function quet(){ hen=0; ddNang(); }
  try{ new MutationObserver(function(){ if(!hen){ hen=1; (window.requestAnimationFrame||setTimeout)(quet); } }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',quet); else quet();
})();
</script>
""" + s[_k65:]

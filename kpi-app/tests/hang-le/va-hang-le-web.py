# -*- coding: utf-8 -*-
"""Vá Index.html – mục 62 (05/12): tab "Hàng lẻ" (hl) cho Lâm C160, Thắng C477, Linh C191 + chủ sở hữu. Giao diện ở mảnh QuyTrinh.html (tests/hang-le/hl-web.js).
Link trên tem (?hl=<mã cây>) đọc bằng google.script.url.getLocation sau khi đăng nhập. Kiểm thử: tests/hang-le-web.js"""
def _t62(cu, moi, dem=1):
    global s
    assert s.count(cu) == dem, ('mục 62: không thấy đúng %d chỗ' % dem, cu[:80], s.count(cu))
    s = s.replace(cu, moi)
_k62 = s.index('var TABS={'); _e62 = s.index('\n};', _k62); _ln62 = s[_k62:_e62].split('\n'); _d62 = 0
for _i, _l in enumerate(_ln62):
    if "['khvt','Kế hoạch vật tư']" in _l and "['hl'," not in _l:
        _ln62[_i] = _l.replace("['khvt','Kế hoạch vật tư']", "['khvt','Kế hoạch vật tư'],['hl','Hàng lẻ + POD']", 1); _d62 += 1
assert _d62 == 2, ('mục 62: cần 2 dòng TABS có khvt', _d62)
s = s[:_k62] + '\n'.join(_ln62) + s[_e62:]
_t62("  ['Sản xuất',['dh','khvt',", "  ['Sản xuất',['dh','khvt','hl',")
_t62("qt:vQT,dh:vDH,khvt:vKHVT,", "qt:vQT,dh:vDH,khvt:vKHVT,hl:vHL,")
_t62("  khvt:'<path", "  hl:'<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\"/><path d=\"M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2\"/>',\n  khvt:'<path")
_t62("return TABS[ME.vaiTro].filter(function(t){ return ME.laOwner || ", "return hlThemTab(TABS[ME.vaiTro]).filter(function(t){ if(t[0]==='hl') return hlCoXem(); return ME.laOwner || ")
_t62("function tenTab(k){var t=(TABS[ME.vaiTro]||[])", "function tenTab(k){var t=hlThemTab(TABS[ME.vaiTro]||[])")
_t62("    try{ comTai(); }catch(e){}\n", "    try{ comTai(); }catch(e){}\n    try{ hlLinkDoc(); }catch(e){}\n", 1)
_k62 = s.rfind('</body>')
s = s[:_k62] + """<script>
/* ===== 62. HÀNG LẺ + POD (05/12) – Lâm C160 (In UV), Thắng C477 (Hoàn thiện), Linh C191 (Đóng gói) + chủ sở hữu; giao diện ở mảnh QuyTrinh.html, máy chủ kiểm quyền ở layHangLe / hlQuet ===== */
function hlCoXem(){ return !!(ME&&(ME.laOwner||ME.hlBp||ME.vaiTro==='BH'||['C160','C477','C191'].indexOf(String(ME.maNV||'').toUpperCase())>=0)); }   /* 06/12: + người quét thay (máy chủ gửi ME.hlBp) */
function hlThemTab(a){ a=a||[]; if(!hlCoXem()||a.some(function(t){ return t[0]==='hl'; })) return a; return a.concat([['hl','Hàng lẻ + POD']]); }   /* người quét thay có vai trò không sẵn tab (vd. công nhân) */
function vHL(){
  if(!hlCoXem()){ $('main').innerHTML='<div class="alert a-wn">Tab này mở cho người phụ trách hàng lẻ.</div>'; return; }
  if(window.__qtDaNap){ hlVe(); return; }
  $('main').innerHTML='<div class="ptitle">Hàng lẻ + POD</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){ if(tabHienTai!=='hl')return; if(ok&&window.__qtDaNap){ hlVe(); return; }
    $('main').innerHTML='<div class="ptitle">Hàng lẻ + POD</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vHL()">Thử lại</button></div>'; });
}
/* Mở web bằng link trên tem QR: ?hl=<mã cây> */
function hlLinkDoc(){
  if(window.__hlLinkXong) return; window.__hlLinkXong=1;
  try{ google.script.url.getLocation(function(loc){ var id=loc&&loc.parameter&&loc.parameter.hl; if(!id) return; id=String(id).toLowerCase();
    if(!hlCoXem()||ME.vaiTro==='BH'){ hlXemMo(id); return; }   /* 05/12 tối: Bán hàng quét tem chỉ xem */   /* 06/12: người khác quét tem -> chỉ xem thông tin */
    var chay=function(){ if(!window.HL||!window.hlLinkXuLy) return setTimeout(chay,300); if(HL.d&&HL.d.ds) hlLinkXuLy(id); else { HL.cho=id; } };
    go('hl'); chay(); }); }catch(e){}
}
/* 06/12 (chủ dự án): mọi tài khoản quét tem QR đều xem được thông tin cây (chỉ xem) */
var HL_TTX={NHAN:'Nhận',GUI:'Gửi khách',HONG:'Báo hỏng',SUA:'Sửa trạng thái',CHUYEN_HT:'Chuyển tab HT'}, HL_BPX={UV:'In UV',HT:'Hoàn thiện',DG:'Đóng gói'};
function hlXemMo(id){ call('hlXem',[id],function(r){
  var cu=document.getElementById('hlXemN'); if(cu) cu.remove(); var n=document.createElement('div'); n.id='hlXemN'; n.setAttribute('role','dialog'); n.setAttribute('aria-label','Thông tin cây hàng lẻ');
  n.style.cssText='position:fixed;inset:0;z-index:9600;background:rgba(5,10,14,.7);display:flex;align-items:flex-start;justify-content:center;padding:60px 12px;overflow:auto';
  var x=r&&r.x, h='<div class="card" style="max-width:480px;width:100%;margin:0">';
  if(!r||!r.ok) h+='<div class="alert a-wn">'+esc((r&&r.msg)||'Không đọc được tem.')+'</div>';
  else if(!x) h+='<div class="alert a-wn">'+esc(r.msg)+'</div>';
  else h+='<div style="font-size:22px;font-weight:800">'+esc(x.ma)+(x.n>1?' · cây '+x.k+'/'+x.n:'')+'</div><div style="font-size:17px;font-weight:700">'+esc(x.sku||x.ten)+'</div>'+(x.sku?'<div style="color:var(--ink3)">'+esc(x.ten)+'</div>':'')+
    (x.custom?'<div style="background:#fff3c4;color:#5a4300;border-radius:6px;padding:6px 8px;margin:6px 0;font-size:15px">✎ '+esc(x.custom)+'</div>':'')+
    '<div style="margin-top:6px"><b>Trạng thái:</b> '+esc(x.tt||'')+(x.lyDo?' ('+esc(x.lyDo)+')':'')+'</div>'+(x.st==='HT'?'<div style="margin-top:4px">'+hlDuKienDG('HT',((r.ls||[]).filter(function(l){return l.hd==='NHAN'&&l.bp==='HT'}).map(function(l){return l.luc}).sort().pop())||'')+'</div>':'')+'<div><b>Kênh:</b> '+esc(x.kenh||'')+(x.han?' · <b>Hạn:</b> '+esc(x.han.slice(8,10)+'/'+x.han.slice(5,7))+(x.tre?' <b style="color:#e05b4f">(trễ)</b>':''):'')+'</div>';
  if(r&&r.ls&&r.ls.length) h+='<div style="margin-top:8px;font-size:13px"><b>Lịch sử</b>'+r.ls.map(function(l){ return '<div>'+esc(l.luc.slice(11)+' '+l.luc.slice(8,10)+'/'+l.luc.slice(5,7))+' · '+esc(HL_TTX[l.hd]||l.hd)+(l.bp&&HL_BPX[l.bp]?' '+HL_BPX[l.bp]:'')+(l.ve?' → làm lại '+esc(HL_BPX[l.ve]||l.ve):'')+(l.ai?' · '+esc(l.ai):'')+(l.gc?' · '+esc(l.gc):'')+'</div>'; }).join('')+'</div>';
  h+='<div style="text-align:right;margin-top:10px"><button class="btn" type="button" onclick="document.getElementById(\\'hlXemN\\').remove()">Đóng</button></div></div>';
  n.innerHTML=h; n.onclick=function(e){ if(e.target===n) n.remove(); }; document.body.appendChild(n); }); }
</script>
""" + s[_k62:]

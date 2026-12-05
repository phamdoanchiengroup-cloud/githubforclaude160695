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
_t62("return TABS[ME.vaiTro].filter(function(t){ return ME.laOwner || ", "return TABS[ME.vaiTro].filter(function(t){ if(t[0]==='hl') return hlCoXem(); return ME.laOwner || ")
_t62("    try{ comTai(); }catch(e){}\n", "    try{ comTai(); }catch(e){}\n    try{ hlLinkDoc(); }catch(e){}\n", 1)
_k62 = s.rfind('</body>')
s = s[:_k62] + """<script>
/* ===== 62. HÀNG LẺ + POD (05/12) – Lâm C160 (In UV), Thắng C477 (Hoàn thiện), Linh C191 (Đóng gói) + chủ sở hữu; giao diện ở mảnh QuyTrinh.html, máy chủ kiểm quyền ở layHangLe / hlQuet ===== */
function hlCoXem(){ return !!(ME&&(ME.laOwner||['C160','C477','C191'].indexOf(String(ME.maNV||'').toUpperCase())>=0)); }
function vHL(){
  if(!hlCoXem()){ $('main').innerHTML='<div class="alert a-wn">Tab này mở cho người phụ trách hàng lẻ.</div>'; return; }
  if(window.__qtDaNap){ hlVe(); return; }
  $('main').innerHTML='<div class="ptitle">Hàng lẻ + POD</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){ if(tabHienTai!=='hl')return; if(ok&&window.__qtDaNap){ hlVe(); return; }
    $('main').innerHTML='<div class="ptitle">Hàng lẻ + POD</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vHL()">Thử lại</button></div>'; });
}
/* Mở web bằng link trên tem QR: ?hl=<mã cây> */
function hlLinkDoc(){
  if(window.__hlLinkXong||!hlCoXem()) return; window.__hlLinkXong=1;
  try{ google.script.url.getLocation(function(loc){ var id=loc&&loc.parameter&&loc.parameter.hl; if(!id) return;
    var chay=function(){ if(!window.HL||!window.hlLinkXuLy) return setTimeout(chay,300); if(HL.d&&HL.d.ds) hlLinkXuLy(String(id).toLowerCase()); else { HL.cho=String(id).toLowerCase(); } };
    go('hl'); chay(); }); }catch(e){}
}
</script>
""" + s[_k62:]

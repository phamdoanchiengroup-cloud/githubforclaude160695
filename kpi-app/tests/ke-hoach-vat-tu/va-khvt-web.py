# -*- coding: utf-8 -*-
"""Vá Index.html – mục 59 (29/11): tab "Kế hoạch vật tư" cho ADMIN (chủ sở hữu + ban điều hành) và TP (trưởng phòng các xưởng).
Giao diện ở mảnh QuyTrinh.html (tests/ke-hoach-vat-tu/khvt-web.js, ghép trong quy-trinh/va-quy-trinh-web.py). Chạy cuối tests/va-index.py.
Kiểm thử: tests/khvt-web.js"""
import re as _re59
_m59 = _re59.findall(r"\['dh','Đơn hàng'\]", s)
assert len(_m59) >= 2, ('mục 59: không thấy tab Đơn hàng trong TABS', len(_m59))
def _t59(cu, moi, dem=1):
    global s
    assert s.count(cu) == dem, ('mục 59: không thấy đúng %d chỗ' % dem, cu[:80], s.count(cu))
    s = s.replace(cu, moi)
# chèn sau ['dh','Đơn hàng'] ở dòng ADMIN và TP của TABS
_k59 = s.index('var TABS={'); _e59 = s.index('\n};', _k59)
_tb59 = s[_k59:_e59]
_ln59 = _tb59.split('\n'); _dem59 = 0
for _i, _l in enumerate(_ln59):
    if (_l.startswith('  ADMIN:') or _l.startswith('  TP:') or _l.startswith('         ')) and "['dh','Đơn hàng']" in _l and "['khvt'" not in _l:
        _ln59[_i] = _l.replace("['dh','Đơn hàng']", "['dh','Đơn hàng'],['khvt','Kế hoạch vật tư']", 1); _dem59 += 1
assert _dem59 == 2, ('mục 59: cần đúng 2 dòng TABS (ADMIN, TP) có Đơn hàng', _dem59)
s = s[:_k59] + '\n'.join(_ln59) + s[_e59:]
_t59("  ['Sản xuất',['dh',", "  ['Sản xuất',['dh','khvt',")
_t59("qt:vQT,dh:vDH,", "qt:vQT,dh:vDH,khvt:vKHVT,")
_t59("  kyn:'<path", "  khvt:'<path d=\"M4 7l8-4 8 4-8 4z\"/><path d=\"M4 12l8 4 8-4\"/><path d=\"M4 17l8 4 8-4\"/>',\n  kyn:'<path")
_k59 = s.rfind('</body>')
s = s[:_k59] + """<script>
/* ===== 59. KẾ HOẠCH VẬT TƯ (29/11) – chủ sở hữu, ban điều hành, trưởng phòng; giao diện ở mảnh QuyTrinh.html (máy chủ kiểm quyền ở layMucDongGay / layDonHangXuong) ===== */
function vKHVT(){
  if(!ME||!(ME.vaiTro==='ADMIN'||ME.vaiTro==='TP')){ $('main').innerHTML='<div class="alert a-wn">Tab này mở cho chủ sở hữu, ban điều hành và trưởng phòng.</div>'; return; }
  if(window.__qtDaNap){ khvtVe(); return; }
  $('main').innerHTML='<div class="ptitle">Kế hoạch vật tư</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){
    if(tabHienTai!=='khvt')return;
    if(ok&&window.__qtDaNap){ khvtVe(); return; }
    $('main').innerHTML='<div class="ptitle">Kế hoạch vật tư</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vKHVT()">Thử lại</button></div>';
  });
}
</script>
""" + s[_k59:]

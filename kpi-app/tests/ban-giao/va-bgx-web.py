# -*- coding: utf-8 -*-
"""Vá Index.html – mục 64 (06/12): tab "Bàn giao xưởng" (bgx) cho TP / PP các xưởng + ban điều hành. Giao diện ở mảnh QuyTrinh.html (tests/ban-giao/bgx-web.js).
Chạy sau mục 63. Kiểm thử: tests/ban-giao-web.js"""
def _t64(cu, moi, dem=1):
    global s
    assert s.count(cu) == dem, ('mục 64: không thấy đúng %d chỗ' % dem, cu[:80], s.count(cu))
    s = s.replace(cu, moi)
_k64 = s.index('var TABS={'); _e64 = s.index('\n};', _k64)
_b64 = s[_k64:_e64]; assert _b64.count("['sldg','Sản lượng Đóng gói']") == 2, 'mục 64: cần 2 dòng TABS có sldg'
s = s[:_k64] + _b64.replace("['sldg','Sản lượng Đóng gói']", "['sldg','Sản lượng Đóng gói'],['bgx','Bàn giao xưởng']") + s[_e64:]
_t64("  ['Sản xuất',['dh','khvt','hl','sldg',", "  ['Sản xuất',['dh','khvt','hl','sldg','bgx',")
_t64("sldg:vSLDG,", "sldg:vSLDG,bgx:vBGX,")
_t64("  sldg:'<path", "  bgx:'<path d=\"M4 7h11l-3-3M20 17H9l3 3\"/>',\n  sldg:'<path")
_k64 = s.rfind('</body>')
s = s[:_k64] + """<script>
/* ===== 64. BÀN GIAO XƯỞNG (06/12) – Dealer / Kho / Nội địa / OEM theo mã SP + số lượng; giao diện ở mảnh QuyTrinh.html, máy chủ kiểm quyền ở layBGX / taoBGX / nhanBGX ===== */
function vBGX(){
  if(window.__qtDaNap){ bgxTai(); return; }
  $('main').innerHTML='<div class="ptitle">Bàn giao xưởng</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){ if(tabHienTai!=='bgx')return; if(ok&&window.__qtDaNap){ bgxTai(); return; }
    $('main').innerHTML='<div class="ptitle">Bàn giao xưởng</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vBGX()">Thử lại</button></div>'; });
}
</script>
""" + s[_k64:]

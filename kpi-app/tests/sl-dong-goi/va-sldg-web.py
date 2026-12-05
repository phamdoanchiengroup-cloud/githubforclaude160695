# -*- coding: utf-8 -*-
"""Vá Index.html – mục 63 (06/12): tab "Sản lượng Đóng gói" (sldg) – sổ pcs riêng của TP Đóng gói Tuyết Anh (C069) + ban điều hành.
Giao diện: tests/sl-dong-goi/sldg-web.js. Chạy sau mục 62 (hàng lẻ). Kiểm thử: tests/sldg-web.js"""
def _t63(cu, moi, dem=1):
    global s
    assert s.count(cu) == dem, ('mục 63: không thấy đúng %d chỗ' % dem, cu[:80], s.count(cu))
    s = s.replace(cu, moi)
_k63 = s.index('var TABS={'); _e63 = s.index('\n};', _k63)
_b63 = s[_k63:_e63]; assert _b63.count("['hl','Hàng lẻ + POD']") == 2, 'mục 63: cần 2 dòng TABS có hl'
s = s[:_k63] + _b63.replace("['hl','Hàng lẻ + POD']", "['hl','Hàng lẻ + POD'],['sldg','Sản lượng Đóng gói']") + s[_e63:]
_t63("  ['Sản xuất',['dh','khvt','hl',", "  ['Sản xuất',['dh','khvt','hl','sldg',")
_t63("hl:vHL,", "hl:vHL,sldg:vSLDG,")
_t63("  hl:'<rect", "  sldg:'<path d=\"M3 8l9-5 9 5v8l-9 5-9-5z\"/><path d=\"M3 8l9 5 9-5M12 13v8\"/>',\n  hl:'<rect")
_t63("if(t[0]==='hl') return hlCoXem(); ", "if(t[0]==='hl') return hlCoXem(); if(t[0]==='sldg') return sldgCoXem(); ")
_k63 = s.rfind('</body>')
s = s[:_k63] + '<script>\n' + io.open(os.path.join(D, 'sl-dong-goi', 'sldg-web.js'), encoding='utf-8').read() + '</script>\n' + s[_k63:]

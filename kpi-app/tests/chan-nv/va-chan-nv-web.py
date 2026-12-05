# -*- coding: utf-8 -*-
"""Vá Index.html (07/12): ẩn tab theo mã NV (C077) – máy chủ chặn thật ở tests/chan-nv/chan-nv.gs."""
R("function dsTabHienCo(){", """var CHAN_NV_WEB={C077:['nk','khvt','bgx','dx','ns']};   /* 07/12 (chủ dự án): Phó GĐ Lê Công Hiếu không dùng 5 mục này */
function chanTabWeb(k){var c=CHAN_NV_WEB[String((ME&&ME.maNV)||'').trim().toUpperCase()];return !!(c&&c.indexOf(k)>=0);}
function dsTabHienCo(){ return dsTabHienCo0().filter(function(t){return !chanTabWeb(t[0]);}); }
function dsTabHienCo0(){""")
R("function go(k,btn){\n", "function go(k,btn){\n  if(chanTabWeb(k)) k='homnay';   // 07/12: tab bị chặn theo mã NV\n")

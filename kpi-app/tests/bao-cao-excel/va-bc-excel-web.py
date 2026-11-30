# -*- coding: utf-8 -*-
"""Vá Index.html – mục 60 (30/11, chủ dự án): nút "Tải Excel" ở khung Báo cáo tháng (cạnh Tải PDF / Xem & in).
Mã ở tests/bao-cao-excel/bc-excel-web.js. Kiểm thử: tests/bc-excel-web.js"""
def _t60(cu, moi):
    global s
    assert s.count(cu) == 1, ('mục 60: không thấy đúng 1 chỗ', cu[:80], s.count(cu))
    s = s.replace(cu, moi)
_t60("""'<button class="btn" onclick="taiBaoCaoUI(\\'html\\')">Xem &amp; in</button></div></div>'+""",
     """'<button class="btn" onclick="taiBaoCaoUI(\\'html\\')">Xem &amp; in</button>'+
    '<button class="btn" id="bc_excel" onclick="taiBaoCaoExcel()">Tải Excel</button></div></div>'+""")
_t60("/* Fallback: tải nội dung HTML thành file */",
     io.open(os.path.join(D, 'bao-cao-excel', 'bc-excel-web.js'), encoding='utf-8').read() + "\n/* Fallback: tải nội dung HTML thành file */")

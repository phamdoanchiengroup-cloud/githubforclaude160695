# -*- coding: utf-8 -*-
"""Vá Index.html – 29/11 (chủ dự án chọn làm cả 14 tiện ích): chèn CSS + JS của tests/tien-ich/tien-ich-web.html trước </body> CUỐI
(sau mọi script khác vì bọc lại call / duyetDaChonSL). Chạy bằng exec() ở CUỐI tests/va-index.py (mục 57)."""
_k = s.rfind('</body>')
assert _k > 0 and 'tienIch2911' not in s, 'va-tien-ich-web: không thấy </body> hoặc đã vá'
s = s[:_k] + io.open(os.path.join(D, 'tien-ich', 'tien-ich-web.html'), encoding='utf-8').read() + '\n' + s[_k:]

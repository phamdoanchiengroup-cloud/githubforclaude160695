# -*- coding: utf-8 -*-
"""01/12 (chủ dự án): chữ HIỂN THỊ trên web / email / thông báo máy chủ KHÔNG dùng "Chủ sở hữu" → "Ban điều hành".
Chỉ đổi trong chuỗi + chữ HTML; GIỮ NGUYÊN chú thích // và /* */ (để người sửa mã còn phân biệt tài khoản chủ sở hữu = laOwner với vai ADMIN).
Gọi ở cuối mỗi bước sinh file (Index.html, QuyTrinh.html, DonBan.html, SoDo.html, Code.gs)."""
import re as _re
_BDH = 'Ban điều hành'
_GOP = [  # ghép đôi → 1 cụm, tránh "Ban điều hành, ban điều hành"
    r'chủ sở hữu(?: hệ thống)?\s*(?:,|và|/|\+|hoặc|&amp;|&)\s*(?:các\s+)?ban điều hành(?:\s*\(GĐSX\))?',
    r'ban điều hành\s*(?:,|và|/|\+|hoặc|&amp;|&)\s*chủ sở hữu',
    r'chủ sở hữu hệ thống',
]
def _doi_doan(t):
    if 'sở hữu' not in t.lower() and 'SỞ HỮU' not in t: return t
    for g in _GOP: t = _re.sub(g, _BDH, t, flags=_re.I)
    t = t.replace('CHỦ SỞ HỮU', 'BAN ĐIỀU HÀNH')
    return _re.sub(r'chủ sở hữu', _BDH, t, flags=_re.I)
def doi_chu(src):
    """Quét kiểu JS: bỏ qua chú thích // ... và /* ... */, đổi phần còn lại (chuỗi, chữ HTML)."""
    if 'sở hữu' not in src.lower() and 'SỞ HỮU' not in src: return src
    ra, i, n, dau = [], 0, len(src), 0
    tt = None   # None | "'" | '"' | '`'
    while i < n:
        c = src[i]
        if tt:
            if c == '\\': i += 2; continue
            if c == tt or (c == '\n' and tt != '`'): tt = None
            i += 1; continue
        if c in '\'"`': tt = c; i += 1; continue
        if c == '/' and i + 1 < n and src[i + 1] in '/*' and not (i > 0 and src[i - 1] == ':'):   # bỏ "https://"
            ra.append(_doi_doan(src[dau:i]))
            j = src.find('\n', i) if src[i + 1] == '/' else src.find('*/', i + 2)
            j = n if j < 0 else (j if src[i + 1] == '/' else j + 2)
            ra.append(src[i:j]); i = dau = j; continue
        i += 1
    ra.append(_doi_doan(src[dau:]))
    return ''.join(ra)

# -*- coding: utf-8 -*-
"""Vá Code.gs (07/12, định dạng ngày chung dd/mm/yyyy): "đăng nhập cuối" ở tab Tài khoản là String(Date).slice(0,19) -> "Tue Aug 11 2026 09:" (kiểu Mỹ, cụt giờ).
Đổi sang yyyy-MM-dd HH:mm:ss theo giờ VN; web tự hiện 11/08/2026 09:05 (mục 65b)."""
_cu = "LanDangNhapCuoi: x.LanDangNhapCuoi ? String(x.LanDangNhapCuoi).slice(0, 19).replace('T', ' ') : ''"
assert s.count(_cu) == 1, 'va-ngay-vn: không thấy dòng LanDangNhapCuoi'
s = s.replace(_cu, "LanDangNhapCuoi: x.LanDangNhapCuoi ? (x.LanDangNhapCuoi instanceof Date ? Utilities.formatDate(x.LanDangNhapCuoi, TZ_VN, 'yyyy-MM-dd HH:mm:ss') : String(x.LanDangNhapCuoi).slice(0, 19).replace('T', ' ')) : ''")

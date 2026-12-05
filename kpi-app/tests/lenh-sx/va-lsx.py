# -*- coding: utf-8 -*-
"""Vá Code.gs (05/12): đổi khóa nhớ tạm đơn hàng để bỏ bản cũ còn coi NỘI ĐỊA là "tab mới" (gây 2 nút Nội địa). Chạy cuối tests/va-code.py."""
assert s.count("var DH_DON_KHOA = 'DH_DON_v19';") == 1, 'va-lsx: không thấy DH_DON_v19'
s = s.replace("var DH_DON_KHOA = 'DH_DON_v19';", "var DH_DON_KHOA = 'DH_DON_v20';   // v20 (05/12): bỏ A ĐÔNG, NỘI ĐỊA vào DH_TABS, tên tab so không dấu", 1)

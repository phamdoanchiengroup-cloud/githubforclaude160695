# -*- coding: utf-8 -*-
"""Vá Code.gs (05/12): theo dõi hàng lẻ + POD bằng tem QR – nối tests/hang-le/hang-le.gs. Chạy cuối tests/va-code.py."""
s = s.rstrip('\n') + '\n\n' + io.open(os.path.join(os.path.dirname(__file__), 'hang-le', 'hang-le.gs'), encoding='utf-8').read()
# 06/12: người quét thay – bản đồ quyền gửi về web (me.hlBp) + cho tải mảnh QuyTrinh dù vai trò không có trong MANH_GD
def _thay(cu, moi):
    global s
    assert s.count(cu) == 1, ('va-hang-le: không thấy đúng 1 chỗ', cu[:70])
    s = s.replace(cu, moi)
_thay("  me.banMay = KPI_BAN_MAY;\n", "  me.banMay = KPI_BAN_MAY;\n  try { me.hlBp = hlBpCua_(me.maNV); } catch (eHL) { me.hlBp = ''; }   // 06/12: hàng lẻ – bộ phận quét (người chính / người quét thay)\n")
_thay("  if (vt && vt.indexOf(me.vaiTro) < 0 && vt.indexOf(me.vaiTroGoc) < 0) return sach_({ ok: false, msg: 'Tài khoản không xem được phần này.' });\n  // Đọc nội dung thô",
      "  if (ten === 'QuyTrinh' && (hlBpCua_(me.maNV) || me.vaiTro === 'BH')) vt = null;   // 05/12 tối: + Bán hàng (tab Hàng lẻ chỉ xem)   // 06/12: người quét thay hàng lẻ (có thể là công nhân) cần giao diện quét\n  if (vt && vt.indexOf(me.vaiTro) < 0 && vt.indexOf(me.vaiTroGoc) < 0) return sach_({ ok: false, msg: 'Tài khoản không xem được phần này.' });\n  // Đọc nội dung thô")

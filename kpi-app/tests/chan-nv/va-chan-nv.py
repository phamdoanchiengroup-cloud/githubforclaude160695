# -*- coding: utf-8 -*-
"""Vá Code.gs (07/12): chặn tab theo mã NV (C077) + Đơn hàng chỉ xem. Chạy cuối tests/va-code.py (trước doi-chu)."""
import re as _re
s = s.rstrip('\n') + '\n\n' + io.open(os.path.join(os.path.dirname(__file__), 'chan-nv', 'chan-nv.gs'), encoding='utf-8').read()

_CHAN = {
    'nk': ['chotCa', 'tuChoiNhieu', 'banDieuHanhTuChoi', 'banDieuHanhTuChoiNhieu'],
    'khvt': ['layMucDongGay'],
    'bgx': ['layBGX', 'taoBGX', 'nhanBGX'],
    'dx': ['duyetDeXuat', 'duyetTatCaDeXuat', 'luuDinhMuc', 'suaCongDoan', 'banDieuHanhSuaDinhMuc', 'banDieuHanhSuaDinhMucNhieu'],
    'ns': ['luuNhanSu', 'suaNhanSu', 'duyetSuaHoSo', 'duyetTatCaSuaHoSo', 'layNhanSuNgoaiSX', 'capNhatNgoaiSXTuFile', 'thongKeHoSoThieu'],
}
def _chen(ten, dong):
    global s
    m = list(_re.finditer(r'\nfunction ' + ten + r'\(token[^)]*\) \{\n', s))
    if len(m) != 1:
        sys.exit('chan-nv: hàm %s xuất hiện %d lần' % (ten, len(m)))
    k = m[0].end()
    s = s[:k] + '  ' + dong + '\n' + s[k:]
for _tab, _ds in _CHAN.items():
    for _f in _ds:
        _chen(_f, "var __chan = chanTab_(token, '%s'); if (__chan) return __chan;   // 07/12: chặn theo mã NV" % _tab)
_chen('hoSoNhanVien', "var __chan = chanTab_(token, 'ns', maNV); if (__chan) return __chan;   // 07/12: chặn theo mã NV (hồ sơ mình vẫn xem)")

# Đơn hàng chỉ xem
R("return { me: me, bp: bp, xemTatCa: true, sua: me.laOwner ? ['*'] : (bp ? [bp] : []), thay: !!me.laOwner, note: dhCoNote_(me) };",
  "if (dhChiXem_(me)) return { me: me, bp: '', xemTatCa: true, sua: [], thay: false, note: false, chiXem: true };   // 07/12: C077 chỉ xem\n"
  "  return { me: me, bp: bp, xemTatCa: true, sua: me.laOwner ? ['*'] : (bp ? [bp] : []), thay: !!me.laOwner, note: dhCoNote_(me) };")
for _f in ['luuDonGiaoNhan', 'luuBTPDon', 'luuGhiChuDon', 'luuUuTienDon', 'lamMoiTab10', 'luuCotPhuDon', 'luuBangDon', 'luuHanRieng', 'huyBotDon', 'hoanTacHuyDon']:
    m = list(_re.finditer(r'\nfunction ' + _f + r'\(token[^)]*\) \{\n  var q = dhQuyenDon_\(token\); if \(q\.loi\) return q\.loi;[^\n]*\n', s))
    if len(m) != 1:
        sys.exit('chan-nv: %s %d' % (_f, len(m)))
    k = m[0].end()
    s = s[:k] + "  if (q.chiXem) return sach_({ ok: false, msg: 'Tài khoản của bạn chỉ được xem tab Đơn hàng, không sửa.' });   // 07/12\n" + s[k:]
R("function dhCoUu_(me) { if (!me ||", "function dhCoUu_(me) { if (!me || dhChiXem_(me) ||")
R("function dhCoNote_(me) {", "function dhCoNote_(me) {\n  if (dhChiXem_(me)) return false;   // 07/12")

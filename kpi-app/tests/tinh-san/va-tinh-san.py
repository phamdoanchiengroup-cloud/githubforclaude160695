# -*- coding: utf-8 -*-
"""Vá Code.gs – tính sẵn phân tích định mức mỗi giờ (29/11). Chạy bằng exec() cuối tests/va-code.py. Kiểm thử: tests/tinh-san.js"""
def _ts(cu, moi):
    global s
    assert s.count(cu) == 1, ('tính sẵn: không thấy đúng 1 chỗ', cu[:90], s.count(cu))
    s = s.replace(cu, moi)
_ts("""function phanTichDinhMuc(token, kieu, giaTri) {
  var me = docPhien_(token);
  if (!me) return sach_({ ok:false, hetHan:true, msg:'Phiên đăng nhập đã hết hạn.' });
""", """function phanTichDinhMuc(token, kieu, giaTri, lamMoi) {   // 29/11: lamMoi = bấm ↻ tính lại ngay
  var me = docPhien_(token);
  if (!me) return sach_({ ok:false, hetHan:true, msg:'Phiên đăng nhập đã hết hạn.' });
  if (kieu === 'thang' && (me.laOwner || me.vaiTro === 'TP')) { var ts = dmtsLay_(giaTri, me, !!lamMoi); if (ts) return sach_(ts); }   // bản tính sẵn mỗi giờ
""")
_ts("try { ldCaiLich_(); } catch (e) {} }", "try { ldCaiLich_(); } catch (e) {} try { dmtsCaiLich_(); } catch (e) {} }   // + lịch tính sẵn định mức mỗi giờ (29/11)")
s = s.rstrip('\n') + '\n\n' + io.open(os.path.join(os.path.dirname(__file__), 'tinh-san', 'tinh-san.gs'), encoding='utf-8').read()

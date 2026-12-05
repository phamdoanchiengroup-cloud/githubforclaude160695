/* ===== CHẶN TAB THEO MÃ NHÂN VIÊN (07/12, chủ dự án) =====
   C077 (Phó GĐ Lê Công Hiếu): không dùng Nhật ký, Kế hoạch vật tư, Bàn giao xưởng, Duyệt định mức, Nhân sự;
   tab Đơn hàng chỉ xem (không sửa, không ghi Note, không gắn ưu tiên / hạn riêng).
   Web ẩn tab theo CHAN_NV_WEB (Index.html); máy chủ chặn ở từng hàm qua chanTab_(). */
var CHAN_NV = { C077: { tab: ['nk', 'khvt', 'bgx', 'dx', 'ns'], dhChiXem: true } };
function chanNVCua_(me) { return me ? CHAN_NV[String(me.maNV || '').trim().toUpperCase()] || null : null; }
function chanTab_(token, tab, maXem) {
  var me = null; try { me = docPhien_(token); } catch (e) { me = null; }
  var c = chanNVCua_(me);
  if (!c || c.tab.indexOf(tab) < 0) return null;
  if (maXem !== undefined && String(maXem) === String(me.maNV)) return null;   // hồ sơ của chính mình vẫn xem được
  return sach_({ ok: false, msg: 'Tài khoản của bạn không được dùng mục này.' });
}
function dhChiXem_(me) { var c = chanNVCua_(me); return !!(c && c.dhChiXem); }

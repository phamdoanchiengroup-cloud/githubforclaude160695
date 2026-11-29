/* ===== KẾ HOẠCH VẬT TƯ (29/11, chủ dự án) =====
   Tab riêng cho chủ sở hữu, ban điều hành (GĐSX) và trưởng phòng các xưởng: số chuôi / ngọn / ren / phíp / tip cần làm,
   việc từng bộ phận, theo tháng (đơn mới vào, đơn hoàn tất, trung bình) và hao hụt (hỏng làm bù).
   Số đơn tính ở trình duyệt từ cùng dữ liệu tab Đơn hàng (layDonHangXuong + layDonHoanThien). Máy chủ chỉ cấp thêm 5 mục chính
   (chuôi · ngọn · ren · phíp · tip) của bản cấu hình ĐÃ DUYỆT (hiệu lực) mỗi dòng gậy – không kèm số đo (tài liệu mật vẫn chỉ 4 mã NV). */
function layMucDongGay(token) {
  var q = dhQuyenDon_(token); if (q.loi) return q.loi;
  var muc = {}, ds = [];
  try { ds = ss_().getSheetByName(CG_SHEET) ? doc_(CG_SHEET) : []; } catch (e) { ds = []; }
  ds.forEach(function(r) {
    if (r.TrangThai !== 'Hiệu lực') return;
    var m = {};
    try { m = (JSON.parse(r.DuLieu || '{}') || {}).muc || {}; } catch (e) { m = {}; }
    var o = {};
    ['chuoi', 'ngon', 'ren', 'phip', 'tip'].forEach(function(k) { var v = String(m[k] == null ? '' : m[k]).trim(); if (v) o[k] = v.slice(0, 80); });
    if (Object.keys(o).length) { o.pb = Number(r.PhienBan) || 0; muc[String(r.MaDong)] = o; }
  });
  return sach_({ ok: true, muc: muc, luc: Utilities.formatDate(new Date(), TZ_VN, 'HH:mm dd/MM') });
}

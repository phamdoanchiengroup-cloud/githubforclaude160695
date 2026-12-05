# -*- coding: utf-8 -*-
"""Vá Code.gs – 29/11 (chủ dự án): email báo cáo buổi sáng gửi 7h30 thứ 2 – thứ 7 (thay 8h), thân email giữ bản tóm tắt,
đính kèm PDF + HTML "Báo cáo lãnh đạo" đầy đủ như bản gửi Giám đốc sản xuất (bao-cao-sang.gs chạy lại mã báo cáo của web).
Chạy bằng exec() ở CUỐI tests/va-code.py."""
def _R(a, b, n=1):
    global s
    assert s.count(a) == n, ('va-bao-cao-sang: không thấy / thấy nhiều', s.count(a), a[:90])
    s = s.replace(a, b)
# 1) lịch 7h30: cờ cài lịch đổi thành '730' -> máy chủ đã cài lịch 8h sẽ tự xóa lịch cũ, cài lịch mới (lần đầu chủ sở hữu mở tab Đơn hàng / lần gửi thử)
_R("""  if (p.getProperty('DH_EMAIL_TAT') === '1' || p.getProperty('DH_EMAIL_CAI') === '1') return;
  if (!ScriptApp.getProjectTriggers().some(function(t) { return t.getHandlerFunction() === DH_EMAIL_HAM; }))
    ScriptApp.newTrigger(DH_EMAIL_HAM).timeBased().atHour(8).everyDays(1).inTimezone(TZ_VN).create();
  p.setProperty('DH_EMAIL_CAI', '1');""",
"""  if (p.getProperty('DH_EMAIL_TAT') === '1' || p.getProperty('DH_EMAIL_CAI') === '730') return;
  var L = LockService.getScriptLock(); if (!L.tryLock(10000)) return;   // 29/11: nhiều người mở web cùng lúc không cài 2 lịch
  try {
    if (p.getProperty('DH_EMAIL_TAT') === '1' || p.getProperty('DH_EMAIL_CAI') === '730') return;
    ScriptApp.getProjectTriggers().forEach(function(t) { if (t.getHandlerFunction() === DH_EMAIL_HAM) ScriptApp.deleteTrigger(t); });   // 29/11: bỏ lịch 8h cũ
    ScriptApp.newTrigger(DH_EMAIL_HAM).timeBased().atHour(7).nearMinute(30).everyDays(1).inTimezone(TZ_VN).create();   // 29/11 (chủ dự án): 7h30
    p.setProperty('DH_EMAIL_CAI', '730');
  } finally { L.releaseLock(); }""")
# lần chạy theo lịch: giữ chỗ trong ngày (khóa ngắn) -> lỡ có 2 lịch cũng chỉ 1 email
_R("""  if (!noiBo_(e)) return chanWeb_('EMAIL_DON_HANG_8H');
  try { dhGuiEmail_(false); }""",
"""  if (!noiBo_(e)) return chanWeb_('EMAIL_DON_HANG_8H');
  var P = PropertiesService.getScriptProperties(), hnG = homNayVN_(), L = LockService.getScriptLock();   // 29/11: lỡ có 2 lịch cùng chạy thì chỉ 1 lần gửi
  if (!L.tryLock(5000)) return;
  try { if (P.getProperty('DH_EMAIL_GIU') === hnG || P.getProperty('DH_EMAIL_LAN') === hnG) return; P.setProperty('DH_EMAIL_GIU', hnG); } finally { L.releaseLock(); }
  try { dhGuiEmail_(false); }""")
_R("msg: bat ? 'Đã bật email 8h sáng thứ 2 – thứ 7.' : 'Đã tắt email 8h.'", "msg: bat ? 'Đã bật email 7h30 sáng thứ 2 – thứ 7.' : 'Đã tắt email 7h30.'")
_R("ghiLog_(q.me, 'Email đơn hàng 8h', bat ? 'bật' : 'tắt', '', '');", "ghiLog_(q.me, 'Email đơn hàng 7h30', bat ? 'bật' : 'tắt', '', '');")
# gửi thử cũng cài lại lịch 7h30 (để không phải chờ mở tab)
_R("  try { var to = dhGuiEmail_(true); return sach_({ ok: true, msg: 'Đã gửi thử tới ' + to + '.' }); }",
   "  try { dhCaiEmail_(); } catch (eC) {}   // 29/11: chuyển lịch 8h cũ sang 7h30\n  try { var to = dhGuiEmail_(true); return sach_({ ok: true, msg: 'Đã gửi thử tới ' + to + ' (kèm báo cáo đầy đủ PDF + HTML).' }); }")
# 2) đính kèm báo cáo đầy đủ
_R("  MailApp.sendEmail({ to: to, subject: (thu ? '[Thử] ' : '') + 'Báo cáo sản xuất ' + ng(hn) + ' · ' + tre.length + ' đơn trễ · Đóng gói ' + (homQua ? so(dg[homQua]) : 0) + ' sp', htmlBody: h, name: 'Hệ thống KPI sản xuất' });",
"""  var dk = { tep: [], loi: '' }; try { dk = bcsDinhKem_(hn); } catch (eBC) { dk.loi = 'Không tạo được báo cáo đầy đủ: ' + (eBC && eBC.message || eBC); }   // 29/11
  var ghiDK = dk.tep.length ? '<b>Báo cáo bản Phó Tổng Giám đốc</b> (rút gọn, có nhân sự – như nút "Báo cáo Phó TGĐ" trên web, số chốt tới hết hôm qua): file PDF đính kèm; file .html mở bằng trình duyệt để xem / in đẹp nhất.' + (dk.giay != null ? ' <span style="color:#5b6670">(tạo trong ' + dk.giay + ' giây)</span>' : '') + (dk.loi ? ' <span style="color:#b42a25">' + e(dk.loi) + '</span>' : '') : '<span style="color:#b42a25">' + e(dk.loi) + '</span>';
  h = h.replace('<div style="padding:16px 20px">', '<div style="padding:16px 20px"><div style="font-size:12.5px;background:#f1f5f4;border-left:3px solid #0b7a73;border-radius:6px;padding:8px 10px;margin:0 8px 6px">' + ghiDK + '</div>');
  MailApp.sendEmail({ to: to, subject: (thu ? '[Thử] ' : '') + 'Báo cáo sản xuất ' + ng(hn) + ' · ' + tre.length + ' đơn trễ · Đóng gói ' + (homQua ? so(dg[homQua]) : 0) + ' sp', htmlBody: h, attachments: dk.tep, name: 'Hệ thống KPI sản xuất' });""")
_R("Gửi tự động 8h sáng thứ 2 – thứ 7 (trừ ngày lễ)", "Gửi tự động 7h30 sáng thứ 2 – thứ 7 (trừ ngày lễ)")
s = s.rstrip() + '\n' + io.open(os.path.join(os.path.dirname(__file__), 'bao-cao-sang', 'bao-cao-sang.gs'), encoding='utf-8').read()
# 3) 05/12 (chủ dự án): "thay đổi so với hôm trước" – lưu số mỗi ngày (tab LichSuNgay) + phần so sánh trong thân email
_R("""  h += '<div style="font-size:12px;font-weight:600;color:#0b4f4a;border-left:3px solid #0b7a73;padding-left:8px;margin:14px 0 6px">THEO KÊNH</div>""",
"""  var chupNay = null, chupTruoc = null; try { chupNay = bcsChupTu_(d, hn); chupTruoc = bcsChupTruoc_(hn); h += bcsSoSanhHtml_(chupNay, chupTruoc, e, so); } catch (eSS) { h += '<div style="font-size:12px;color:#b42a25;margin:10px 0">Chưa so được với hôm trước: ' + e(eSS && eSS.message || eSS) + '</div>'; }   // 05/12
  h += '<div style="font-size:12px;font-weight:600;color:#0b4f4a;border-left:3px solid #0b7a73;padding-left:8px;margin:14px 0 6px">THEO KÊNH</div>""")
_R("""  if (!thu) p.setProperty('DH_EMAIL_LAN', hn);
  return to;""",
"""  if (!thu) p.setProperty('DH_EMAIL_LAN', hn);
  try { if (chupNay) bcsLuuChup_(chupNay); } catch (eL) {}   // 05/12: lưu số hôm nay để mai so sánh
  return to;""")
_R("""  MailApp.sendEmail({ to: to, subject: (thu ? '[Thử] ' : '') + 'Báo cáo sản xuất ' + ng(hn) + ' · ' + tre.length + ' đơn trễ · Đóng gói ' + (homQua ? so(dg[homQua]) : 0) + ' sp',""",
"""  var tdCl = chupNay && chupTruoc ? chupNay.t.thieu - chupTruoc.t.thieu : null;   // 05/12: chênh so với hôm trước lên tiêu đề
  MailApp.sendEmail({ to: to, subject: (thu ? '[Thử] ' : '') + 'Báo cáo sản xuất ' + ng(hn) + ' · ' + tre.length + ' đơn trễ · Đóng gói ' + (homQua ? so(dg[homQua]) : 0) + ' sp' + (tdCl != null ? ' · còn thiếu ' + (tdCl > 0 ? '+' : tdCl < 0 ? '−' : '±') + so(Math.abs(tdCl)) + ' so với hôm trước' : ''),""")
# lượt cập nhật mỗi giờ của Sheet tóm tắt cũng lưu số hôm nay (để email 7h30 so với cuối ngày hôm trước)
_R("""  dttGhi_(ss, 'DeNghi', [['Mã đơn', 'Tab', 'Người đề nghị', 'Lúc', 'Lý do', 'Khách cần trước']].concat(dn));""",
"""  dttGhi_(ss, 'DeNghi', [['Mã đơn', 'Tab', 'Người đề nghị', 'Lúc', 'Lý do', 'Khách cần trước']].concat(dn));
  try { bcsLuuChup_(bcsChupTu_(D.d, D.hn)); } catch (eLS) {}   // 05/12: số mỗi ngày cho phần "so với hôm trước" của email 7h30""")

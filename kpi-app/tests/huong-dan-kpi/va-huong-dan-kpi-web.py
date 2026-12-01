# -*- coding: utf-8 -*-
"""Vá Index.html – mục 61 (01/12, chủ dự án "sửa trên web cho khớp"): trang Cẩm nang (CN / TP / ADMIN) + khung "Cách tính KPI quản lý"
ghi đúng công thức đang chạy (khớp tài liệu kpi-app/thong-bao/quy-dinh-cach-cham-kpi.html):
CN 70/20/5/5, trần 150%; chuyên cần theo chấm công; xếp loại theo thứ hạng xưởng; TP/PP 40/10/40/10, trần xưởng 130%, Vận hành theo tỷ lệ lượt lỗi, ngưỡng A+/A/B/C.
Kiểm thử: tests/huong-dan-kpi-web.js"""
def _t61(cu, moi, dem=1):
    global s
    assert s.count(cu) == dem, ('mục 61: không thấy đúng %d chỗ' % dem, cu[:90], s.count(cu))
    s = s.replace(cu, moi)
_C = '<div class="pct" style="color:var(--%s)">%s</div><div class="nm">%s</div><div class="ds">%s</div>'
# --- CN: 4 thẻ trọng số
_t61(_C % ('cyan','40%','Sản lượng','Làm nhiều so định mức'), _C % ('cyan','70%','Sản lượng','Làm nhiều so định mức'))
_t61(_C % ('green','30%','Chất lượng','Ít sản phẩm lỗi'), _C % ('green','20%','Chất lượng','Ít sản phẩm lỗi'))
_t61(_C % ('amber','15%','Tuân thủ','Đi làm đều, đúng giờ'), _C % ('amber','5%','Tuân thủ','Đi làm đều, đúng giờ'))
_t61('<div class="pct" style="color:#8b7cf6">15%</div><div class="nm">An toàn</div><div class="ds">Giữ nề nếp, 5S</div>',
     '<div class="pct" style="color:#8b7cf6">5%</div><div class="nm">An toàn</div><div class="ds">Giữ nề nếp, 5S, nhập đúng hạn</div>')
_t61("""'<p style="margin-top:6px">Nói gọn: <b>làm nhanh, làm đúng, đi làm đều, giữ nề nếp</b>.</p>'],""",
     """'<div class="cn-formula">KPI = Sản lượng×70% + Chất lượng×20% + Tuân thủ×5% + An toàn×5%</div>'+
        '<p style="margin-top:6px">Sản lượng = giờ chuẩn ÷ giờ có mặt (tối đa 150%). Chất lượng = số đạt ÷ số làm ra. Nói gọn: <b>làm nhanh, làm đúng, đi làm đều, giữ nề nếp</b>.</p>'],""")
# --- CN: chuyên cần theo chấm công
_t61("""'<p>Giờ có mặt là mẫu số khi tính hiệu suất — đi làm đều giúp hiệu suất ổn định.</p>'],""",
     """'<p>Giờ có mặt là mẫu số khi tính hiệu suất — đi làm đều giúp hiệu suất ổn định.</p>'+
        '<p><b>Điểm Tuân thủ</b> (bắt đầu 100): nghỉ không phép −15/ngày · nghỉ không lương từ ngày thứ 3 trong tháng −5/ngày · đi muộn −2/lần. Nghỉ phép, lễ, cưới, tang, thai sản, ốm có giấy không bị trừ.</p>'],""")
# --- CN: thang xếp loại (thay bảng S / A+ / A / B / C / D cũ)
_k = s.index("      ['Thang xếp loại',\n        '<table><tr><th>Loại</th><th>Điểm</th><th>Ý nghĩa</th></tr>'+")
_e = s.index("      ['Cập nhật thông tin cá nhân',", _k)
s = s[:_k] + """      ['Thang xếp loại',
        '<p>Xếp loại theo <b>thứ hạng trong xưởng</b> của bạn:</p>'+
        '<table><tr><th>Loại</th><th>Ai được</th></tr>'+
        '<tr><td><span class="cn-pill g">A+</span></td><td>Những người KPI cao nhất xưởng: 1 người (xưởng dưới 10 người), 2 người (10–15 người), 3 người (trên 15 người)</td></tr>'+
        '<tr><td><span class="cn-pill g">A</span></td><td>Những người còn lại từ 70 điểm trở lên</td></tr>'+
        '<tr><td><span class="cn-pill c">B</span></td><td>Cùng số người đứng cuối trong nhóm từ 70 điểm trở lên</td></tr>'+
        '<tr><td><span class="cn-pill r">C</span></td><td>KPI dưới 70</td></tr></table>'+
        '<p>Bằng điểm thì xét Chất lượng → Sản lượng → An toàn → Tuân thủ. Đi làm 50–80% số ngày phải làm: hạ 1 bậc. Dưới 50%: "Thiếu công", không xếp loại.</p>'],
""" + s[_e:]
# --- TP: thẻ + công thức
_t61("""'<p>Hai phần đầu (50%) phụ thuộc kết quả công nhân — bạn tác động bằng điều phối, đào tạo, giữ máy tốt. Hai phần sau (50%) phụ thuộc trực tiếp kỷ luật của bạn.</p>'+""",
     """'<p>Hai phần đầu (50%) phụ thuộc kết quả công nhân — bạn tác động bằng điều phối, đào tạo, giữ máy tốt. Hai phần sau (50%) phụ thuộc trực tiếp kỷ luật của bạn. Hiệu suất xưởng tính tối đa 130%.</p>'+
        '<p>Xếp loại trưởng / phó phòng theo điểm: <span class="cn-pill g">A+</span> từ 90 · <span class="cn-pill g">A</span> 80–89 · <span class="cn-pill c">B</span> 70–79 · <span class="cn-pill r">C</span> dưới 70.</p>'+""")
# --- TP: trụ Vận hành
_k = s.index("""        '<p>Bắt đầu 100 điểm, trừ dần:</p>'+""")
_e = s.index("""        '<div class="cn-note d"><b>Điểm danh quan trọng nhất</b>""", _k)
s = s[:_k] + """        '<p>Điểm Vận hành tính theo <b>tỷ lệ lượt làm sai</b>: một nửa từ điểm danh, một nửa từ quản lý sản lượng. Mỗi 1% lượt sai trừ 5 điểm; riêng mỗi lần <b>quên điểm danh trừ thêm 10 điểm</b>.</p>'+
        '<table><tr><th>Lỗi</th><th>Quy đổi</th><th>Cách tránh</th></tr>'+
        '<tr><td>Quên điểm danh cả ngày</td><td><span class="cn-pill r">1 lỗi điểm danh + trừ 10</span></td><td>Không bỏ sót ngày nào</td></tr>'+
        '<tr><td>Điểm danh muộn (từ 9h)</td><td><span class="cn-pill r">0,5 lỗi điểm danh</span></td><td>Điểm danh trước 9h</td></tr>'+
        '<tr><td>Duyệt trễ (quá 2 ngày LV)</td><td><span class="cn-pill r">1 lỗi / CN-ngày</span></td><td>Duyệt trong 2 ngày</td></tr>'+
        '<tr><td>Duyệt ẩu (BĐH từ chối)</td><td><span class="cn-pill r">1 lỗi / dòng</span></td><td>Kiểm tra kỹ rồi duyệt</td></tr>'+
        '<tr><td>Không nhắc CN nhập</td><td><span class="cn-pill r">1 lỗi / lượt CN nhập trễ</span></td><td>Nhắc CN nhập đúng hạn</td></tr></table>'+
        '<div class="cn-formula">Vận hành = 100 × [0,5 × (1 − 5 × lỗi điểm danh ÷ số ngày LV) + 0,5 × (1 − 5 × lỗi quản lý ÷ (số CN × số ngày LV))] − 10 × lần quên điểm danh</div>'+
""" + s[_e:]
_t61("""'<div class="cn-note w"><b>Đừng trễ, cũng đừng duyệt ẩu</b>Trễ quá 2 ngày: −2/CN. Duyệt sai bị từ chối: −2/dòng.</div>'],""",
     """'<div class="cn-note w"><b>Đừng trễ, cũng đừng duyệt ẩu</b>Duyệt trễ quá 2 ngày hay duyệt sai bị từ chối đều tính lỗi quản lý, trừ điểm Vận hành.</div>'],""")
_t61("""Mỗi CN bị phạt trễ trừ 2 điểm vận hành của bạn.</p>'+""", """Mỗi lượt CN bị ghi nhập trễ tính 1 lỗi quản lý trong điểm Vận hành của bạn.</p>'+""")
# --- ADMIN: công thức KPI cá nhân
_t61(_C % ('cyan','40%','Sản lượng','Σ giờ chuẩn / Σ giờ có mặt'), _C % ('cyan','70%','Sản lượng','Σ giờ chuẩn / Σ giờ có mặt (tối đa 150%)'))
_t61(_C % ('green','30%','Chất lượng','Tỷ lệ sản phẩm đạt'), _C % ('green','20%','Chất lượng','Tỷ lệ sản phẩm đạt'))
_t61(_C % ('amber','15%','Tuân thủ','Chuyên cần'), _C % ('amber','5%','Tuân thủ','Chuyên cần theo chấm công'))
_t61('<div class="pct" style="color:#8b7cf6">15%</div><div class="nm">An toàn</div>', '<div class="pct" style="color:#8b7cf6">5%</div><div class="nm">An toàn</div>')
_t61("""'<div class="cn-formula">KPI = (SL×40 + CL×30 + TT×15 + AT×15) / 100</div>'+""",
     """'<div class="cn-formula">KPI = (SL×70 + CL×20 + TT×5 + AT×5) / 100</div>'+
        '<p>Tuân thủ: nghỉ không phép −15/ngày, nghỉ không lương từ ngày thứ 3 −5/ngày, đi muộn −2/lần (+ vi phạm nhóm chuyên cần). An toàn: vi phạm nề nếp, 5S, nhập trễ (−10/ngày).</p>'+""")
_t61("""'<p>Trụ Vận hành bắt đầu 100, trừ dần: điểm danh muộn −5/ngày, quên điểm danh −10/ngày, duyệt trễ −2/CN, duyệt ẩu −2/dòng, không nhắc CN nhập −2/CN.</p>'+""",
     """'<p>Hiệu suất xưởng tối đa 130%. Vận hành = 100 × [0,5 × (1 − 5 × lỗi điểm danh ÷ số ngày LV) + 0,5 × (1 − 5 × lỗi quản lý ÷ (số CN × số ngày LV))] − 10 × lần quên điểm danh. Lỗi điểm danh: quên = 1, muộn (từ 9h) = 0,5. Lỗi quản lý: duyệt trễ (CN-ngày), duyệt ẩu (dòng), không nhắc CN nhập (lượt). Xếp loại TP / PP: A+ từ 90 · A 80–89 · B 70–79 · C dưới 70.</p>'+""")
# --- Khung "Cách tính KPI quản lý" (tab KPI quản lý)
_t61("""    '• <b>Vận hành (40%)</b>: bắt đầu 100 điểm, trừ dần — điểm danh muộn −5/ngày, quên điểm danh −10/ngày, duyệt trễ −2/công nhân (quá 2 ngày làm việc), duyệt ẩu −2/dòng bị BĐH từ chối, không nhắc CN nhập −2/công nhân quá hạn.<br>'+""",
     """    '• <b>Vận hành (40%)</b>: tính theo tỷ lệ lượt làm sai, mỗi 1% trừ 5 điểm — nửa điểm danh (quên = 1 lỗi, muộn từ 9h = 0,5 lỗi, chia số ngày làm việc), nửa quản lý (duyệt trễ quá 2 ngày làm việc, duyệt ẩu bị BĐH từ chối, không nhắc CN nhập; chia số CN × số ngày làm việc); mỗi lần quên điểm danh trừ thêm 10 điểm.<br>'+""")
_t61("""trung bình của toàn bộ công nhân trong xưởng người đó phụ trách.<br>'+""", """trung bình của toàn bộ công nhân trong xưởng người đó phụ trách (hiệu suất tối đa 130%).<br>'+""")
_t61("""    'Xếp loại theo thứ hạng trong xưởng: KPI dưới 70% là C; trong số từ 70% trở lên, 1/2/3 người đầu xưởng (xưởng dưới 10 / 10–15 / trên 15 người) là A+, cùng số người cuối là B, còn lại A; Thiếu công khi đi làm dưới 50% ngày công.'+""",
     """    'Xếp loại trưởng / phó phòng theo điểm: A+ từ 90 · A 80–89 · B 70–79 · C dưới 70. (Công nhân xếp theo thứ hạng trong xưởng.)'+""")

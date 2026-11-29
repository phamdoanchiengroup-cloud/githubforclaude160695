# -*- coding: utf-8 -*-
"""Vá Index.html – mục 58 (29/11): Phân tích định mức hiện "Số tính sẵn lúc hh:mm" + nút ↻ tính lại (máy chủ: tests/tinh-san/tinh-san.gs)."""
R("""function ptdmChay(){
  var box=$('ptdm_kq'); if(box)box.innerHTML='<div class="pdesc">Đang phân tích…</div>';
  call('phanTichDinhMuc',[ptdmKy.kieu, ptdmKy.giaTri],function(r){""", """function ptdmChay(lamMoi){
  var box=$('ptdm_kq'); if(box)box.innerHTML='<div class="pdesc">'+(lamMoi?'Đang tính lại theo số mới nhất (có thể mất 30–60 giây)…':'Đang phân tích…')+'</div>';
  call('phanTichDinhMuc',[ptdmKy.kieu, ptdmKy.giaTri, !!lamMoi],function(r){""")
R("""  var dsAll=(ptdmKq&&ptdmKq.ds)||[];
  var h='';""", """  var dsAll=(ptdmKq&&ptdmKq.ds)||[];
  var h='';
  /* 29/11: bản tính sẵn mỗi giờ (lịch chạy ngầm) – ghi giờ tính + nút tính lại */
  if(ptdmKq&&ptdmKq.tinhSan) h+='<div class="pdesc" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:-4px 0 10px">Số tính sẵn lúc <b>'+esc(ptdmKq.tinhSan.luc)+'</b>'+(ptdmKq.tinhSan.phut>0?' ('+ptdmKq.tinhSan.phut+' phút trước)':'')+' · web tự tính lại mỗi giờ (7h–21h) và ngay khi định mức đổi.<button class="btn sm" type="button" onclick="ptdmChay(1)">↻ Tính lại ngay</button></div>';""")
# Thống kê › Tốc độ web: nút "Xuất ra Sheet" (chủ sở hữu) – ở QuyTrinh.html, vá trong tests/tinh-san/va-tinh-san-qt.py

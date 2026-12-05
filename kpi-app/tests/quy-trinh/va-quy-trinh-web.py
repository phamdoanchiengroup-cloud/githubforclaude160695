# -*- coding: utf-8 -*-
"""Vá Index.html – mục 36: tab "Quy trình sản xuất" (31/10), chỉ tài khoản chủ sở hữu.
Giao diện nằm ở mảnh tải sau QuyTrinh.html (chép từ tests/quy-trinh/quy-trinh-web.html) – Index chỉ thêm tab + hàm tải.
Chạy bằng exec() trong tests/va-index.py (trước mục 27 chia đôi). Kiểm thử: tests/quy-trinh-web.js"""
_qt_src = io.open(os.path.join(D, 'quy-trinh', 'quy-trinh-web.html'), encoding='utf-8').read()
# 29/11: tab Kế hoạch vật tư (tests/ke-hoach-vat-tu/khvt-web.js) nằm chung mảnh QuyTrinh.html – dùng chung dữ liệu đơn
_khvt = io.open(os.path.join(D, 'ke-hoach-vat-tu', 'khvt-web.js'), encoding='utf-8').read()
assert _qt_src.count('window.__qtDaNap=true;\n</script>') == 1, 'mục 36: thiếu chỗ chèn Kế hoạch vật tư'
_lsx = io.open(os.path.join(D, 'lenh-sx', 'lsx-web.js'), encoding='utf-8').read()   # 05/12: Lệnh sản xuất
_lsx = _lsx.rstrip('\n') + '\n' + io.open(os.path.join(D, 'hang-le', 'hl-web.js'), encoding='utf-8').read()   # 05/12: Hàng lẻ + POD (tem QR)
_lsx = _lsx.rstrip('\n') + '\n' + io.open(os.path.join(D, 'ban-giao', 'bgx-web.js'), encoding='utf-8').read()   # 06/12: Bàn giao xưởng
_qt_src = _qt_src.replace('window.__qtDaNap=true;\n</script>', _khvt.rstrip('\n') + '\n' + _lsx.rstrip('\n') + '\nwindow.__qtDaNap=true;\n</script>')
exec(io.open(os.path.join(D, 'doi-chu', 'doi_chu.py'), encoding='utf-8').read())   # 01/12: không hiện chữ "Chủ sở hữu"
_qt_src = doi_chu(_qt_src)
io.open(os.path.join(D, '..', 'QuyTrinh.html'), 'w', encoding='utf-8').write(_qt_src)

def _t36(cu, moi, dem=1):
    global s
    assert s.count(cu) == dem, ('mục 36: không thấy đúng %d chỗ' % dem, cu[:80], s.count(cu))
    s = s.replace(cu, moi)

_t36("['ns','Nhân sự'],['kyn','Kỹ năng'],['mm','Máy móc'],['ts','Trọng số']", "['ns','Nhân sự'],['kyn','Kỹ năng'],['qt','Quy trình sản xuất'],['dh','Đơn hàng'],['tk','Thống kê'],['mm','Máy móc'],['ts','Trọng số']")
_t36("  ['Sản xuất',['duyetsl','nk','kcs','dd','nenep','cccn']],", "  ['Sản xuất',['duyetsl','nk','qt','dh','tk','kcs','dd','nenep','cccn']],")
_t36("  var tabChiOwner={pq:1, ptdm:1, log:1, kpiql:1};", "  var tabChiOwner={pq:1, ptdm:1, log:1, kpiql:1, qt:1, dh:1, tk:1};   // qt: Quy trình sản xuất (31/10), dh: Đơn hàng (01/11), tk: Thống kê (07/11) – chỉ chủ sở hữu")
_t36("sodo:vSoDo,com:vCom}[k])();", "sodo:vSoDo,com:vCom,qt:vQT,dh:vDH,tk:vTK}[k])();")
_t36("  kyn:'<path", "  tk:'<path d=\"M4 20h16\"/><rect x=\"5.5\" y=\"11\" width=\"3\" height=\"7\" rx=\".5\"/><rect x=\"10.5\" y=\"6\" width=\"3\" height=\"12\" rx=\".5\"/><rect x=\"15.5\" y=\"9\" width=\"3\" height=\"9\" rx=\".5\"/>',\n  dh:'<path d=\"M5 4.5h14v15H5z\"/><path d=\"M8.5 9h7M8.5 12.5h7M8.5 16h4\"/>',\n  qt:'<rect x=\"3.5\" y=\"3.5\" width=\"6\" height=\"4.5\" rx=\"1\"/><rect x=\"14.5\" y=\"3.5\" width=\"6\" height=\"4.5\" rx=\"1\"/><rect x=\"9\" y=\"16\" width=\"6\" height=\"4.5\" rx=\"1\"/><path d=\"M6.5 8v3.5h11V8M12 11.5V16\"/>',\n  kyn:'<path")
# 02/11: Việc hôm nay (chủ sở hữu) báo sản phẩm mới chưa có cấu hình / loại khúc chưa có chất liệu / tab kênh mới – bấm mở Đơn hàng → Cấu hình sản phẩm
_t36("  // 5) Yêu cầu sửa hồ sơ\n", """  // 36b) Sản phẩm mới trong Sheet đơn chưa có cấu hình (chỉ chủ sở hữu, 02/11) – số đếm nạp ngầm từ demSanPhamMoi
  if(ME.laOwner&&window.__spMoi&&__spMoi.ok){ var sm=__spMoi, tabDX=[]; try{ tabDX=JSON.parse(localStorage.getItem('dhTabDaXem')||'[]'); }catch(e){}
    if(sm.n) v.push({muc:'vang',so:sm.n,nho:'sản phẩm',t:'Sản phẩm mới chưa có cấu hình',m:'Trong Sheet đơn có: '+sm.ten.slice(0,3).map(function(x){return '<b>'+esc(x.ten)+'</b>'}).join(', ')+(sm.n>3?' và '+(sm.n-3)+' tên khác':'')+' – còn thiếu '+sm.thieu+' sp, đang tạm tính là gậy đánh, chất liệu chưa rõ. Bổ sung để Việc theo xưởng và Thống kê tính đúng.',fn:"moCauHinhSP()",nut:'Bổ sung cấu hình'});
    if(sm.khuc&&sm.khuc.length) v.push({muc:'',so:sm.khuc.length,nho:'loại',t:'Loại chuôi / ngọn chưa có chất liệu',m:sm.khuc.slice(0,4).map(function(x){return esc(x.ten)}).join(', ')+(sm.khuc.length>4?'…':'')+' – nhãn đang hiện "Chưa rõ".',fn:"moCauHinhSP()",nut:'Chọn chất liệu'});
    var tm=(sm.tabMoi||[]).filter(function(t){return tabDX.indexOf(t)<0});
    if(tm.length) v.push({muc:'',so:tm.length,nho:'tab',t:'Sheet đơn có tab kênh mới',m:'Web đang tự đọc thêm: <b>'+tm.map(esc).join(', ')+'</b>. Nếu không phải tab đơn hàng, bấm "Bỏ qua tab này" ở tab Đơn hàng.',fn:"dhDaXemTab();moCauHinhSP('chuy')",nut:'Xem'});
  }
  // 5) Yêu cầu sửa hồ sơ
""")
_t36("function vHomNay(){\n", """function vHomNay(){
  if(ME&&ME.laOwner&&!window.__spMoiTai){ window.__spMoiTai=1; call('demSanPhamMoi',[],function(r){ window.__spMoi=r; if(tabHienTai==='homnay') vHomNay(); }); }
""")
# 03/11: mở tab Quy trình cho trưởng / phó phòng (chỉ xưởng mình – máy chủ lọc dữ liệu); chủ sở hữu thấy đề xuất chờ duyệt ở Việc hôm nay
_t36("  TP:[['hd','📖 Hướng dẫn'],['homnay','Việc hôm nay'],", "  TP:[['hd','📖 Hướng dẫn'],['homnay','Việc hôm nay'],['qt','Quy trình sản xuất'],")
_t36("  return TABS[ME.vaiTro].filter(function(t){ return ME.laOwner || !tabChiOwner[t[0]]; });", "  return TABS[ME.vaiTro].filter(function(t){ return ME.laOwner || !tabChiOwner[t[0]] || (t[0]==='qt'&&ME.vaiTro==='TP'); });   // 03/11: TP/PP xem Quy trình xưởng mình")
_t36("  if(ME&&ME.laOwner&&!window.__spMoiTai){", "  if(ME&&ME.laOwner&&!window.__qtDXTai){ window.__qtDXTai=1; call('demDeXuatQuyTrinh',[],function(r){ window.__qtDX=r; if(tabHienTai==='homnay') vHomNay(); }); }\n  if(ME&&ME.laOwner&&!window.__spMoiTai){")
_t36("  // 5) Yêu cầu sửa hồ sơ\n", """  if(ME.laOwner&&window.__qtDX&&__qtDX.ok&&__qtDX.n) v.push({muc:'vang',so:__qtDX.n,nho:'đề xuất',t:'Trưởng phòng đề xuất sửa quy trình',m:__qtDX.ds.slice(0,4).map(function(x){return '<b>'+esc(x.MaXuong)+'</b> ('+esc(x.TenNguoi)+', '+esc(x.ThoiDiem)+')'}).join(' · ')+' – xem so sánh rồi duyệt hoặc từ chối.',fn:"window.__qtMo='duyet';go('qt')",nut:'Xem & duyệt'});
  // 5) Yêu cầu sửa hồ sơ
""")
# 02/11: Tổng quan TP – khung "Định mức cần chú ý" chỉ biết nhãn do/vang; Phân tích định mức nay có thêm nhe/sat/chat -> hiện "undefined". Chỉ giữ công đoạn lỏng thật (do/vang), không gợi ý hạ (quyết định chủ dự án)
_t36("    var ds=(r.ds||[]).filter(function(k){ return k.nhan!=='xanh' && k.soCoData>=2; });", "    var ds=(r.ds||[]).filter(function(k){ return (k.nhan==='do'||k.nhan==='vang') && k.soCoData>=2; });")
# 02/11: giao diện sáng – các khối viết riêng cho nền tối (Cẩm nang ở Hướng dẫn, chip Rhino) thiếu tương phản
_h36 = s.find('</head>'); assert _h36 > 0
s = s[:_h36] + '''<style id="gdSangVa">
/* 03/11 chủ dự án chọn B: card xanh ngọc nhạt trên nền gần trắng */
html[data-gd="sang"]{--bg:#eaeef0;--panel:#e3f1ef;--panel2:#f8fcfb;--line:#a9cfca;--bong:0 1px 3px rgba(15,60,55,.12)}
html[data-gd="sang"] .kpi::after{display:none}
html[data-gd="sang"] .card,html[data-gd="sang"] .kpi{box-shadow:0 1px 3px rgba(15,60,55,.12),0 6px 16px -10px rgba(15,60,55,.25)}
html[data-gd="sang"] .cn-wrap{background:radial-gradient(900px 400px at 85% -20%,rgba(var(--acc-rgb),.07),transparent 60%),linear-gradient(180deg,#ffffff,#f5f8fa)}
html[data-gd="sang"] .cn-t,html[data-gd="sang"] .cn-card .nm,html[data-gd="sang"] .cn-formula{color:var(--ink)}
html[data-gd="sang"] .cn-card{background:linear-gradient(160deg,#ffffff,#eef3f6)}
html[data-gd="sang"] .cn-card .pct{filter:saturate(1.2) brightness(.8)}
html[data-gd="sang"] .cn-a td{border-bottom-color:rgba(20,40,50,.10)}
html[data-gd="sang"] .cn-formula{background:rgba(139,124,246,.07);border-color:rgba(110,90,220,.45)}
html[data-gd="sang"] .cn-pill.g{color:#1f7a48;background:rgba(31,122,72,.12)} html[data-gd="sang"] .cn-pill.a{color:#9a5b00;background:rgba(168,100,0,.12)}
html[data-gd="sang"] .cn-pill.r{color:#b42a25;background:rgba(192,48,43,.10)} html[data-gd="sang"] .cn-pill.c{color:#0b6e68;background:rgba(11,122,115,.10)}
html[data-gd="sang"] .cn-note.w b{color:#9a5b00} html[data-gd="sang"] .cn-note.d b{color:#b42a25} html[data-gd="sang"] .cn-note.o b{color:#17643a}
html[data-gd="sang"] .mai-chip.mc-dd{color:#17643a}
body.tab-dh #festbar{font-size:11px;padding:2px 10px;margin-bottom:6px}
body.tab-dh #combar{padding:5px 10px;gap:4px 10px;font-size:12.5px;margin-top:6px}
body.tab-dh #combar .cb-mon,body.tab-dh #combar .cb-han,body.tab-dh #combar .cb-ico{display:none}
body.tab-dh #combar .cb-nut .btn{min-height:30px;padding:3px 10px;font-size:12.5px}
body.tab-dh #maiGoc .bb{display:none}
body.tab-dh #maiGoc{width:auto;pointer-events:none} body.tab-dh #maiGoc svg{width:54px;height:72px;margin-right:0;opacity:.85}
@media (min-width:901px){ body.tab-dh #maiGoc{right:auto;left:14px} }
@media (max-width:900px){ body.tab-dh #maiGoc{display:none} }
@media (max-width:640px){ body.tab-dh #combar{flex-wrap:nowrap;align-items:center} body.tab-dh #combar .cb-nd{min-width:0} body.tab-dh #combar .cb-tieu{white-space:nowrap;overflow:hidden;text-overflow:ellipsis} body.tab-dh #combar .cb-nut{flex:none} }
html[data-gd="sang"] .mai-chip.mc-at{color:#b42a25} html[data-gd="sang"] .ql-tag{color:#a3262a;background:rgba(192,48,43,.08)}
</style>
''' + s[_h36:]
_k36b = s.rfind('</body>')
s = s[:_k36b] + """<script>
/* 36b (02/11): mở Đơn hàng ở mục chỉ định (Cấu hình sản phẩm); đánh dấu đã xem tab kênh mới */
function moCauHinhSP(v){ window.__dhMo=v||'cauhinh'; go('dh'); }
/* 07/11 (chủ dự án): ở tab Đơn hàng thu gọn thanh cơm trưa + Tết, Rhino không che số liệu */
(function(){ var g=go; go=function(k){ try{ document.body.classList.toggle('tab-dh',k==='dh'||k==='tk'); }catch(e){} return g.apply(this,arguments); }; })();
function dhDaXemTab(){ try{ var a=JSON.parse(localStorage.getItem('dhTabDaXem')||'[]'); ((window.__spMoi||{}).tabMoi||[]).forEach(function(t){ if(a.indexOf(t)<0) a.push(t); }); localStorage.setItem('dhTabDaXem',JSON.stringify(a.slice(-50))); }catch(e){} }
</script>
""" + s[_k36b:]

# 08/11 (chủ dự án báo: Đơn hàng + Thống kê "Sản xuất & đơn hàng" treo ở "Đang đọc…" sau khi sang tab Quy trình lưu rồi quay lại):
# call() bỏ kết quả đọc khi người dùng đã sang tab khác và không gọi lại khi máy chủ lỗi -> cờ "đang tải" (DHTai, DHDGTai, TKTai…) kẹt mãi.
# Hàm đọc nền đánh dấu cb.__luonGoi: luôn nhận kết quả (tự kiểm tab trước khi vẽ), lỗi máy chủ cũng nhận {ok:false} để gỡ cờ.
_t36("      if(doc && tabHienTai!==tab0) return;          // đã sang tab khác: bỏ kết quả cũ, không vẽ đè",
     "      if(doc && tabHienTai!==tab0 && !(cb&&cb.__luonGoi)) return;          // đã sang tab khác: bỏ kết quả cũ, không vẽ đè (trừ hàm đọc nền tự kiểm tab – 08/11)")
_t36("""      toast('Lỗi: '+(e&&e.message||e));
    });""", """      toast('Lỗi: '+(e&&e.message||e));
      if(cb&&cb.__luonGoi){ try{ cb({ok:false,msg:'Lỗi máy chủ: '+(e&&e.message||e)}); }catch(x){} }   // 08/11: gỡ cờ "đang tải"
    });""")
import hashlib as _hl36, re as _re36
_v36 = _hl36.md5(_qt_src.encode('utf-8')).hexdigest()[:10]
_m36 = _re36.search(r'var MANH_VER=(\{[^}]*\});', s)
assert _m36, 'mục 36: không thấy MANH_VER'
_d36 = _json.loads(_m36.group(1)); _d36['QuyTrinh'] = _v36
s = s.replace(_m36.group(0), 'var MANH_VER=' + _json.dumps(_d36) + ';', 1)
_k36 = s.rfind('</body>')
s = s[:_k36] + '''<script>
/* ===== 36. QUY TRÌNH SẢN XUẤT (31/10) – giao diện ở QuyTrinh.html, chỉ chủ sở hữu (máy chủ chặn ở layManhGiaoDien + từng hàm) ===== */
/* 01/11: tab "Đơn hàng" (chỉ chủ sở hữu) – cùng mảnh QuyTrinh.html */
function vDH(){
  if(!ME||!ME.laOwner){ $('main').innerHTML='<div class="alert a-wn">Tab này đang chỉ mở cho tài khoản chủ sở hữu.</div>'; return; }
  if(window.__qtDaNap){ dhTrangVe(); return; }
  $('main').innerHTML='<div class="ptitle">Đơn hàng</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){
    if(tabHienTai!=='dh')return;
    if(ok&&window.__qtDaNap){ dhTrangVe(); return; }
    $('main').innerHTML='<div class="ptitle">Đơn hàng</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vDH()">Thử lại</button></div>';
  });
}
/* 07/11: tab chính "Thống kê" (chỉ chủ sở hữu) – cùng mảnh QuyTrinh.html */
function vTK(){
  if(!ME||!ME.laOwner){ $('main').innerHTML='<div class="alert a-wn">Tab này đang chỉ mở cho tài khoản chủ sở hữu.</div>'; return; }
  if(window.__qtDaNap){ tkVe(); return; }
  $('main').innerHTML='<div class="ptitle">Thống kê</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){
    if(tabHienTai!=='tk')return;
    if(ok&&window.__qtDaNap){ tkVe(); return; }
    $('main').innerHTML='<div class="ptitle">Thống kê</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vTK()">Thử lại</button></div>';
  });
}
function vQT(){
  if(!ME||!(ME.laOwner||ME.vaiTro==='TP')){ $('main').innerHTML='<div class="alert a-wn">Tab này đang chỉ mở cho tài khoản chủ sở hữu.</div>'; return; }
  if(window.__qtDaNap){ qtVe(); return; }
  $('main').innerHTML='<div class="ptitle">Quy trình sản xuất</div><div class="pdesc">Đang tải…</div>';
  taiManh('QuyTrinh',function(ok,msg){
    if(tabHienTai!=='qt')return;
    if(ok&&window.__qtDaNap){ qtVe(); return; }
    $('main').innerHTML='<div class="ptitle">Quy trình sản xuất</div><div class="alert a-bd">'+esc(msg||'Không tải được.')+' <button class="btn sm" type="button" onclick="vQT()">Thử lại</button></div>';
  });
}
</script>
''' + s[_k36:]

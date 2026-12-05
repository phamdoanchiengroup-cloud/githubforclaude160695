/* ===== HÀNG LẺ + POD – tem QR (05/12/2026, chủ dự án) =====
   3 tab kênh (Web lẻ Thường · Custom · POD: cây CHƯA IN, card theo NGÀY ĐẶT) + tab trạng thái (Đã in · Đang Hoàn thiện · ĐG đã nhận · Đã gửi · Làm lại: card theo NGÀY NHẬN).
   Quét: 📷 camera trong web (html5-qrcode) hoặc camera điện thoại / Zalo mở link tem (?hl=…) hoặc súng quét / gõ tay. Quét xong hiện MÃ ĐƠN + SKU + YÊU CẦU CUSTOM. */
var HL={d:null,tai:false,kenh:'WEB LẺ ĐƠN THƯỜNG',tt:'',mo:{},chon:{},q:'',cheDo:'NHAN',bp:'',dangQuet:false,hang:[],cho:null};
var HL_TT=[['UV','Đã in'],['HT','Đang Hoàn thiện'],['DG','ĐG đã nhận'],['GUI','Đã gửi'],['LAI','Làm lại ⚠']], HL_BPT={UV:'In UV',HT:'Hoàn thiện',DG:'Đóng gói'}, HL_STT={CHO:'Chưa in',UV:'Đã in UV',HT:'Đang Hoàn thiện',DG:'Đóng gói đã nhận',GUI:'Đã gửi khách'};
var HL_KENH=[['WEB LẺ ĐƠN THƯỜNG','Web lẻ – Thường'],['WEB LẺ CUSTOM','Web lẻ – Custom'],['POD','POD']];
function hlKenhCua(x){ var t=String(x.tab||'').toUpperCase(); return /^POD/.test(t)?'POD':t; }
function hlTai(lai){ if(HL.tai) return; HL.tai=true; if(!HL.d) hlVe();
  call('layHangLe',[],function(r){ HL.tai=false; if(!r||!r.ok){ HL.d={loi:(r&&r.msg)||'Không tải được.'}; hlVe(); return; } HL.d=r; if(!HL.bp) HL.bp=r.bp||'UV'; hlVe(); if(HL.cho){ var c=HL.cho; HL.cho=null; hlLinkXuLy(c); } }); }
function hlNg(s){ if(!s) return ''; var d=new Date(s.slice(0,10)+'T00:00:00'); return ['CN','T2','T3','T4','T5','T6','T7'][d.getDay()]+' '+s.slice(8,10)+'/'+s.slice(5,7); }
function hlTuoi(luc){ if(!luc) return ''; var h=(Date.now()-new Date(luc.replace(' ','T')+':00').getTime())/3600000; return h<1?'< 1 giờ':h<24?Math.floor(h)+' giờ':Math.floor(h/24)+' ngày'; }
function hlDs(){ return (HL.d&&HL.d.ds)||[]; }
/* 05/12 tối: tài khoản Bán hàng – chỉ xem + tra cứu (máy chủ chặn mọi thao tác ghi) */
function hlChiXem(){ return !!((HL.d&&HL.d.xem)||(window.ME&&ME.vaiTro==='BH')); }
var HL_TTB={CHO:'Chưa in',UV:'Đã in UV',HT:'Đang hoàn thiện',DG:'Đóng gói đã nhận',GUI:'Đã gửi khách'};
function hlLoc(){ var q=String(HL.q||'').trim().toUpperCase(), ds=hlDs();
  if(q) return ds.filter(function(x){ return (String(x.ma)+' '+x.sku+' '+x.ten).toUpperCase().indexOf(q)>=0; });
  if(HL.tt==='LAI') return ds.filter(function(x){ return x.lai; });
  if(HL.tt) return ds.filter(function(x){ return !x.lai&&x.st===HL.tt; });
  if(hlChiXem()) return ds.filter(function(x){ return hlKenhCua(x)===HL.kenh; });   /* Bán hàng: tab kênh = mọi cây của kênh */
  return ds.filter(function(x){ return !x.lai&&x.st==='CHO'&&hlKenhCua(x)===HL.kenh; }); }
function hlNhom(ds){ var theoDat=!HL.tt&&!HL.q, m={}, out=[];
  ds.forEach(function(x){ var k=theoDat?(x.ngayDat||''):(x.luc?x.luc.slice(0,10):''), g=m[k]; if(!g){ g=m[k]={k:k,ds:[]}; out.push(g); } g.ds.push(x); });
  out.forEach(function(g){ g.han=g.ds.reduce(function(a,x){ return x.han&&(!a||x.han<a)?x.han:a; },''); g.tre=g.ds.filter(function(x){return x.tre}).length; g.lau=g.ds.reduce(function(a,x){ return x.luc&&(!a||x.luc<a)?x.luc:a; },''); });
  out.sort(function(a,b){ return (a.k||'0')<(b.k||'0')?-1:1; }); return out; }
function hlMau(g){ var hn=(HL.d&&HL.d.hn)||dhHomNay(); if(g.tre) return 'do'; if(g.han&&g.han<=dhNgayCong(hn,1)) return 'vang'; return 'xanh'; }
function hlVe(){
  if(typeof tabHienTai!=='undefined'&&tabHienTai!=='hl') return;
  var M=$('main'); if(!M) return;
  var xem=hlChiXem();
  var dau='<div class="dh-dau" style="flex-wrap:wrap"><div style="flex:1 1 240px"><div class="ptitle">Hàng lẻ + POD'+(xem?' <span class="tag" style="font-size:12px;vertical-align:middle">chỉ xem</span>':'')+'</div><div class="dh-mota">'+(HL.d&&HL.d.luc?'Sheet đơn đọc lúc '+esc(HL.d.luc)+' · ':'')+'In UV → Hoàn thiện → Đóng gói → Gửi khách'+(xem?' · bấm vào cây để xem lịch sử':'')+'</div></div>'+
    (xem?'<div class="hl-nut"><button class="btn" type="button" onclick="HL.d=null;hlTai(true)" title="Tải lại">⟳ Tải lại</button></div></div>':'<div class="hl-nut"><button class="btn pri" type="button" onclick="hlQuetMo()">📷 Quét</button> <button class="btn" type="button" onclick="hlInTem(1)" title="In tem cho các cây đã tích chọn">🖨 In tem đã chọn<span id="hlDemChon">'+hlDemChonTxt()+'</span></button> <button class="btn" type="button" onclick="hlBBMo()">📋 Giao nhận theo ngày</button> <button class="btn" type="button" onclick="HL.d=null;hlTai(true)" title="Tải lại">⟳</button>'+(HL.d&&HL.d.chu?' <button class="btn" type="button" onclick="hlKiemTra()" title="Kiểm tra quyền ghi Sheet đơn (không sửa gì)">🔎 Kiểm tra quyền ghi Sheet</button> <button class="btn" type="button" onclick="hlThayMo()" title="Ai được quét thay khi người phụ trách nghỉ">👥 Người quét thay</button>':'')+'</div></div>');
  if(!HL.d){ M.innerHTML=dau+'<div class="pdesc">Đang tải…</div>'; hlTai(); return; }
  if(HL.d.loi){ M.innerHTML=dau+'<div class="alert a-wn">'+esc(HL.d.loi)+'</div>'; return; }
  var ds=hlDs(), dem=function(f){ return ds.filter(f).length; }, hn=HL.d.hn;
  var sum='<div class="hl-tong">'+[['Chưa in',dem(function(x){return !x.lai&&x.st==='CHO'})],['Đã in',dem(function(x){return !x.lai&&x.st==='UV'})],['Đang HT',dem(function(x){return !x.lai&&x.st==='HT'})],['ĐG đã nhận',dem(function(x){return !x.lai&&x.st==='DG'})],
    ['Gửi hôm nay',dem(function(x){return x.st==='GUI'&&x.luc&&x.luc.slice(0,10)===hn})],['Trễ hạn',dem(function(x){return x.tre})],['Làm lại',dem(function(x){return x.lai})],['ĐG chờ gửi > 24 giờ',dem(function(x){return !x.lai&&x.st==='DG'&&x.luc&&(Date.now()-new Date(x.luc.replace(' ','T')+':00'))>864e5})]]
    .map(function(a,i){ return '<div class="hl-o'+((i>=5&&a[1])?' canh':'')+'"><b>'+qtSo(a[1],0)+'</b><span>'+a[0]+'</span></div>'; }).join('')+'</div>';
  var cd='<div class="hl-che" role="group" aria-label="Chế độ quét">'+
    '<button type="button" class="'+(HL.cheDo==='NHAN'?'on':'')+'" onclick="HL.cheDo=\'NHAN\';hlVe()">Nhận'+(HL.d.chu?'':' vào '+esc(HL_BPT[HL.d.bp]||''))+'</button>'+
    ((HL.d.chu||HL.d.bp==='DG')?'<button type="button" class="'+(HL.cheDo==='GUI'?'on':'')+'" onclick="HL.cheDo=\'GUI\';hlVe()">Gửi khách</button>':'')+
    '<button type="button" class="'+(HL.cheDo==='HONG'?'on':'')+'" onclick="HL.cheDo=\'HONG\';hlVe()">Hỏng → làm lại</button>'+
    (HL.d.chu&&HL.cheDo==='NHAN'?' <select onchange="HL.bp=this.value" aria-label="Bộ phận nhận">'+['UV','HT','DG'].map(function(b){ return '<option value="'+b+'"'+(HL.bp===b?' selected':'')+'>'+HL_BPT[b]+'</option>'; }).join('')+'</select>':'')+'</div>';
  if(xem) cd='';
  var tabs='<div class="dh-tabs hl-tabs" role="tablist">'+HL_KENH.map(function(k){ var n=xem?dem(function(x){return hlKenhCua(x)===k[0]}):dem(function(x){return !x.lai&&x.st==='CHO'&&hlKenhCua(x)===k[0]}); return '<button type="button" role="tab" class="dh-tabb'+(!HL.tt&&HL.kenh===k[0]?' on':'')+'" onclick="HL.tt=\'\';HL.kenh=\''+k[0]+'\';HL.q=\'\';hlVe()">'+k[1]+' <i>'+n+'</i></button>'; }).join('')+'</div>'+
    '<div class="dh-tabs hl-tabs" role="tablist">'+HL_TT.map(function(t){ var n=t[0]==='LAI'?dem(function(x){return x.lai}):dem(function(x){return !x.lai&&x.st===t[0]}); return '<button type="button" role="tab" class="dh-tabb'+(HL.tt===t[0]?' on':'')+(t[0]==='LAI'&&n?' hl-dolai':'')+'" onclick="HL.tt=\''+t[0]+'\';HL.q=\'\';hlVe()">'+t[1]+' <i>'+n+'</i></button>'; }).join('')+'</div>';
  var tim='<input class="hl-tim" type="search" placeholder="Tìm mã đơn / SKU…" value="'+esc(HL.q)+'" oninput="HL.q=this.value;clearTimeout(HL.tq);HL.tq=setTimeout(hlVeDs,250)" aria-label="Tìm mã đơn hoặc SKU">';
  M.innerHTML=dau+sum+cd+tabs+tim+'<div id="hlDs"></div>'; hlVeDs(); }
function hlVeDs(){
  var box=$('hlDs'); if(!box) return; var ds=hlLoc(), nh=hlNhom(ds), theoDat=!HL.tt&&!HL.q;
  if(!ds.length){ box.innerHTML='<div class="empty">Không có cây nào ở mục này.</div>'; return; }
  box.innerHTML=nh.map(function(g){ var key=(HL.tt||HL.kenh)+'|'+g.k, mo=HL.mo[key]||HL.q;
    return '<div class="hl-card '+hlMau(g)+'"><button type="button" class="hl-cdau" onclick="HL.mo[\''+esc(key)+'\']=!HL.mo[\''+esc(key)+'\'];hlVeDs()" aria-expanded="'+(!!mo)+'">'+
      '<b>'+(g.k?(theoDat?'Ngày đặt ':'Ngày nhận ')+hlNg(g.k):(theoDat?'Chưa rõ ngày đặt':'Theo số trên Sheet (chưa quét)'))+'</b><span>'+g.ds.length+' cây'+(g.han?' · hạn sớm '+hlNg(g.han):'')+(g.tre?' · <em>'+g.tre+' trễ</em>':'')+(!theoDat&&g.lau?' · lâu nhất '+hlTuoi(g.lau):'')+'</span></button>'+
      (mo&&hlChiXem()?'<div class="hl-ds">'+g.ds.map(hlDongXem).join('')+'</div>':'')+
      (mo&&!hlChiXem()?'<div class="hl-ds">'+g.ds.map(hlDong).join('')+'<div class="hl-tac"><button class="btn sm" type="button" onclick="hlChonHet(\''+esc(key)+'\')">Chọn cả ngày</button> <button class="btn sm pri" type="button" onclick="hlLamChon()">'+hlNhanNut()+' đã chọn</button> <button class="btn sm" type="button" onclick="hlInTem(1)">🖨 In tem đã chọn</button> <button class="btn sm" type="button" onclick="hlBoChon()">Bỏ chọn hết</button></div></div>':'')+'</div>'; }).join('');
}
/* 07/12 (chủ dự án): Hoàn thiện nhận xong thường 2 ngày sau Đóng gói nhận -> hiện "Dự kiến ĐG nhận" cho Bán hàng */
var HL_HT_DG_NGAY=2;
function hlDuKienDG(st,lucHT){ if(st!=='HT') return ''; if(!lucHT) return '<span class="hl-dk chua">📦 Dự kiến Đóng gói nhận: chưa tính được (Hoàn thiện chưa quét tem nhận)</span>'; var d=new Date(lucHT.slice(0,10)+'T12:00:00'); d.setDate(d.getDate()+HL_HT_DG_NGAY);
  var iso=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2), hn=(HL.d&&HL.d.hn)||new Date().toISOString().slice(0,10);
  return '<span class="hl-dk'+(iso<hn?' qua':'')+'">📦 Dự kiến Đóng gói nhận: '+hlNg(iso)+(iso<hn?' (đã quá dự kiến)':iso===hn?' (hôm nay)':'')+'</span>'; }
function hlDongXem(x){ var tt=x.lai?'Làm lại tại '+(HL_BPT[x.lai]||x.lai):(HL_TTB[x.st]||x.st);
  return '<button type="button" class="hl-dong'+(x.tre?' tre':'')+'" style="display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line,#e1e7e6);font:inherit;color:inherit;cursor:pointer" onclick="hlXemMo(\''+esc(x.id)+'\')">'+
  '<span><b class="hl-ma">'+esc(x.ma||'(không mã)')+(x.n>1?' · cây '+x.k+'/'+x.n:'')+'</b> <span class="hl-sku">'+esc(x.sku||x.ten)+'</span>'+(x.sku?'<br><small>'+esc(x.ten)+'</small>':'')+
  (x.custom?'<br><span class="hl-cus">✎ '+esc(x.custom)+'</span>':'')+'<br><b style="color:'+(x.lai||x.tre?'#b42a25':x.st==='GUI'?'#17643a':'#0b4f4a')+'">'+esc(tt)+'</b><small>'+(x.luc?' · lúc '+esc(x.luc.slice(11))+' '+esc(x.luc.slice(8,10)+'/'+x.luc.slice(5,7)):'')+' · '+esc(x.kenh||'')+(x.han?' · hạn '+hlNg(x.han):'')+(x.tre?' · <em>trễ</em>':'')+(x.vanDon?' · vận đơn '+esc(x.vanDon):'')+'</small>'+(!x.lai&&x.st==='HT'?'<br>'+hlDuKienDG('HT',x.doan?'':x.luc):'')+'</span></button>'; }
function hlNhanNut(){ return HL.cheDo==='GUI'?'Gửi khách':HL.cheDo==='HONG'?'Báo hỏng':'Nhận'; }
function hlDong(x){ return '<label class="hl-dong'+(x.tre?' tre':'')+'"><input type="checkbox" data-id="'+esc(x.id)+'"'+(HL.chon[x.id]?' checked':'')+' onchange="HL.chon[this.dataset.id]=this.checked;hlDemChon()">'+
  '<span><b class="hl-ma">'+esc(x.ma||'(không mã)')+(x.n>1?' · cây '+x.k+'/'+x.n:'')+'</b> <span class="hl-sku">'+esc(x.sku||x.ten)+'</span>'+(x.sku?'<br><small>'+esc(x.ten)+'</small>':'')+
  (x.custom?'<br><span class="hl-cus">✎ '+esc(x.custom)+'</span>':'')+'<br><small>'+esc(x.kenh||'')+(x.han?' · hạn '+hlNg(x.han):'')+(x.tre?' · <em>trễ</em>':'')+(x.lai?' · <em>làm lại tại '+esc(HL_BPT[x.lai])+(x.lyDo?': '+esc(x.lyDo):'')+'</em>':'')+(x.luc?' · '+esc(x.luc.slice(11))+' '+esc(x.luc.slice(8,10)+'/'+x.luc.slice(5,7))+(x.nguoi?' · '+esc(x.nguoi):''):'')+(x.vanDon?' · VĐ '+esc(x.vanDon):'')+'</small></span></label>'; }
/* 07/12 (chủ dự án): In tem chỉ in cây đã tích chọn – nút trên đầu hiện số đã chọn */
function hlDemChonTxt(){ var n=(HL.d&&HL.d.ds)?hlIdsChon().length:0; return n?' ('+n+')':''; }
function hlDemChon(){ var e=document.getElementById('hlDemChon'); if(e) e.textContent=hlDemChonTxt(); }
function hlBoChon(){ HL.chon={}; hlVeDs(); hlDemChon(); }
function hlChonHet(key){ var ds=hlNhom(hlLoc()).filter(function(g){ return (HL.tt||HL.kenh)+'|'+g.k===key; })[0]; if(ds) ds.ds.forEach(function(x){ HL.chon[x.id]=true; }); hlVeDs(); hlDemChon(); }
function hlIdsChon(){ var co={}; hlDs().forEach(function(x){ co[x.id]=1; }); return Object.keys(HL.chon).filter(function(k){ return HL.chon[k]&&co[k]; }); }
function hlOpt(){ var o={bp:HL.bp};
  if(HL.cheDo==='HONG'){ var ve=prompt('Làm lại tại công đoạn nào? Gõ: UV / HT / DG','UV'); if(!ve) return null; ve=ve.trim().toUpperCase(); if(!HL_BPT[ve]){ toast('Gõ UV, HT hoặc DG'); return null; } var ly=prompt('Lý do hỏng (bắt buộc):',''); if(!ly||!ly.trim()) return null; o.ve=ve; o.lyDo=ly.trim(); }
  if(HL.cheDo==='GUI'){ var vd=prompt('Mã vận đơn (không bắt buộc):',''); if(vd===null) return null; o.vanDon=vd; }
  return o; }
function hlLamChon(){ var ids=hlIdsChon(); if(!ids.length){ toast('Tích chọn cây trước'); return; } var o=hlOpt(); if(!o) return; hlGui(ids,o,function(r){ ids.forEach(function(k){ delete HL.chon[k]; }); }); }
function hlGui(ids,o,cb){ call('hlQuet',[ids,HL.cheDo,o],function(r){
    if(!r||!r.ok){ toast((r&&r.msg)||'Không ghi được'); return; }
    (r.kq||[]).forEach(function(k){ var x=hlDs().filter(function(y){ return y.id===k.id; })[0]; if(x&&k.ok){ x.st=k.st; x.lai=k.lai||undefined; x.luc=r.luc; x.nguoi=(ME&&ME.ten)||''; x.doan=0; } });
    var okN=(r.kq||[]).filter(function(k){return k.ok}).length, sai=(r.kq||[]).filter(function(k){return !k.ok});
    toast('Đã ghi '+okN+' cây'+(sai.length?' · '+sai.length+' bỏ qua ('+sai[0].msg+')':'')+(r.sheet?' · '+r.sheet:'')+((r.chuyen||[]).length?' · Chuyển tab HT: '+r.chuyen.join('; '):''),okN>0);
    if((r.chuyen||[]).length) setTimeout(function(){ HL.d=null; hlTai(true); },1200);   /* đơn đã chuyển HT: tải lại số dòng mới */
    if(cb) cb(r); hlVe(); hlQuetKq(r); }); }
/* ---------- QUÉT ---------- */
function hlQuetMo(){
  var cu=document.getElementById('hlQ'); if(cu) cu.remove();
  var n=document.createElement('div'); n.id='hlQ'; n.setAttribute('role','dialog'); n.setAttribute('aria-label','Quét tem QR');
  n.innerHTML='<div class="hl-qhop"><div class="hl-qdau"><b>📷 Quét tem · '+esc(hlNhanNut())+(HL.cheDo==='NHAN'&&HL.d?' vào '+esc(HL_BPT[HL.d.chu?HL.bp:HL.d.bp]||''):'')+'</b><button class="btn sm" type="button" onclick="hlQuetDong()" aria-label="Đóng">✕</button></div>'+
    '<div class="hl-chup"><label class="btn pri" for="hlAnh">📸 Chụp tem</label><input id="hlAnh" type="file" accept="image/*" capture="environment" hidden onchange="hlAnhDoc(this)"><span class="pdesc">Chụp rõ 1 tem, web tự đọc mã (dùng khi khung camera bên dưới không mở được)</span></div><div id="hlAnhF" hidden></div>'+   /* 07/12 (chủ dự án chọn cách A): Apps Script khóa camera trực tiếp -> chụp ảnh tem rồi đọc mã */
    '<div id="hlCam" class="hl-cam"></div><div class="hl-tay"><input id="hlTay" placeholder="Súng quét / gõ mã cây hoặc số cuối mã đơn" autocomplete="off" onkeydown="if(event.key===\'Enter\'){hlTayGui(this.value);this.value=\'\';}"><button class="btn sm" type="button" onclick="hlTayGui($(\'hlTay\').value);$(\'hlTay\').value=\'\'">OK</button></div>'+
    '<div id="hlKq" class="hl-kq" aria-live="polite"></div></div>';
  document.body.appendChild(n); HL.dangQuet=true; setTimeout(function(){ try{ $('hlTay').focus(); }catch(e){} },100); hlCamBat(); }
function hlQuetDong(){ HL.dangQuet=false; try{ if(HL.cam) HL.cam.stop().catch(function(){}); }catch(e){} HL.cam=null; var n=document.getElementById('hlQ'); if(n) n.remove(); }
function hlCamBat(){
  var box=$('hlCam'); if(!box) return;
  napThuVien('https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js','Html5Qrcode',function(){
    try{ HL.cam=new Html5Qrcode('hlCam'); HL.camGan='';
      HL.cam.start({facingMode:'environment'},{fps:10,qrbox:{width:230,height:230}},function(t){ if(t===HL.camGan&&Date.now()-HL.camLuc<3000) return; HL.camGan=t; HL.camLuc=Date.now(); try{ navigator.vibrate&&navigator.vibrate(80); }catch(e){} hlQuetMa(t); },function(){})
        .catch(function(e){ box.innerHTML='<div class="note">Trình duyệt chưa cho dùng camera trong web ('+esc(String(e&&e.message||e).slice(0,80))+'). Dùng <b>camera điện thoại / Zalo</b> quét tem (mở link), hoặc <b>súng quét</b> / gõ mã ở ô bên dưới.</div>'; });
    }catch(e){ box.innerHTML='<div class="note">Không mở được camera. Dùng camera điện thoại / Zalo quét tem, hoặc gõ mã ở ô dưới.</div>'; } }); }
function hlAnhDoc(inp){ var f=inp.files&&inp.files[0]; inp.value=''; if(!f) return; var k=$('hlKq'); if(k) k.innerHTML='<div class="hl-kqo" id="hlAnhCho">Đang đọc mã trong ảnh…</div>'+k.innerHTML;
  var xong=function(t,loi){ var c=document.getElementById('hlAnhCho'); if(c) c.remove();
    if(t){ try{ navigator.vibrate&&navigator.vibrate(80); }catch(e){} hlQuetMa(t); }
    else if(k) k.innerHTML='<div class="hl-kqo sai">Không đọc được mã trong ảnh'+(loi?' ('+esc(String(loi).slice(0,60))+')':'')+'. Chụp gần hơn, đủ sáng, tem nằm giữa khung rồi thử lại – hoặc gõ mã ở ô dưới.</div>'+k.innerHTML; };
  var thuBD=function(){ if(!window.BarcodeDetector||!window.createImageBitmap) return xong('',''); createImageBitmap(f).then(function(b){ return new BarcodeDetector({formats:['qr_code']}).detect(b); }).then(function(r){ xong(r&&r[0]&&r[0].rawValue||''); }).catch(function(e){ xong('',e&&e.message); }); };
  napThuVien('https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js','Html5Qrcode',function(){
    try{ var q=new Html5Qrcode('hlAnhF'); q.scanFile(f,false).then(function(t){ try{ q.clear(); }catch(e){} xong(t); }).catch(function(){ try{ q.clear(); }catch(e){} thuBD(); }); }catch(e){ thuBD(); } }); }
function hlMaTu(t){ var m=String(t||'').match(/(?:hl=)?([0-9a-z]{3,9}-\d{1,3})\s*$/i); return m?m[1].toLowerCase():''; }
function hlTayGui(v){ v=String(v||'').trim(); if(!v) return; var id=hlMaTu(v); if(id){ hlQuetMa(id); return; }
  var q=v.toUpperCase(), ds=hlDs().filter(function(x){ return x.st!=='GUI'&&(String(x.ma).toUpperCase().replace(/[^A-Z0-9]/g,'').indexOf(q.replace(/[^A-Z0-9]/g,''))>=0); }).slice(0,8);
  var k=$('hlKq'); if(!k) return; if(!ds.length){ k.innerHTML='<div class="hl-kqo sai">Không thấy đơn có "'+esc(v)+'"</div>'+k.innerHTML; return; }
  k.innerHTML='<div class="hl-kqo">Chọn cây: '+ds.map(function(x){ return '<button class="btn sm" type="button" onclick="hlQuetMa(\''+esc(x.id)+'\')">'+esc(x.ma)+(x.n>1?' ('+x.k+'/'+x.n+')':'')+' · '+esc(x.sku||x.ten)+'</button>'; }).join(' ')+'</div>'+k.innerHTML; }
function hlQuetMa(t){ var id=hlMaTu(t); if(!id){ toast('Tem không đúng định dạng'); return; } var o={bp:HL.bp};
  if(HL.cheDo==='HONG'||HL.cheDo==='GUI'){ o=hlOpt(); if(!o) return; }
  HL.hang.push([id,o]); if(!HL.dangGui) hlHang(); }
function hlHang(){ var x=HL.hang.shift(); if(!x){ HL.dangGui=false; return; } HL.dangGui=true; hlGui([x[0]],x[1],function(){ hlHang(); }); }
function hlQuetKq(r){ var k=$('hlKq'); if(!k) return hlKqNoi(r);
  k.innerHTML=(r.kq||[]).map(hlKqHtml).join('')+k.innerHTML; }
function hlKqHtml(x){ return '<div class="hl-kqo '+(x.ok?(x.msg?'canh':'dung'):(x.trung?'canh':'sai'))+'"><div class="hl-kqma">'+esc(x.ma||'')+(x.n>1?' · cây '+x.k+'/'+x.n:'')+'</div><div class="hl-kqsku">'+esc(x.sku||x.ten||'')+'</div>'+(x.sku&&x.ten?'<small>'+esc(x.ten)+'</small>':'')+
  (x.custom?'<div class="hl-cus big">✎ '+esc(x.custom)+'</div>':'')+'<div class="hl-kqtt">'+(x.ok?'✓ '+esc(x.ten2||''):'✗')+(x.msg?' – '+esc(x.msg):'')+(x.han?' · hạn '+hlNg(x.han):'')+'</div></div>'; }
function hlKqNoi(r){ var cu=document.getElementById('hlKqN'); if(cu) cu.remove(); var n=document.createElement('div'); n.id='hlKqN'; n.className='hl-kqnoi'; n.innerHTML=(r.kq||[]).map(hlKqHtml).join('')+'<button class="btn sm" type="button" onclick="this.parentNode.remove()">Đóng</button>'; document.body.appendChild(n); }
/* Mở bằng link trên tem (?hl=…): người phụ trách → tự ghi Nhận vào bộ phận mình; Linh quét cây đã ở Đóng gói → hỏi gửi khách; ban điều hành → hiện thẻ để chọn */
function hlLinkXuLy(id){
  var x=hlDs().filter(function(y){ return y.id===id; })[0];
  if(!x){ hlKqNoi({kq:[{ok:false,msg:'Không thấy cây này trong đơn lẻ đang mở.',ma:id}]}); return; }
  var bp=HL.d.bp;
  if(bp&&!HL.d.chu&&!x.lai&&HL_TT.map(function(t){return t[0]}).indexOf(x.st)>=HL_TT.map(function(t){return t[0]}).indexOf(bp)&&bp==='DG'&&x.st==='DG'){
    if(confirm(x.ma+' – '+(x.sku||x.ten)+'\n'+(x.custom?'Custom: '+x.custom+'\n':'')+'Cây đã ở Đóng gói. Ghi ĐÃ GỬI KHÁCH?')){ HL.cheDo='GUI'; hlGui([id],{vanDon:''}); HL.cheDo='NHAN'; } else hlKqNoi({kq:[hlKqTu(x)]}); return; }
  if(bp&&!HL.d.chu){ HL.cheDo='NHAN'; hlGui([id],{bp:bp}); return; }
  hlKqNoi({kq:[hlKqTu(x)]}); HL.q=x.ma; hlVe(); }
function hlKqTu(x){ return {ok:true,ma:x.ma,sku:x.sku,ten:x.ten,custom:x.custom,k:x.k,n:x.n,han:x.han,ten2:x.lai?'Làm lại tại '+HL_BPT[x.lai]:HL_STT[x.st],msg:'(chưa ghi – chọn chế độ rồi bấm)'}; }
/* ---------- IN TEM ---------- */
function hlInTem(){   /* 07/12: luôn chỉ in cây đã tích chọn (trước: nút trên đầu in cả mục đang hiện) */
  var ds=hlDs().filter(function(x){ return HL.chon[x.id]; });
  if(!ds.length){ toast('Tích chọn cây cần in tem trước (hoặc bấm "Chọn cả ngày")'); return; }
  if(!confirm('In tem cho '+ds.length+' cây đã tích chọn? Gậy 2 khúc in 2 tem (gậy + chuôi), ngọn / chuôi / nối lẻ in 1 tem.')) return;
  napThuVien('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js','qrcode',function(){
    var url=(HL.d&&HL.d.url)||'', E=function(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
    var tem=function(x,phan){ var q=qrcode(0,'M'); q.addData(url?url+'?hl='+x.id:x.id); q.make();
      return '<div class="t"><div class="qr">'+q.createSvgTag({cellSize:2,margin:0,scalable:true})+'</div><div class="tx"><b>'+E(x.ma||'')+'</b><div class="sk">'+E(x.sku||x.ten)+'</div>'+(x.custom?'<div class="cu">✎ '+E(x.custom.slice(0,70))+'</div>':'')+
        '<div class="ft">'+E(x.kenh||'')+(x.han?' · hạn '+x.han.slice(8,10)+'/'+x.han.slice(5,7):'')+(x.n>1?' · '+x.k+'/'+x.n:'')+' · <i>'+phan+'</i></div></div></div>'; };
    var phanCua=function(x){ var l=x.loai||''; return l==='NGON'?['NGỌN']:l==='CHUOI'?['CHUÔI']:l==='NOI'?['NỐI']:(l==='GAY1K'||l==='PK')?['GẬY']:['GẬY','CHUÔI']; };   /* gậy 2 khúc = 2 tem; ngọn / chuôi / nối / gậy 1 khúc bán lẻ = 1 tem */
    var h=ds.map(function(x){ return phanCua(x).map(function(ph){ return tem(x,ph); }).join(''); }).join('');
    var css='@page{size:A4;margin:6mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:0}'+
      '.t{height:36mm;border:1px dashed #999;padding:2mm;display:flex;gap:2mm;overflow:hidden;break-inside:avoid}.qr{width:24mm;height:24mm;flex:none}.qr svg{width:24mm;height:24mm}.tx{min-width:0;font-size:8pt;line-height:1.2}'+
      '.tx b{font-size:12pt;display:block;word-break:break-all}.sk{font-weight:700;word-break:break-all}.cu{font-size:7.5pt;background:#eee;padding:0 2px;margin-top:1px}.ft{font-size:7pt;color:#333;margin-top:1px}';
    var html='<!doctype html><html><head><meta charset="utf-8"><title>Tem hàng lẻ</title><style>'+css+'</style></head><body><div class="g">'+h+'</div></body></html>';
    window.__hlTem=html; var cu=document.getElementById('hlTemF'); if(cu) cu.remove();
    var f=document.createElement('iframe'); f.id='hlTemF'; f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    var dd=f.contentWindow.document; dd.open(); dd.write(html); dd.close(); setTimeout(function(){ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){} },400); }); }
(function(){ if(document.getElementById('hlCss')) return; var st=document.createElement('style'); st.id='hlCss'; st.textContent=
  '.hl-nut{display:flex;gap:6px;flex-wrap:wrap}.hl-tong{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin:8px 0}.hl-o{border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--panel2)}.hl-o b{display:block;font-size:20px}.hl-o span{font-size:12px;color:var(--ink3)}.hl-o.canh{border-color:#e08a1e}.hl-o.canh b{color:#e08a1e}'+
  '.hl-che{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.hl-che button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:20px;padding:6px 12px;min-height:36px;cursor:pointer}.hl-che button.on{background:var(--accent,#1EA7FF);color:#fff;border-color:transparent}'+
  '.hl-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.hl-dolai{border-color:#c0392b!important}.hl-tim{width:100%;max-width:360px;margin:6px 0 8px}'+
  '.hl-card{border:1px solid var(--line);border-left:5px solid #1e7f5c;border-radius:8px;margin:6px 0;background:var(--panel2)}.hl-card.vang{border-left-color:#d29b2a}.hl-card.do{border-left-color:#c0392b}'+
  '.hl-cdau{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;width:100%;padding:10px 12px;background:none;border:0;color:var(--ink);text-align:left;cursor:pointer;min-height:44px}.hl-cdau span{color:var(--ink3);font-size:13px}.hl-cdau em,.hl-dong em{color:#e05b4f;font-style:normal;font-weight:700}'+
  '.hl-ds{padding:0 10px 10px}.hl-dong{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-top:1px solid var(--line);cursor:pointer}.hl-dong input{width:22px;height:22px;flex:none;margin-top:2px}.hl-dong.tre{background:rgba(192,57,43,.08)}.hl-ma{font-size:15px}.hl-sku{font-weight:600}'+
  '.hl-dk{display:inline-block;background:#e3f1ff;color:#0b3e75;border-radius:4px;padding:1px 6px;font-size:13px;font-weight:600;margin-top:2px}.hl-dk.qua{background:#fde5e3;color:#8f1f1a}.hl-dk.chua{background:#eef0f2;color:#3f4a53;font-weight:500}'+
  '.hl-cus{display:inline-block;background:#fff3c4;color:#5a4300;border-radius:4px;padding:1px 6px;font-size:13px;margin-top:2px}.hl-cus.big{font-size:15px;display:block;margin:4px 0}.hl-tac{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}'+
  '#hlQ{position:fixed;inset:0;z-index:9500;background:rgba(5,10,14,.75);display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:12px}.hl-qhop{background:var(--panel,#fff);border-radius:12px;width:100%;max-width:520px;padding:12px}.hl-qdau{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}'+
  '.hl-chup{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0 8px}.hl-chup .btn{min-height:44px;font-size:16px;cursor:pointer}'+
  '.hl-cam{width:100%;min-height:120px;border-radius:8px;overflow:hidden;background:#000;color:#fff}.hl-cam .note{color:var(--ink);background:var(--panel2)}.hl-tay{display:flex;gap:6px;margin:8px 0}.hl-tay input{flex:1;min-width:0;font-size:16px}'+
  '.hl-kq{max-height:45vh;overflow:auto}.hl-kqo{border-radius:8px;padding:8px 10px;margin:6px 0;border:2px solid var(--line)}.hl-kqo.dung{border-color:#1e7f5c}.hl-kqo.canh{border-color:#e08a1e}.hl-kqo.sai{border-color:#c0392b}.hl-kqma{font-size:20px;font-weight:800}.hl-kqsku{font-size:16px;font-weight:700}.hl-kqtt{margin-top:4px;font-weight:600}'+
  '.hl-kqnoi{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:9600;background:var(--panel,#fff);border-radius:12px;padding:10px;width:min(480px,94vw);box-shadow:0 10px 40px rgba(0,0,0,.5)}';
  document.head.appendChild(st); })();

/* 06/12: kiểm tra quyền ghi Sheet đơn thật (không sửa gì) – ban điều hành */
function hlKiemTra(){ toast('Đang kiểm tra Sheet đơn…',true); call('hlKiemTraGhi',[],function(r){
  if(!r||!r.ok){ toast((r&&r.msg)||'Không kiểm tra được'); return; }
  var h='<div style="font-size:18px;font-weight:800;margin-bottom:4px">'+(r.dat?'✅ Web ghi / chuyển được trên Sheet đơn':'⚠ Có chỗ bị chặn')+'</div><div style="font-size:13px;color:var(--ink3)">Tài khoản chạy web: '+esc(r.ai||'(không đọc được)')+'</div>'+
    r.kq.map(function(t){ return '<div style="border-top:1px solid var(--line);margin-top:6px;padding-top:6px"><b>'+esc(t.tab)+'</b> '+(t.loi.length?'<span style="color:#e05b4f">✗</span>':'<span style="color:#1e7f5c">✓</span>')+
      '<div style="font-size:13px">'+Object.keys(t.cot).map(function(k){ return esc(k)+': '+(t.cot[k]?'"'+esc(t.cot[k])+'"':'<i>không có</i>'); }).join(' · ')+'</div>'+
      (t.trong?'<div style="font-size:13px">Tab chưa có đơn – bỏ qua</div>':'')+'<div style="font-size:13px">Vùng khóa: '+(t.khoa.length?t.khoa.map(function(k){ return esc(k.loai)+(k.sua?' (web sửa được)':' <b style="color:#e05b4f">(web KHÔNG sửa được)</b>'); }).join(' · '):'không có')+'</div>'+
      (t.loi.length?'<div style="color:#e05b4f;font-size:13px">'+t.loi.map(esc).join('<br>')+'</div>':'')+'</div>'; }).join('');
  hlKqNoi({kq:[]}); var n=document.getElementById('hlKqN'); if(n) n.innerHTML=h+'<div style="text-align:right;margin-top:8px"><button class="btn sm" type="button" onclick="this.closest(\'#hlKqN\').remove()">Đóng</button></div>'; }); }
/* ===== 06/12: BIÊN BẢN GIAO NHẬN THEO NGÀY (PDF / Excel) – thay bản ghi tay ===== */
var HL_BB=[['UV','In UV – đã in xong','In UV','(In UV)',function(r){return r.hd==='NHAN'&&r.bp==='UV'}],['HT','In UV → Hoàn thiện','In UV','Hoàn thiện',function(r){return r.hd==='NHAN'&&r.bp==='HT'}],
  ['DG','Hoàn thiện → Đóng gói','Hoàn thiện','Đóng gói',function(r){return r.hd==='NHAN'&&r.bp==='DG'}],['GUI','Đóng gói → Gửi khách','Đóng gói','Khách hàng / vận chuyển',function(r){return r.hd==='GUI'}],
  ['HONG','Hỏng → làm lại','Bộ phận phát hiện','Bộ phận làm lại',function(r){return r.hd==='HONG'}]];
function hlBBMo(){ var cu=document.getElementById('hlBB'); if(cu) cu.remove(); var hn=(HL.d&&HL.d.hn)||dhHomNay();
  var n=document.createElement('div'); n.id='hlBB'; n.setAttribute('role','dialog'); n.setAttribute('aria-label','Biên bản giao nhận theo ngày'); n.style.cssText='position:fixed;inset:0;z-index:9400;background:rgba(5,10,14,.7);display:flex;justify-content:center;align-items:flex-start;padding:40px 12px;overflow:auto';
  n.innerHTML='<div class="card" style="max-width:520px;width:100%;margin:0"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">📋 Biên bản giao nhận theo ngày</h3><button class="btn sm" type="button" onclick="document.getElementById(\'hlBB\').remove()" aria-label="Đóng">✕</button></div>'+
    '<div class="row r2" style="margin-top:10px"><div><label>Từ ngày</label><input type="date" id="hlBBtu" value="'+hn+'"></div><div><label>Đến ngày</label><input type="date" id="hlBBden" value="'+hn+'"></div></div>'+
    '<label>Phần cần lập</label><div style="display:grid;gap:4px;margin:4px 0 8px">'+HL_BB.map(function(b){ return '<label style="display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-size:14px"><input type="checkbox" class="hlBBc" value="'+b[0]+'" checked style="width:20px;height:20px"> '+esc(b[1])+'</label>'; }).join('')+'</div>'+
    '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn" type="button" onclick="hlBBLam(\'xlsx\')">Tải Excel</button><button class="btn pri" type="button" onclick="hlBBLam(\'pdf\')">Xem &amp; in PDF</button></div>'+
    '<div class="note" style="margin-top:8px">Lấy từ các lần quét tem trên web. Mỗi phần 1 bảng (PDF) / 1 trang tính (Excel), có ô ký bên giao – bên nhận.</div></div>';
  n.onclick=function(e){ if(e.target===n) n.remove(); }; document.body.appendChild(n); }
function hlBBLam(dang){ var tu=$('hlBBtu').value, den=$('hlBBden').value, chon=[].slice.call(document.querySelectorAll('.hlBBc:checked')).map(function(x){return x.value});
  if(!tu||!den||den<tu){ toast('Chọn ngày cho đúng'); return; } if(!chon.length){ toast('Chọn ít nhất 1 phần'); return; }
  call('hlNhatKy',[tu,den],function(r){ if(!r||!r.ok){ toast((r&&r.msg)||'Không đọc được'); return; } window.__hlBBds=r.ds;
    var phan=HL_BB.filter(function(b){ return chon.indexOf(b[0])>=0; }).map(function(b){ return {b:b, ds:r.ds.filter(b[4])}; });
    var tg=tu===den?hlNgVN(tu):hlNgVN(tu)+' – '+hlNgVN(den);
    if(dang==='xlsx') hlBBExcel(phan,tg,tu,den); else hlBBPdf(phan,tg); }); }
function hlNgVN(s){ return s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4); }
function hlBBCot(b){ return b[0]==='GUI'?['STT','Giờ','Mã đơn','SKU / sản phẩm','Yêu cầu custom','Cây','Kênh','Người ghi','Mã vận đơn']:b[0]==='HONG'?['STT','Giờ','Mã đơn','SKU / sản phẩm','Cây','Kênh','Làm lại tại','Lý do','Người báo']:['STT','Giờ','Mã đơn','SKU / sản phẩm','Yêu cầu custom','Cây','Kênh','Người nhận','Ghi chú']; }
function hlBBDong(b,r,i){ var sp=r.sku||r.ten, g=r.luc.slice(11,16)+(r.luc.slice(0,10)!==(window.__hlBBdon||'')?' '+r.luc.slice(8,10)+'/'+r.luc.slice(5,7):'');
  return b[0]==='GUI'?[i+1,g,r.ma,sp,r.custom,r.cay,r.kenh,r.ai,r.vd]:b[0]==='HONG'?[i+1,g,r.ma,sp,r.cay,r.kenh,HL_BPT[r.ve]||r.ve,r.gc,r.ai]:[i+1,g,r.ma,sp,r.custom,r.cay,r.kenh,r.ai,r.gc]; }
function hlBBPdf(phan,tg){ var E=function(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
  var dau='<div class="dau"><div><b>CÔNG TY TNHH CARBON BILLIARDS</b><br>Khối Sản xuất</div><div style="text-align:center"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b style="font-weight:600">Độc lập – Tự do – Hạnh phúc</b></div></div>';
  var h=phan.map(function(p,k){ var b=p.b, kenh={}; p.ds.forEach(function(r){ kenh[r.kenh]=(kenh[r.kenh]||0)+1; });
    return '<div class="trang'+(k?' moi':'')+'">'+dau+'<h1>BIÊN BẢN GIAO NHẬN HÀNG LẺ + POD</h1><p class="ve">'+E(b[1].toUpperCase())+' · NGÀY '+E(tg)+'</p>'+
      '<p><b>Bên giao:</b> '+E(b[2])+' &nbsp;·&nbsp; <b>Bên nhận:</b> '+E(b[3])+' &nbsp;·&nbsp; <b>Tổng: '+p.ds.length+' cây</b>'+(Object.keys(kenh).length?' ('+Object.keys(kenh).map(function(x){ return E(x)+' '+kenh[x]; }).join(' · ')+')':'')+'</p>'+
      (p.ds.length?'<table><thead><tr>'+hlBBCot(b).map(function(c){ return '<th>'+c+'</th>'; }).join('')+'</tr></thead><tbody>'+p.ds.map(function(r,i){ return '<tr>'+hlBBDong(b,r,i).map(function(c){ return '<td>'+E(c)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table>':'<p class="nho">Không có lần quét nào trong ngày.</p>')+
      '<div class="ky"><div><b>BÊN GIAO</b><i>(Ký, ghi rõ họ tên)</i></div><div><b>BÊN NHẬN</b><i>(Ký, ghi rõ họ tên)</i></div></div></div>'; }).join('');
  var css='@page{size:A4;margin:11mm 11mm 12mm 11mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Arial,sans-serif;font-size:9pt;color:#1d2a33;margin:0}.moi{break-before:page}'+
    '.dau{display:flex;justify-content:space-between;font-size:9.5pt;border-bottom:2px solid #0f4c5c;padding-bottom:5px}.dau b{color:#0f4c5c}h1{text-align:center;font-size:15pt;color:#0f4c5c;margin:10px 0 0}.ve{text-align:center;font-weight:700;margin:2px 0 8px}'+
    'table{width:100%;border-collapse:collapse;font-size:8.3pt}th,td{border:1px solid #c9d1d7;padding:3px 4px;text-align:left;vertical-align:top}th{background:#e7eff1;color:#0f4c5c}tr{break-inside:avoid}.nho{color:#5b6770}'+
    '.ky{display:flex;justify-content:space-around;margin-top:16px;text-align:center;break-inside:avoid}.ky b{display:block}.ky i{display:block;color:#8a949c;margin-bottom:50px}';
  var html='<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Biên bản giao nhận '+E(tg)+'</title><style>'+css+'</style></head><body>'+h+'</body></html>';
  window.__hlBBhtml=html; var cu=document.getElementById('hlBBF'); if(cu) cu.remove(); var f=document.createElement('iframe'); f.id='hlBBF'; f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  var dd=f.contentWindow.document; dd.open(); dd.write(html); dd.close(); setTimeout(function(){ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){} },400); }
function hlBBExcel(phan,tg,tu,den){
  napThuVien('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','XLSX',function(){
    var wb=XLSX.utils.book_new();
    phan.forEach(function(p){ var b=p.b, rows=[['BIÊN BẢN GIAO NHẬN HÀNG LẺ + POD – '+b[1]+' – ngày '+tg],['Bên giao: '+b[2]+' · Bên nhận: '+b[3]+' · Tổng: '+p.ds.length+' cây'],[],hlBBCot(b)].concat(p.ds.map(function(r,i){ return hlBBDong(b,r,i); }));
      var ws=XLSX.utils.aoa_to_sheet(rows); ws['!cols']=hlBBCot(b).map(function(c,i){ return {wch:[5,10,20,34,30,6,16,18,24][i]||14}; }); XLSX.utils.book_append_sheet(wb,ws,b[1].replace(/[\[\]:*?\/\\]/g,' ').slice(0,31)); });
    var ten='Giao-nhan-hang-le-'+tu+(den!==tu?'_'+den:'')+'.xlsx'; window.__hlBBwb=wb; XLSX.writeFile(wb,ten); toast('Đã tải '+ten,true); }); }
/* 06/12 (chủ dự án): NGƯỜI QUÉT THAY – ban điều hành thêm / bớt mã NV cho từng bộ phận (mặc định 3 trưởng phòng). Lưu ở máy chủ (hlThayLuu). */
var HL_BPT3={UV:'In UV',HT:'Hoàn thiện',DG:'Đóng gói'};
function hlThayMo(){ call('hlThayLay',[],hlThayVe); }
function hlThayVe(r){
  if(!r||!r.ok){ toast((r&&r.msg)||'Không đọc được danh sách'); return; }
  var dong=function(x){ return '<tr><td><b>'+esc(x.ma)+'</b></td><td>'+esc(x.ten||'')+(x.tk?'':' <span style="color:#e05b4f;font-size:12px">(chưa có tài khoản web)</span>')+'</td><td>'+esc(HL_BPT3[x.bp]||x.bp)+'</td><td>'+(x.chinh?'<span style="color:var(--ink3);font-size:12px">phụ trách chính</span>':'<button class="btn sm dg" type="button" onclick="hlThayLuu(\''+esc(x.ma)+'\',\'\')">Bỏ</button>')+'</td></tr>'; };
  var h='<div style="font-size:18px;font-weight:800;margin-bottom:4px">👥 Người quét thay</div><div style="font-size:13px;color:var(--ink3);margin-bottom:8px">Khi Lâm / Thắng / Linh nghỉ, người trong danh sách đăng nhập tài khoản của mình là quét được cho bộ phận đã chọn. Nhật ký vẫn ghi đúng tên người quét.</div>'+
    '<div style="overflow-x:auto"><table class="tbl" style="width:100%;font-size:13px"><thead><tr><th>Mã NV</th><th>Họ tên</th><th>Quét cho</th><th></th></tr></thead><tbody>'+r.ds.map(dong).join('')+'</tbody></table></div>'+
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center"><input id="hlThayMa" placeholder="Mã NV, vd. C083" style="width:130px" autocomplete="off"><select id="hlThayBp"><option value="UV">In UV</option><option value="HT">Hoàn thiện</option><option value="DG">Đóng gói</option></select><button class="btn pri sm" type="button" onclick="hlThayLuu(document.getElementById(\'hlThayMa\').value,document.getElementById(\'hlThayBp\').value)">Thêm / đổi</button></div>'+
    '<div style="text-align:right;margin-top:10px"><button class="btn sm" type="button" onclick="this.closest(\'#hlKqN\').remove()">Đóng</button></div>';
  var n=document.getElementById('hlKqN'); if(!n){ hlKqNoi({kq:[]}); n=document.getElementById('hlKqN'); } if(n) n.innerHTML=h;
}
function hlThayLuu(ma,bp){ ma=String(ma||'').trim().toUpperCase(); if(!ma){ toast('Nhập mã nhân viên'); return; }
  if(!bp&&!confirm('Bỏ '+ma+' khỏi danh sách người quét thay?')) return;
  call('hlThayLuu',[ma,bp||''],function(r){ if(r&&r.ok) toast(bp?'Đã lưu '+ma+' quét thay '+(HL_BPT3[bp]||bp):'Đã bỏ '+ma,true); hlThayVe(r); }); }


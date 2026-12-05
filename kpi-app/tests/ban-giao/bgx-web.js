/* ===== BÀN GIAO XƯỞNG – Dealer / Kho / Nội địa / OEM (06/12). Máy chủ: layBGX / taoBGX / nhanBGX (tests/ban-giao/ban-giao.gs) =====
   Chỉ nắm số lượng giữa các xưởng theo mã SP – không đổi trạng thái đơn. Dealer: Hoàn thiện → Đóng gói ghi mã đơn từng dòng. */
var BGX={d:null,tu:'',den:'',xem:'',f:null}, BGX_TT={CHO:'Chờ nhận',NHAN:'Đã nhận',TUCHOI:'Bị từ chối',HUY:'Đã hủy'};
function bgxTai(){ call('layBGX',[BGX.tu,BGX.den],function(r){ if(tabHienTai!=='bgx') return; bgxNhan(r); }); }
function bgxNhan(r){ if(!r||!r.ok){ $('main').innerHTML='<div class="ptitle">Bàn giao xưởng</div><div class="alert a-bd">'+esc((r&&r.msg)||'Không tải được.')+'</div>'; return; } BGX.d=r; BGX.tu=r.tu; BGX.den=r.den; bgxVe(); }
function bgxTenX(m){ if(m==='PHE') return 'Phế'; var x=(BGX.d.xuong||[]).filter(function(y){ return y.ma===m; })[0]; return x?x.ten:m; }
function bgxSo(n){ return Number(n||0).toLocaleString('vi-VN'); }
function bgxNg(s){ return s?s.slice(8,10)+'/'+s.slice(5,7):''; }
function bgxTong(p,k){ var t=0; p.ds.forEach(function(x){ t+=(k==='nhan'?(x.nhan==null?0:x.nhan):x.sl); }); return t; }
function bgxTre(p){ if(p.tt!=='CHO'||!p.luc) return false; var t=new Date(p.luc.replace(' ','T')+':00+07:00').getTime(); return Date.now()-t>24*3600e3; }
function bgxCuaToi(p){ var x=BGX.d.x; return !x||p.tu===x||p.den===x; }
function bgxVe(){
  var r=BGX.d, x=r.x, xem=r.chu?BGX.xem:x, ds=r.phieu.filter(function(p){ return !xem||p.tu===xem||p.den===xem; });
  var cho=ds.filter(function(p){ return p.tt==='CHO'&&(r.chu?(!xem||p.den===xem):p.den===x); }), daGui=ds.filter(function(p){ return p.tt==='CHO'&&!r.chu&&p.tu===x; });
  var h='<div class="ptitle">Bàn giao xưởng</div><div class="pdesc">Kênh Dealer · Kho · Nội địa · OEM. Giao theo mã sản phẩm + số lượng để nắm số giữa các xưởng – chưa đổi trạng thái đơn. Riêng Dealer: Hoàn thiện giao Đóng gói ghi rõ mã đơn.'+(x?' Xưởng của bạn: <b>'+esc(bgxTenX(x))+'</b>.':'')+'</div>';
  h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><button class="btn pri" type="button" onclick="bgxMoPhieu()">+ Lập phiếu</button><button class="btn" type="button" onclick="bgxBCMo()">📋 Biên bản / tổng hợp</button><button class="btn" type="button" onclick="bgxTai()" title="Tải lại">⟳</button>'+
    (r.chu?'<select id="bgxXem" style="width:auto" onchange="BGX.xem=this.value;bgxVe()" aria-label="Xem xưởng"><option value="">Tất cả xưởng</option>'+r.xuong.map(function(y){ return '<option value="'+y.ma+'"'+(BGX.xem===y.ma?' selected':'')+'>'+esc(y.ten)+'</option>'; }).join('')+'</select>':'')+
    '<span style="font-size:13px;color:var(--ink3)">Lịch sử từ</span><input type="date" id="bgxTu" value="'+r.tu+'" max="'+r.hn+'" style="width:auto"><span style="font-size:13px;color:var(--ink3)">đến</span><input type="date" id="bgxDen" value="'+r.den+'" max="'+r.hn+'" style="width:auto"><button class="btn sm" type="button" onclick="BGX.tu=$(\'bgxTu\').value;BGX.den=$(\'bgxDen\').value;bgxTai()">Xem</button></div>';
  h+='<div class="card" style="padding:14px"><h3>'+(r.chu?'Phiếu đang chờ nhận':'Chờ xưởng bạn nhận')+' <span>'+cho.length+' phiếu</span></h3>'+(cho.length?cho.map(function(p){ return bgxThe(p,'nhan'); }).join(''):'<div style="color:var(--ink3);font-size:13px">Không có phiếu nào chờ.</div>')+'</div>';
  if(daGui.length) h+='<div class="card" style="padding:14px"><h3>Xưởng bạn đã giao – chờ bên kia nhận <span>'+daGui.length+' phiếu</span></h3>'+daGui.map(function(p){ return bgxThe(p,'gui'); }).join('')+'</div>';
  var ls=ds.filter(function(p){ return p.ngay>=r.tu&&p.ngay<=r.den; });
  h+='<div class="card" style="padding:14px"><h3>Lịch sử '+bgxNg(r.tu)+' – '+bgxNg(r.den)+' <span>'+ls.length+' phiếu · bấm dòng để xem chi tiết</span></h3>'+(ls.length?'<div class="tw"><table><thead><tr><th>Ngày</th><th>Phiếu</th><th>Loại</th><th>Từ → Đến</th><th>Kênh</th><th style="text-align:right">Giao</th><th style="text-align:right">Nhận</th><th>Trạng thái</th></tr></thead><tbody>'+
    ls.map(function(p){ var g=bgxTong(p,'sl'), n=bgxTong(p,'nhan'), lech=p.tt==='NHAN'&&n!==g;
      return '<tr style="cursor:pointer" onclick="bgxChiTiet(\''+p.id+'\')"><td>'+bgxNg(p.ngay)+'</td><td>'+esc(p.id)+'</td><td>'+esc(r.loai[p.loai]||p.loai)+'</td><td>'+esc(bgxTenX(p.tu))+' → '+esc(bgxTenX(p.den))+'</td><td>'+esc(p.kenh)+'</td><td style="text-align:right">'+bgxSo(g)+'</td><td style="text-align:right'+(lech?';color:#e05b4f;font-weight:700':'')+'">'+(p.tt==='NHAN'?bgxSo(n):'–')+'</td><td>'+(bgxTre(p)?'<b style="color:#d9822b">Chờ > 24 giờ</b>':esc(BGX_TT[p.tt]||p.tt))+'</td></tr>'; }).join('')+'</tbody></table></div>':'<div style="color:var(--ink3);font-size:13px">Chưa có phiếu trong khoảng này.</div>')+'</div>';
  $('main').innerHTML=h;
}
function bgxThe(p,kieu){ var r=BGX.d, tre=bgxTre(p);
  var h='<div style="border:1px solid '+(tre?'#d9822b':'var(--line)')+';background:'+(tre?'rgba(217,130,43,.1)':'transparent')+';border-radius:10px;padding:10px;margin-bottom:10px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><b>'+esc(bgxTenX(p.tu))+' → '+esc(bgxTenX(p.den))+' · '+esc(p.kenh)+'</b><span style="font-size:12px;color:var(--ink3)">'+esc(p.id)+' · ngày '+bgxNg(p.ngay)+' · lập '+esc(p.luc.slice(11))+' '+bgxNg(p.luc)+' bởi '+esc(p.ai)+(tre?' · <b style="color:#d9822b">chờ quá 24 giờ</b>':'')+'</span></div>'+
    '<div class="tw"><table style="margin-top:6px"><thead><tr><th>#</th><th>Mã SP</th><th>Tên</th>'+(p.ds.some(function(x){ return x.don; })?'<th>Mã đơn</th>':'')+'<th style="text-align:right">Giao</th>'+(kieu==='nhan'?'<th style="text-align:right">Thực nhận</th>':'')+'</tr></thead><tbody>'+
    p.ds.map(function(x){ return '<tr><td>'+x.d+'</td><td>'+esc(x.ma)+(x.la?' <span title="Mã không có trong đơn đang mở" style="color:#d9822b">⚑</span>':'')+'</td><td>'+esc(x.ten)+(x.gc?'<div style="font-size:12px;color:var(--ink3)">'+esc(x.gc)+'</div>':'')+'</td>'+(p.ds.some(function(y){ return y.don; })?'<td>'+esc(x.don)+'</td>':'')+'<td style="text-align:right">'+bgxSo(x.sl)+'</td>'+(kieu==='nhan'?'<td style="text-align:right"><input type="number" min="0" step="1" inputmode="numeric" class="bgxN" data-p="'+p.id+'" data-d="'+x.d+'" value="'+x.sl+'" style="width:80px" aria-label="Thực nhận dòng '+x.d+'"></td>':'')+'</tr>'; }).join('')+
    '<tr style="font-weight:700"><td></td><td colspan="'+(p.ds.some(function(x){ return x.don; })?3:2)+'">Tổng '+p.ds.length+' dòng</td><td style="text-align:right">'+bgxSo(bgxTong(p,'sl'))+'</td>'+(kieu==='nhan'?'<td></td>':'')+'</tr></tbody></table></div>'+
    '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap">'+(kieu==='nhan'?'<input id="bgxGc_'+p.id+'" placeholder="Ghi chú (nếu lệch)" style="flex:1 1 160px"><button class="btn dg" type="button" onclick="bgxNhan2(\''+p.id+'\',false)">✗ Từ chối</button><button class="btn pri" type="button" onclick="bgxNhan2(\''+p.id+'\',true)">✓ Xác nhận đã nhận</button>':'<button class="btn sm dg" type="button" onclick="bgxHuy(\''+p.id+'\')">Hủy phiếu</button>')+'</div></div>';
  return h; }
function bgxNhan2(id,dong){ var nhan={}, sai=''; [].slice.call(document.querySelectorAll('.bgxN')).forEach(function(i){ if(i.getAttribute('data-p')!==id) return; var v=String(i.value).trim(); if(v!==''&&!(+v>=0&&Math.floor(+v)===+v)) sai='Số thực nhận phải là số nguyên ≥ 0'; nhan[i.getAttribute('data-d')]=v; });
  if(sai){ toast(sai); return; } var gc=(($('bgxGc_'+id)||{}).value||'').trim();
  if(!dong){ if(!gc) gc=prompt('Lý do từ chối phiếu?')||''; if(!gc.trim()){ toast('Cần ghi lý do từ chối'); return; } }
  call('nhanBGX',[id,{ok:dong,nhan:nhan,gc:gc,xemTu:BGX.tu,xemDen:BGX.den}],function(r){ if(r&&r.ok) toast(dong?'Đã xác nhận nhận hàng':'Đã từ chối phiếu',true); else { toast((r&&r.msg)||'Chưa lưu được'); return; } bgxNhan(r); }); }
function bgxHuy(id){ if(!confirm('Hủy phiếu '+id+'?')) return; call('nhanBGX',[id,{huy:true,xemTu:BGX.tu,xemDen:BGX.den}],function(r){ if(r&&r.ok) toast('Đã hủy phiếu',true); else { toast((r&&r.msg)||'Chưa hủy được'); return; } bgxNhan(r); }); }
function bgxChiTiet(id){ var p=BGX.d.phieu.filter(function(x){ return x.id===id; })[0]; if(!p) return;
  var n=document.createElement('div'); n.id='bgxCT'; n.setAttribute('role','dialog'); n.style.cssText='position:fixed;inset:0;z-index:9400;background:rgba(5,10,14,.7);display:flex;justify-content:center;align-items:flex-start;padding:40px 12px;overflow:auto';
  var lech=p.ds.map(function(x){ return x.nhan!=null&&x.nhan!==x.sl?'<div>Dòng '+x.d+' '+esc(x.ma)+': giao '+x.sl+', nhận '+x.nhan+'</div>':''; }).join('');
  n.innerHTML='<div class="card" style="max-width:720px;width:100%;margin:0">'+bgxThe(p,'xem').replace(/<button[^>]*Hủy phiếu<\/button>/,'')+'<div style="font-size:13px">'+esc(BGX.d.loai[p.loai]||p.loai)+' · '+esc(BGX_TT[p.tt]||p.tt)+(p.aiNhan?' · '+(p.tt==='HUY'?'hủy':'xử lý')+' bởi '+esc(p.aiNhan)+' lúc '+esc(p.lucNhan.slice(11))+' '+bgxNg(p.lucNhan):'')+(p.gcNhan?' · ghi chú: '+esc(p.gcNhan):'')+'</div>'+(lech?'<div style="color:#e05b4f;font-size:13px;margin-top:4px">'+lech+'</div>':'')+
    '<div style="text-align:right;margin-top:8px"><button class="btn" type="button" onclick="this.closest(\'#bgxCT\').remove()">Đóng</button></div></div>';
  n.onclick=function(e){ if(e.target===n) n.remove(); }; document.body.appendChild(n); }
/* ---- Lập phiếu ---- */
function bgxKe(tu,buoc){ var a=BGX.d.xuong.map(function(x){ return x.ma; }), i=a.indexOf(tu); return a[i+buoc]||''; }
function bgxMoPhieu(){ var r=BGX.d, tu=r.x||(BGX.xem||r.xuong[0].ma);
  BGX.f={loai:'GIAO',tu:tu,den:bgxKe(tu,1),kenh:'Kho',ngay:r.hn,ds:[{ma:'',ten:'',sl:'',don:'',gc:''}]}; bgxFormVe(); }
function bgxDocForm(){ var f=BGX.f; if(!f||!$('bgxF')) return; f.loai=$('bgxLoai').value; f.tu=$('bgxTuX')?$('bgxTuX').value:f.tu; f.den=$('bgxDenX')?$('bgxDenX').value:f.den; f.kenh=$('bgxKenh').value; f.ngay=$('bgxNgay').value;
  f.ds=[].slice.call(document.querySelectorAll('#bgxF .bgxDong')).map(function(d){ var q=function(c){ return d.querySelector('.'+c).value; }; return {ma:q('bm').trim(),ten:q('bt').trim(),sl:q('bs').trim(),don:q('bd').trim(),gc:q('bg').trim()}; }); }
function bgxDoi(k){ bgxDocForm(); var f=BGX.f; if(k==='loai'||k==='tu'){ f.den=f.loai==='TRA'?bgxKe(f.tu,-1):bgxKe(f.tu,1); } bgxFormVe(); }
function bgxCanDon(){ var f=BGX.f; return f.kenh==='Dealer'&&f.loai==='GIAO'&&f.tu==='HT'&&f.den==='DG'; }
function bgxFormVe(){ var r=BGX.d, f=BGX.f, cu=$('bgxF'); if(cu) cu.remove();
  var dm=r.dm.filter(function(x){ return x.kenh[f.kenh]; }), op=function(a,v,t){ return a.map(function(x){ return '<option value="'+esc(x[0])+'"'+(x[0]===v?' selected':'')+'>'+esc(x[1])+'</option>'; }).join(''); };
  var xs=r.xuong.map(function(x){ return [x.ma,x.ten]; }), can=bgxCanDon();
  var n=document.createElement('div'); n.id='bgxF'; n.setAttribute('role','dialog'); n.setAttribute('aria-label','Lập phiếu bàn giao'); n.style.cssText='position:fixed;inset:0;z-index:9400;background:rgba(5,10,14,.7);display:flex;justify-content:center;align-items:flex-start;padding:30px 10px;overflow:auto';
  var h='<div class="card" style="max-width:860px;width:100%;margin:0"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">Lập phiếu bàn giao</h3><button class="btn sm" type="button" onclick="$(\'bgxF\').remove()" aria-label="Đóng">✕</button></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'+
    '<label style="font-size:12px">Loại<br><select id="bgxLoai" onchange="bgxDoi(\'loai\')">'+op(Object.keys(r.loai).map(function(k){ return [k,r.loai[k]]; }),f.loai)+'</select></label>'+
    '<label style="font-size:12px">Xưởng giao<br>'+(r.x?'<b style="display:inline-block;padding:8px 0">'+esc(bgxTenX(r.x))+'</b>':'<select id="bgxTuX" onchange="bgxDoi(\'tu\')">'+op(xs,f.tu)+'</select>')+'</label>'+
    (f.loai==='HONG'?'':'<label style="font-size:12px">Xưởng nhận<br><select id="bgxDenX" onchange="bgxDoi()">'+op([['','– chọn –']].concat(xs.filter(function(x){ return x[0]!==f.tu; })),f.den)+'</select></label>')+
    '<label style="font-size:12px">Kênh<br><select id="bgxKenh" onchange="bgxDoi()">'+op(r.kenh.map(function(k){ return [k,k]; }),f.kenh)+'</select></label>'+
    '<label style="font-size:12px">Ngày<br><input type="date" id="bgxNgay" value="'+f.ngay+'" max="'+r.hn+'" min="'+bgxLui(r.hn,2)+'"></label></div>'+
    (can?'<div class="alert a-wn" style="margin-top:8px">Dealer – Hoàn thiện giao Đóng gói: ghi <b>mã đơn</b> cho từng dòng.</div>':'')+
    '<datalist id="bgxDL">'+dm.map(function(x){ return '<option value="'+esc(x.ma)+'">'+esc(x.ten)+'</option>'; }).join('')+'</datalist>'+
    '<div style="margin-top:10px;display:grid;gap:6px">'+f.ds.map(function(x,i){ var o=r.dm.filter(function(y){ return y.ma===x.ma; })[0], don=o&&o.kenh[f.kenh]||[];
      return '<div class="bgxDong" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;border-bottom:1px dashed var(--line);padding-bottom:6px"><b style="width:20px">'+(i+1)+'</b>'+
        '<input class="bm" list="bgxDL" placeholder="Mã SP" value="'+esc(x.ma)+'" style="flex:1 1 150px" onchange="bgxMaDoi(this)" aria-label="Mã sản phẩm dòng '+(i+1)+'">'+
        '<input class="bt" placeholder="Tên hàng" value="'+esc(x.ten)+'" style="flex:2 1 200px" aria-label="Tên hàng">'+
        '<input class="bs" type="number" min="1" step="1" inputmode="numeric" placeholder="SL" value="'+esc(x.sl)+'" style="width:80px" aria-label="Số lượng">'+
        '<input class="bd" list="bgxDon'+i+'" placeholder="Mã đơn'+(can?' *':'')+'" value="'+esc(x.don)+'" style="width:120px'+(can?'':';opacity:.7')+'" aria-label="Mã đơn"><datalist id="bgxDon'+i+'">'+don.map(function(m){ return '<option value="'+esc(m)+'">'; }).join('')+'</datalist>'+
        '<input class="bg" placeholder="Ghi chú" value="'+esc(x.gc)+'" style="flex:1 1 120px" aria-label="Ghi chú">'+
        (o||!x.ma?'':'<span title="Mã không có trong đơn đang mở của kênh này – vẫn lưu, ban điều hành chuẩn hóa sau" style="color:#d9822b">⚑ mã lạ</span>')+
        '<button class="btn sm" type="button" onclick="bgxBoDong('+i+')" aria-label="Xóa dòng">✕</button></div>'; }).join('')+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" type="button" onclick="bgxDocForm();BGX.f.ds.push({ma:\'\',ten:\'\',sl:\'\',don:\'\',gc:\'\'});bgxFormVe()">+ Dòng</button><button class="btn sm" type="button" onclick="bgxChep()">⧉ Chép phiếu gần nhất</button>'+
    '<span style="flex:1"></span><b id="bgxTongF" style="align-self:center"></b><button class="btn pri" type="button" onclick="bgxLuu()">Lưu phiếu</button></div>'+
    '<div class="note" style="margin-top:6px">'+(dm.length?'Gõ vài chữ để chọn mã từ '+dm.length+' mã trong đơn đang mở của kênh '+esc(f.kenh)+'.':'Kênh này chưa có đơn đang mở – gõ mã tự do.')+' Phiếu '+(f.loai==='HONG'?'hỏng ghi nhận ngay, không cần bên nhận.':'sẽ chờ xưởng nhận xác nhận.')+'</div></div>';
  n.innerHTML=h; document.body.appendChild(n); n.addEventListener('input',bgxTongF); bgxTongF(); }
function bgxLui(d,k){ var x=new Date(d+'T12:00:00Z'); x.setUTCDate(x.getUTCDate()-k); return x.toISOString().slice(0,10); }
function bgxTongF(){ var t=0; [].slice.call(document.querySelectorAll('#bgxF .bs')).forEach(function(i){ t+=Number(i.value)||0; }); var b=$('bgxTongF'); if(b) b.textContent='Tổng '+bgxSo(t); }
function bgxMaDoi(el){ var o=BGX.d.dm.filter(function(y){ return y.ma===el.value.trim(); })[0], t=el.parentNode.querySelector('.bt'); if(o&&!t.value) t.value=o.ten; bgxDocForm(); bgxFormVe(); }
function bgxBoDong(i){ bgxDocForm(); BGX.f.ds.splice(i,1); if(!BGX.f.ds.length) BGX.f.ds.push({ma:'',ten:'',sl:'',don:'',gc:''}); bgxFormVe(); }
function bgxChep(){ bgxDocForm(); var f=BGX.f, p=BGX.d.phieu.filter(function(x){ return x.loai===f.loai&&x.tu===f.tu&&(f.loai==='HONG'||x.den===f.den)&&x.kenh===f.kenh&&x.tt!=='HUY'; })[0];
  if(!p){ toast('Chưa có phiếu trước cùng loại / xưởng / kênh trong khoảng đang xem'); return; }
  f.ds=p.ds.map(function(x){ return {ma:x.ma,ten:x.ten,sl:String(x.sl),don:x.don,gc:''}; }); bgxFormVe(); toast('Đã chép '+p.ds.length+' dòng từ phiếu '+p.id+' – sửa số rồi lưu',true); }
function bgxLuu(){ bgxDocForm(); var f=BGX.f, ds=f.ds.filter(function(x){ return x.ma||x.sl; }), can=bgxCanDon();
  for(var i=0;i<ds.length;i++){ if(!ds[i].ma){ toast('Dòng '+(i+1)+': thiếu mã SP'); return; } if(!(+ds[i].sl>=1&&Math.floor(+ds[i].sl)===+ds[i].sl)){ toast('Dòng '+(i+1)+': số lượng phải là số nguyên ≥ 1'); return; } if(can&&!ds[i].don){ toast('Dòng '+(i+1)+': ghi mã đơn (Dealer)'); return; } }
  if(!ds.length){ toast('Phiếu chưa có dòng hàng'); return; } if(f.loai!=='HONG'&&!f.den){ toast('Chọn xưởng nhận'); return; }
  call('taoBGX',[{loai:f.loai,ngay:f.ngay,tu:f.tu,den:f.den,kenh:f.kenh,ds:ds,xemTu:BGX.tu,xemDen:BGX.den}],function(r){ if(!r||!r.ok){ toast((r&&r.msg)||'Chưa lưu được'); return; } toast('Đã lập phiếu '+r.moi,true); var n=$('bgxF'); if(n) n.remove(); BGX.f=null; bgxNhan(r); }); }
/* ---- Biên bản / tổng hợp (PDF / Excel) ---- */
function bgxBCMo(){ var r=BGX.d, cu=$('bgxBC'); if(cu) cu.remove(); var n=document.createElement('div'); n.id='bgxBC'; n.setAttribute('role','dialog'); n.style.cssText='position:fixed;inset:0;z-index:9400;background:rgba(5,10,14,.7);display:flex;justify-content:center;align-items:flex-start;padding:40px 12px;overflow:auto';
  n.innerHTML='<div class="card" style="max-width:520px;width:100%;margin:0"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">📋 Biên bản bàn giao / tổng hợp</h3><button class="btn sm" type="button" onclick="$(\'bgxBC\').remove()" aria-label="Đóng">✕</button></div>'+
    '<div class="row r2" style="margin-top:10px"><div><label>Từ ngày</label><input type="date" id="bgxBtu" value="'+r.hn+'"></div><div><label>Đến ngày</label><input type="date" id="bgxBden" value="'+r.hn+'"></div></div>'+
    (r.chu?'<label>Xưởng</label><select id="bgxBx"><option value="">Tất cả xưởng</option>'+r.xuong.map(function(y){ return '<option value="'+y.ma+'">'+esc(y.ten)+'</option>'; }).join('')+'</select>':'')+
    '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px"><button class="btn" type="button" onclick="bgxBCLam(\'xlsx\')">Tải Excel</button><button class="btn pri" type="button" onclick="bgxBCLam(\'pdf\')">Xem &amp; in PDF</button></div>'+
    '<div class="note" style="margin-top:8px">Mỗi cặp xưởng giao → nhận 1 bảng theo mã SP (giao / thực nhận / lệch), có ô ký 2 bên; cuối là bảng chênh lệch trong kỳ từng xưởng = nhận vào − giao đi − hỏng (không phải tồn kho thật vì chưa có số đầu kỳ).</div></div>';
  document.body.appendChild(n); }
function bgxGom(ds,x){   // -> {cap:[{tu,den,loai,kenh,dong:[{ma,ten,don,sl,nhan}],phieu}], ton:{xuong:{ma:{ten,vao,ra,hong}}}}
  var cap={}, ton={}, t=function(xg,ma,ten){ var a=ton[xg]=ton[xg]||{}; return a[ma]=a[ma]||{ten:ten,vao:0,ra:0,hong:0}; };
  ds.forEach(function(p){ if(p.tt==='HUY'||p.tt==='TUCHOI') return; if(x&&p.tu!==x&&p.den!==x) return;
    var k=p.loai+'|'+p.tu+'|'+p.den+'|'+p.kenh, c=cap[k]=cap[k]||{tu:p.tu,den:p.den,loai:p.loai,kenh:p.kenh,m:{},phieu:[]}; c.phieu.push(p.id);
    p.ds.forEach(function(d){ var kk=d.ma+'|'+(p.kenh==='Dealer'?d.don:''), m=c.m[kk]=c.m[kk]||{ma:d.ma,ten:d.ten,don:p.kenh==='Dealer'?d.don:'',sl:0,nhan:0,cho:0}; m.sl+=d.sl; if(p.tt==='NHAN') m.nhan+=(d.nhan==null?d.sl:d.nhan); else m.cho+=d.sl;
      if(p.loai==='HONG') t(p.tu,d.ma,d.ten).hong+=d.sl; else { t(p.tu,d.ma,d.ten).ra+=d.sl; if(p.tt==='NHAN') t(p.den,d.ma,d.ten).vao+=(d.nhan==null?d.sl:d.nhan); } }); });
  var tt=BGX.d.xuong.map(function(y){ return y.ma; });
  return {cap:Object.keys(cap).map(function(k){ var c=cap[k]; c.dong=Object.keys(c.m).sort().map(function(z){ return c.m[z]; }); return c; }).sort(function(a,b){ return tt.indexOf(a.tu)-tt.indexOf(b.tu)||tt.indexOf(a.den)-tt.indexOf(b.den)||(a.kenh<b.kenh?-1:1); }), ton:ton}; }
function bgxBCLam(dang){ var tu=$('bgxBtu').value, den=$('bgxBden').value, x=BGX.d.chu?($('bgxBx')||{}).value||'':BGX.d.x;
  if(!tu||!den||den<tu){ toast('Chọn ngày cho đúng'); return; }
  call('layBGX',[tu,den],function(r){ if(!r||!r.ok){ toast((r&&r.msg)||'Không đọc được'); return; }
    var g=bgxGom(r.phieu.filter(function(p){ return p.ngay>=tu&&p.ngay<=den; }),x), tg=tu===den?hlNgVN(tu):hlNgVN(tu)+' – '+hlNgVN(den); window.__bgxGom=g;
    if(dang==='xlsx') bgxExcel(g,tg,tu,den); else bgxPdf(g,tg,x); }); }
function bgxCot(c){ return ['STT','Mã SP','Tên hàng'].concat(c.kenh==='Dealer'?['Mã đơn']:[],c.loai==='HONG'?['Số hỏng']:['Giao','Thực nhận','Lệch','Chờ nhận']); }
function bgxHang(c,m,i){ return [i+1,m.ma,m.ten].concat(c.kenh==='Dealer'?[m.don]:[],c.loai==='HONG'?[m.sl]:[m.sl,m.nhan,m.nhan-(m.sl-m.cho)||'',m.cho||'']); }
function bgxTieuDe(c){ return (BGX.d.loai[c.loai]||c.loai)+': '+bgxTenX(c.tu)+(c.loai==='HONG'?'':' → '+bgxTenX(c.den))+' · kênh '+c.kenh; }
function bgxTonDs(g){ var out=[]; BGX.d.xuong.forEach(function(y){ var a=g.ton[y.ma]; if(!a) return; Object.keys(a).sort().forEach(function(ma){ var v=a[ma]; out.push([y.ten,ma,v.ten,v.vao,v.ra,v.hong,v.vao-v.ra-v.hong]); }); }); return out; }
function bgxPdf(g,tg,x){ var E=function(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
  var dau='<div class="dau"><div><b>CÔNG TY TNHH CARBON BILLIARDS</b><br>Khối Sản xuất</div><div style="text-align:center"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b style="font-weight:600">Độc lập – Tự do – Hạnh phúc</b></div></div>';
  var h=g.cap.map(function(c,k){ var tg2=0; c.dong.forEach(function(m){ tg2+=m.sl; });
    return '<div class="trang'+(k?' moi':'')+'">'+dau+'<h1>BIÊN BẢN BÀN GIAO GIỮA CÁC XƯỞNG</h1><p class="ve">NGÀY '+E(tg)+'</p><p><b>'+E(bgxTieuDe(c))+'</b> · '+c.phieu.length+' phiếu · <b>Tổng: '+tg2.toLocaleString('vi-VN')+'</b></p>'+
      '<table><thead><tr>'+bgxCot(c).map(function(t){ return '<th>'+t+'</th>'; }).join('')+'</tr></thead><tbody>'+c.dong.map(function(m,i){ return '<tr>'+bgxHang(c,m,i).map(function(v){ return '<td>'+E(v)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table>'+
      '<p class="nho">Số phiếu: '+E(c.phieu.join(', '))+'</p><div class="ky"><div><b>BÊN GIAO</b><i>(Ký, ghi rõ họ tên)</i></div>'+(c.loai==='HONG'?'<div><b>XÁC NHẬN</b><i>(Ký, ghi rõ họ tên)</i></div>':'<div><b>BÊN NHẬN</b><i>(Ký, ghi rõ họ tên)</i></div>')+'</div></div>'; }).join('');
  var ton=bgxTonDs(g);
  h+='<div class="trang'+(g.cap.length?' moi':'')+'">'+dau+'<h1>CHÊNH LỆCH TRONG KỲ THEO XƯỞNG</h1><p class="ve">NGÀY '+E(tg)+(x?' · '+E(bgxTenX(x).toUpperCase()):'')+'</p><p class="nho">Chênh lệch = nhận vào (đã xác nhận) − giao đi (gồm trả lại) − hỏng. Không phải tồn kho thật vì chưa có số đầu kỳ.</p>'+
    (ton.length?'<table><thead><tr><th>Xưởng</th><th>Mã SP</th><th>Tên hàng</th><th>Nhận vào</th><th>Giao đi</th><th>Hỏng</th><th>Chênh lệch</th></tr></thead><tbody>'+ton.map(function(a){ return '<tr>'+a.map(function(v){ return '<td>'+E(v)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table>':'<p class="nho">Không có phiếu trong kỳ.</p>')+'</div>';
  var css='@page{size:A4;margin:11mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Arial,sans-serif;font-size:9pt;color:#1d2a33;margin:0}.moi{break-before:page}'+
    '.dau{display:flex;justify-content:space-between;font-size:9.5pt;border-bottom:2px solid #0f4c5c;padding-bottom:5px}.dau b{color:#0f4c5c}h1{text-align:center;font-size:15pt;color:#0f4c5c;margin:10px 0 0}.ve{text-align:center;font-weight:700;margin:2px 0 8px}'+
    'table{width:100%;border-collapse:collapse;font-size:8.3pt}th,td{border:1px solid #c9d1d7;padding:3px 4px;text-align:left;vertical-align:top}th{background:#e7eff1;color:#0f4c5c}tr{break-inside:avoid}.nho{color:#5b6770}'+
    '.ky{display:flex;justify-content:space-around;margin-top:16px;text-align:center;break-inside:avoid}.ky b{display:block}.ky i{display:block;color:#8a949c;margin-bottom:50px}';
  var html='<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Bàn giao xưởng '+E(tg)+'</title><style>'+css+'</style></head><body>'+h+'</body></html>';
  window.__bgxHtml=html; var cu=$('bgxPF'); if(cu) cu.remove(); var f=document.createElement('iframe'); f.id='bgxPF'; f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  var dd=f.contentWindow.document; dd.open(); dd.write(html); dd.close(); setTimeout(function(){ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){} },400); }
function bgxExcel(g,tg,tu,den){ napThuVien('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','XLSX',function(){
  var wb=XLSX.utils.book_new(), dung={};
  g.cap.forEach(function(c){ var rows=[['BIÊN BẢN BÀN GIAO – '+bgxTieuDe(c)+' – ngày '+tg],['Số phiếu: '+c.phieu.join(', ')],[],bgxCot(c)].concat(c.dong.map(function(m,i){ return bgxHang(c,m,i); }));
    var ws=XLSX.utils.aoa_to_sheet(rows); ws['!cols']=bgxCot(c).map(function(t,i){ return {wch:[5,22,36][i]||12}; });
    var ten=(c.loai==='HONG'?'Hong ':'')+bgxTenX(c.tu)+(c.loai==='HONG'?'':'-'+bgxTenX(c.den))+' '+c.kenh; ten=ten.replace(/[\[\]:*?\/\\]/g,' ').slice(0,28); var t2=ten, k=2; while(dung[t2]) t2=ten.slice(0,26)+' '+(k++); dung[t2]=1; XLSX.utils.book_append_sheet(wb,ws,t2); });
  var ws=XLSX.utils.aoa_to_sheet([['CHÊNH LỆCH TRONG KỲ THEO XƯỞNG – '+tg],['= nhận vào − giao đi − hỏng (chưa có số đầu kỳ)'],[],['Xưởng','Mã SP','Tên hàng','Nhận vào','Giao đi','Hỏng','Chênh lệch']].concat(bgxTonDs(g)));
  ws['!cols']=[{wch:16},{wch:22},{wch:36},{wch:10},{wch:10},{wch:8},{wch:12}]; XLSX.utils.book_append_sheet(wb,ws,'Chenh lech xuong');
  var ten='Ban-giao-xuong-'+tu+(den!==tu?'_'+den:'')+'.xlsx'; window.__bgxWb=wb; XLSX.writeFile(wb,ten); toast('Đã tải '+ten,true); }); }

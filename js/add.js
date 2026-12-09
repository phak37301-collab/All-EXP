/* ============================================================
   js/add.js — หน้าเพิ่มสินค้า: ค้นหา/เลือก · คิว · บันทึก
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
let SEL=null,SG=[],pkKey='',SI=0,RC=[];
const rcKey=()=>'RC_'+(BR||'');
try{RC=JSON.parse(ls(rcKey())||'[]')}catch(e){}
const pushRc=(b,n)=>{RC=[{b,n}].concat(RC.filter(x=>x.b!=b)).slice(0,10);localStorage.setItem(rcKey(),JSON.stringify(RC))};
const hueOf=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const drawRc=v=>{const inq=new Set(Q.map(x=>x.barcode));$('rc').innerHTML=(!SEL&&!v&&RC.length)?`<div class="rch"><b>⏱ เพิ่งคีย์ล่าสุด</b><button type="button" onclick="clrRc()">ล้าง</button></div><div class="rcs">${RC.map((x,i)=>{const h=hueOf(x.n);return `<button type="button" class="rcc ${inq.has(x.b)?'inq':''}" onclick="pickRc(${i})"><span class="rca" style="background:hsl(${h} 75% 90%);color:hsl(${h} 55% 28%)">${esc(([...String(x.n).trim()][0]||'?').toUpperCase())}</span><span class="rcn">${esc(x.n)}</span><i>${inq.has(x.b)?'✓ อยู่ในคิว':'แตะเพื่อเลือก'}</i></button>`}).join('')}</div>`:''};
const clrRc=()=>{RC=[];localStorage.setItem(rcKey(),'[]');drawRc('')};
function pickRc(i){SEL={b:RC[i].b,n:RC[i].n};$('bc').value=RC[i].n;lookup();focusQty()}
const qq=(i,n)=>{Q[i].qty=Math.max(1,Q[i].qty+n);drawQ()};
const lotsOf=b=>{const l=D.entries.filter(e=>e.barcode==b).sort((x,y)=>String(x.due||'9').localeCompare(String(y.due||'9')));if(!l.length)return'';
 const tot=l.reduce((a,e)=>a+(+e.qty||0),0);
 return `<div class="lots"><div class="lh"><b>📦 มีในชีตแล้ว</b><span>${l.length} ล็อต · ${tot} ชิ้น</span></div><div class="lcs">`+l.map(e=>{const d=e.due?days(e.due):NaN,c=dc(d),t=isNaN(d)?'ไม่ระบุวันที่':d<0?'เกินกำหนด '+(-d)+' วัน':d==0?'วันนี้':'อีก '+d+' วัน';
  return `<div class="lt lotpick" role="button" tabindex="0" data-due="${e.due||''}" onclick="useLot(this)" style="--c:${c}"><div class="ld"><b>${e.due?fd(e.due):'-'}</b><small>${t}${e.claim&&e.claim!='-'?' · '+esc(e.claim):''}</small></div><span class="lq">×${e.qty}</span></div>`}).join('')+'</div></div>'};
function useLot(el){const d=el.dataset.due;if(!d)return toast('ล็อตนี้ไม่มีวันหมดอายุ');const p=d.split('-');$('due').value=(+p[2])+'.'+(+p[1])+'.'+p[0];pv();document.querySelectorAll('.lotpick.sel').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}}
function lookup(){const v=$('bc').value.trim(),pk=$('pk'),sg=$('sug');SG=[];drawRc(v);
 if(!SEL&&v&&D.db[v])SEL={b:v,n:D.db[v]};
 if(SEL){sg.innerHTML='';pkKey='';pk.className='pk';pk.innerHTML=`<div class="t"><b>${esc(SEL.n)}</b><span class="mut">${esc(SEL.b)}</span></div><button class="ib" onclick="SEL=null;$('bc').value='';lookup();$('bc').focus()" aria-label="เปลี่ยนสินค้า">✕</button>${lotsOf(SEL.b)}`;return}
 if(!v){sg.innerHTML=pk.innerHTML='';pk.className='pk hide';pkKey='';return}
 const q=v.toLowerCase(),dg=/^\d+$/.test(v);
 if(!dg||v.length>=3)SG=Object.entries(D.db).filter(([b,n])=>dg?b.includes(v):(n.toLowerCase().includes(q)||b.toLowerCase().includes(q))).sort((a,b)=>b[0].endsWith(v)-a[0].endsWith(v)).slice(0,6);
 sg.innerHTML=SG.map(([b,n],i)=>`<button class="sg2 ${i==SI?'on':''}" onclick="pick(${i})"><b>${esc(n)}</b><small>${esc(b)}</small></button>`).join('')||(dg&&v.length<3?'<div class="mut">พิมพ์เลขท้ายบาร์โค้ด 3 ตัวขึ้นไป หรือพิมพ์ชื่อสินค้า</div>':'');
 const nw=!SG.length&&(!dg||v.length>=8)&&v.length>=2,k=nw?'n'+v:'';
 if(!nw){pk.className='pk hide';pk.innerHTML='';pkKey='';return}
 if(k!==pkKey){pkKey=k;pk.className='pk new';pk.innerHTML=`<div style="flex:1;min-width:0"><div class="mut" style="margin-bottom:6px">🆕 ไม่พบในฐานข้อมูล จะเพิ่มลงชีท Database ให้อัตโนมัติ</div><input id="nmIn" name="new-name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore placeholder="ชื่อสินค้า" value="${dg?'':esc(v)}"><input id="nbc" name="new-barcode" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore inputmode="numeric" placeholder="บาร์โค้ด (ไม่ใส่ก็ได้)" value="${dg?esc(v):''}" style="margin-top:8px"></div>`}}
function pick(i){SEL={b:SG[i][0],n:SG[i][1]};$('bc').value=SG[i][1];lookup();focusQty()}
const qa=n=>{$('qty').value=Math.max(1,(+$('qty').value||0)+n)};
// อ่านวันที่แบบพิมพ์เร็ว: 14.2.26 / 14/2 / 14-2-2569 / 1402 / 140226 / 14022026 (ไม่ใส่ปี = ปีนี้, ปี 2 หลัก >=55 = พ.ศ.)
function pd(t){t=String(t||'').trim();let m=t.match(/^(\d{1,2})[\s.\/,\-]+(\d{1,2})(?:[\s.\/,\-]+(\d{2}|\d{4}))?$/),d,mo,y;
 if(m){d=+m[1];mo=+m[2];y=m[3]}else{const g=t.match(/^(\d{2})(\d{2})(\d{2}|\d{4})?$/);if(!g)return'';d=+g[1];mo=+g[2];y=g[3]}
 y=y?(y.length==2?(+y>=55?2500+ +y-543:2000+ +y):(+y>2400?+y-543:+y)):new Date().getFullYear();
 const x=new Date(y,mo-1,d);return x.getFullYear()==y&&x.getMonth()==mo-1&&x.getDate()==d?ymd(x):''}
function pv(){const t=$('due').value.trim(),e=$('dpv');if(!t){e.innerHTML='';return}const d=pd(t);
 e.innerHTML=d?`→ <b>${fd(d)}</b> ${pill(days(d))}`:'<span style="color:#d6336c">อ่านวันที่ไม่ได้ ลองพิมพ์ เช่น 14.2.26 หรือ 14/2</span>'}
/* ย้ายโฟกัสมาช่องวันที่: ตั้งโหมดตัวเลขใหม่แล้ว blur→focus เพื่อให้แป้นพิมพ์เปลี่ยนเป็นตัวเลข (มือถือบางรุ่นค้างเป็นแป้นตัวอักษรจากช่องก่อนหน้า) */
function focusQty(){const e=$('qty');e.setAttribute('inputmode','numeric');e.blur();setTimeout(()=>{e.focus();try{e.select()}catch(_){}try{e.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},150)}
function focusDue(){const e=$('due');e.setAttribute('inputmode','numeric');e.blur();e.focus()}
const dp=el=>{if(el.value){$('due').value=el.value.split('-').reverse().join('/');pv()}};
function resumeScan(){if(!stream)return;paused=0;last={c:'',t:0};status(0);$('scmsg').textContent='สแกนตัวต่อไปได้เลย'}
$('bc').onkeydown=e=>{if(e.key=='ArrowDown'||e.key=='ArrowUp'){if(!SG.length||SEL)return;e.preventDefault();SI=Math.max(0,Math.min(SG.length-1,SI+(e.key=='ArrowDown'?1:-1)));lookup()}else if(e.key=='Enter'){e.preventDefault();SG.length&&!SEL?pick(SI):focusQty()}};
$('qty').onkeydown=e=>{if(e.key=='Enter')focusDue()};
$('due').onkeydown=e=>{if(e.key=='Enter')queue()};
// ตัวเลือกเคลมดึงจากค่าที่มีในชีทของสาขานั้น (D.claims) สีของค่าที่รู้จักคงเดิม ค่าอื่นหมุนตามชุดสี
const CL0=['-','#e6e9f2','#1c2240'],KNOWN={'เคลมได้':['#6fa88c','#fff'],'เคลมไม่ได้':['#d1605f','#fff'],"Lotus's":['#fdeab9','#7a5c14'],'Makro':['#d1605f','#fff']},PAL=['#cfe3ff','#e0d4ff','#c9ecd9','#ffd9c7','#e3e3e3','#fff1a8'];
let CL=[CL0];
function buildCL(){const ck='cls_'+BR;let sv=[];try{sv=JSON.parse(ls(ck)||'[]')}catch(e){}
 let l=[...new Set((D.claims||[]).concat(sv))].filter(x=>x&&x!='-');if(!l.length)l=['เคลมได้',"Lotus's",'Makro'];
 try{localStorage.setItem(ck,JSON.stringify(l))}catch(e){}let k=0;
 CL=[CL0].concat(l.map(n=>KNOWN[n]?[n,KNOWN[n][0],KNOWN[n][1]]:[n,PAL[k++%PAL.length],'#1c2240']));
 if(!CL.some(c=>c[0]==CLV))CLV='-';F.cl=F.cl.filter(x=>CL.some(c=>c[0]==x))}
let VIA='',QNEW=0,Q=[];
/* ===== คิวแยกตามสาขา: แต่ละสาขามีคิวของตัวเอง สลับสาขาแล้วคิวเดิมไม่ปน (กลับมาสาขาเดิมคิวยังอยู่) ===== */
let QBR=BR,QALL={};
function qRead(){try{const a=JSON.parse(ls('QA')||'null');if(a&&typeof a=='object'&&!Array.isArray(a))return a}catch(e){}
 const o={};try{JSON.parse(ls('Q')||'[]').forEach(x=>{const k=x.br||BR||'';(o[k]=o[k]||[]).push(x)})}catch(e){}return o} // ย้ายคิวเก่า (ก้อนเดียว) เข้าสาขาของมันเอง
QALL=qRead();Q=QALL[BR]||(QALL[BR]=[]);
function qSave(){QALL[QBR]=Q;const o={};Object.keys(QALL).forEach(k=>{if(QALL[k]&&QALL[k].length)o[k]=QALL[k]});try{localStorage.setItem('QA',JSON.stringify(o));localStorage.removeItem('Q')}catch(e){}}
function qSync(){if(QBR===BR)return;qSave();QBR=BR;Q=QALL[BR]||(QALL[BR]=[]);
 try{RC=JSON.parse(ls(rcKey())||'[]')}catch(e){RC=[]}
 try{SEL=null;['bc','due'].forEach(i=>{const e=$(i);if(e)e.value=''});if($('qty'))$('qty').value=1;if($('nmIn'))$('nmIn').value='';CLV='-';lookup();pv()}catch(e){} // ฟอร์มที่กรอกค้างอยู่เป็นของสาขาเดิม เคลียร์ให้
 if(Q.length&&BR)toast('🧾 สาขา '+(BRN||BR)+' มีคิวค้างอยู่ '+Q.length+' รายการ')}
function qOth(){const o=Object.keys(QALL).filter(k=>k!==BR&&QALL[k]&&QALL[k].length),h=o.length?'<div class="qoth">⚠️ คิวค้างของสาขาอื่น: '+o.map(k=>esc(k||'-')+' ('+QALL[k].length+' รายการ)').join(' · ')+' · สลับไปสาขานั้นเพื่อบันทึก</div>':'';
 ['ql','qdl'].forEach(id=>{const e=$(id);if(!e)return;let n=document.getElementById(id+'o');if(!n){n=document.createElement('div');n.id=id+'o';e.after(n)}n.innerHTML=h})}
let CLV='-',EC='-',F={from:'',to:'',cl:[],tab:''};
const clr=n=>CL.find(c=>c[0]==n)||CL[0],clPill=n=>{const c=clr(n||'-');return `<span class="pill" style="--c:${c[1]};--t:${c[2]}">${esc(c[0])}</span>`};
const chipsH=(sel,fn,m)=>CL.map((c,i)=>`<button type="button" class="chip ${(m?sel.includes(c[0]):sel==c[0])?'on':''}" style="--c:${c[1]};--t:${c[2]}" onclick="${fn}(${i})">${esc(c[0])}</button>`).join('');
const tabs=()=>D.tabs||[],ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function drawAdd(){$('cl').innerHTML=chipsH(CLV,'setCl');const v=$('tabSel').value;$('tabSel').innerHTML=tabs().map(t=>`<option ${t==v?'selected':''}>${esc(t)}</option>`).join('');$('tabRow').classList.toggle('hide',tabs().length<2)}
const setCl=i=>{CLV=CL[i][0];drawAdd()};
function drawQ(){qSync();qLbl();qSave();qOth();$('qdn').textContent=Q.length?Q.length+' รายการ · '+Q.reduce((a,x)=>a+x.qty,0)+' ชิ้น':'';$('qn').textContent=Q.length?Q.length+' รายการ · '+Q.reduce((a,x)=>a+x.qty,0)+' ชิ้น':'';$('qs').classList.toggle('hide',!Q.length);$('qcard').classList.toggle('e0',!Q.length);
 const qh=Q.map((x,i)=>`<div class="lc${i==Q.length-1&&QNEW?' fresh':''}" style="--c:${clr(x.claim)[1]}"><div class="t"><b>${esc(x.item)}</b><span class="mut">${esc(x.barcode)}${tabs().length>1?' · '+esc(x.tab):''}</span><div class="mcs">${pill(days(x.due))}<span class="mut" style="font-size:12px">${fd(x.due)}</span>${(x.claim&&x.claim!='-')?clPill(x.claim):''}</div></div><div class="r"><div class="qs3"><button onclick="qq(${i},-1)" aria-label="ลด">−</button><b>${x.qty}</b><button onclick="qq(${i},1)" aria-label="เพิ่ม">＋</button></div><button class="btn del sm" onclick="Q.splice(${i},1);drawQ()" aria-label="ลบรายการ">ลบ</button></div></div>`).join('')||'<p class="mut">ยังไม่มีรายการ สแกนหรือกรอกด้านซ้าย แล้วกด "เข้าคิว"</p>';QNEW=0;$('ql').innerHTML=qh;$('qdl').innerHTML=qh;if(!Q.length&&$('qd').open)$('qd').close()}
function queue(silent){qSync();let b,item;
 if(SEL){b=SEL.b;item=SEL.n}else{const n=$('nmIn'),c=$('nbc');if(!n)return toast('พิมพ์ค้นหา แล้วเลือกสินค้าจากรายการ');item=n.value.trim();if(!item)return toast('ใส่ชื่อสินค้าใหม่');b=c.value.trim()||'NB'+Date.now().toString().slice(-9)}
 const q=+$('qty').value,d=pd($('due').value);
 if(!(q>0))return toast('ใส่จำนวน');if(!d)return toast('ใส่วันหมดอายุให้ถูกต้อง เช่น 14.2.26');
 Q.push({id:uid(),barcode:b,item,qty:q,due:d,claim:CLV,tab:$('tabSel').value||tabs()[0]||'',br:BR});D.db[b]=item;pushRc(b,item);SEL=null;
 $('bc').value=$('due').value='';$('qty').value=1;lookup();pv();QNEW=1;drawQ();bumpQ();if(!silent&&!matchMedia('(max-width:820px)').matches)toast('＋ พักไว้ในคิวแล้ว ('+Q.length+') · '+item+' · ยังไม่ได้บันทึกลงชีท');
 if(!silent&&matchMedia('(max-width:820px)').matches){const t=$('add');if(t){const y=t.getBoundingClientRect().top+scrollY-8;if(scrollY>y+40)scrollTo({top:Math.max(0,y),behavior:'smooth'})}}
 if(!silent){if(matchMedia('(max-width:820px)').matches){const a=document.activeElement;if(a&&a.blur)a.blur();if(VIA=='scan'&&S.autoScan!==false){VIA='';autoScanSoon(Q.length)}}else $('bc').focus({preventScroll:true})}
 return true}
// เข้าคิวแล้วจะเปิดกล้องสแกนต่อ แต่รอ ~2 วิ ให้เปลี่ยนใจได้: แตะ/พิมพ์/เลื่อนที่อื่น = ยกเลิกเอง (แตะรายการได้เลยโดยไม่ต้องปิดกล้อง) · กด "สแกนเลย" = เปิดทันที
let ASB=null,AST=0,ASX=null;
function autoScanCancel(){clearTimeout(AST);AST=0;if(ASB){ASB.remove();ASB=null}if(ASX){['pointerdown','keydown'].forEach(t=>document.removeEventListener(t,ASX,true));ASX=null}}
function autoScanSoon(n){autoScanCancel();
 const b=document.createElement('div');b.id='asBar';b.setAttribute('role','status');
 b.innerHTML='<div class="asT"><b>📷 เข้าคิวแล้ว '+n+' รายการ</b><small>กำลังเปิดกล้องสแกนต่อ…</small></div><button type="button" class="asN">สแกนเลย</button><button type="button" class="asX">ไม่ต้อง</button><i class="asP"></i>';
 document.body.appendChild(b);ASB=b;
 const run=()=>{autoScanCancel();scan('add').then(()=>{if(stream)$('scmsg').textContent='เข้าคิวแล้ว '+n+' รายการ · สแกนชิ้นต่อไปได้เลย'})};
 b.querySelector('.asN').onclick=run;b.querySelector('.asX').onclick=autoScanCancel;
 ASX=e=>{if(!b.contains(e.target))autoScanCancel()};['pointerdown','keydown'].forEach(t=>document.addEventListener(t,ASX,true));
 AST=setTimeout(run,2000)}
function bumpQ(){const c=$('qcnt');if(!c)return;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}
const pendingItem=()=>!!SEL||!!($('nmIn')&&$('nmIn').value.trim());
function qLbl(){qSync();const n=Q.length,c=n+(pendingItem()?1:0),b=$('qnow'),bar=$('qbar');if($('qcnt'))$('qcnt').textContent=n;
 if(b)b.innerHTML='<i>💾</i><span class="f">'+(c>1?'บันทึกทั้งหมด ('+c+' รายการ)':'บันทึกชิ้นนี้เลย')+'</span><span class="s">บันทึก'+(c>1?' ('+c+')':'')+'</span>';
 if($('qadd'))$('qadd').classList.remove('hide');if($('qacts'))$('qacts').classList.remove('one');
 if($('qhint'))$('qhint').textContent='📷 สแกน → จำนวน → วันที่ → ＋ถัดไป · 💾 บันทึกจะรวมชิ้นที่ยังไม่เข้าคิวให้เองด้วย';
 ['qds','qs'].forEach(id=>{const e=$(id);if(e)e.textContent=n?(id=='qds'?'💾 บันทึกทั้งหมด ('+n+')':'💾 บันทึกทั้งหมด ('+n+' รายการ)'):'บันทึกทั้งหมด'});
 if(bar){bar.classList.toggle('hide',!n||CUR!='add');document.body.classList.toggle('hasq',!!n&&CUR=='add');$('qbn').textContent=n?(Q[n-1].item+' · รวม '+Q.reduce((a,x)=>a+x.qty,0)+' ชิ้น'):''}}
// บันทึกทั้งหมด: ถ้ามีชิ้นที่กรอกค้างอยู่ในฟอร์ม (ยังไม่กดเข้าคิว) ให้ดันเข้าคิวก่อนแล้วบันทึกรวมทีเดียว
async function saveAll(){if(SAVING)return;
 if(pendingItem()){
  if(!$('due').value.trim()){if($('qd').open)$('qd').close();toast('ชิ้นล่าสุดยังไม่ได้ใส่วันหมดอายุ');focusDue();return}
  if(!queue(1))return}
 await saveQ()}
// ครอบ lookup ให้ตัวนับบนปุ่มบันทึกอัปเดตทุกครั้งที่เลือก/ล้างสินค้า
(function(){const lk=lookup;lookup=function(){const r=lk.apply(this,arguments);try{qLbl()}catch(e){}return r}})();
async function saveNow(){return saveAll()}
function toQ(){if(matchMedia('(max-width:820px)').matches){drawQ();if(!$('qd').open)$('qd').showModal();return}const c=$('qcard');if(c)c.scrollIntoView({behavior:'smooth',block:'center'})}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let SAVING=0;
const nc=c=>c&&c!='-'?c:'';
async function saveQ(){qSync();
 if(SAVING||!Q.length)return;
 if(Q.some(x=>x.br&&x.br!==BR))return toast('ในคิวมีรายการของสาขาอื่น กรุณาลบออกหรือสลับไปสาขาเดิมก่อนบันทึก');
 const batch=Q.slice(),add=[],up=new Map();SAVING=1;let sy=0;
 try{
  for(const x of batch){x.id=x.id||uid();const same=D.entries.find(e=>e.barcode==x.barcode&&e.due==x.due&&e.tab==x.tab&&(e.claim||'-')==(x.claim||'-'));let merge=false;
   if(same){if(S.dup=='merge'||up.has(same))merge=true;
    else if(S.dup=='ask'){const v=await ask({t:'มีล็อตนี้อยู่แล้ว',b:`<b>${esc(x.item)}</b><br>วันหมดอายุ ${fd(x.due)} มีอยู่ ${same.qty} ชิ้น จะรวมเพิ่มอีก ${x.qty} ชิ้นหรือแยกเป็นแถวใหม่?`,ok:'บวกจำนวน',alt:'แถวใหม่'});if(v=='ok')merge=true;else if(v!='alt')return}}
   if(merge){const u=up.get(same)||{o:same,q:same.qty,xs:[]};u.q+=x.qty;u.x=x;u.xs.push(x);up.set(same,u)}else add.push(x)}
  syStart();sy=1;
  for(const u of up.values()){await api({action:'update',tab:u.o.tab,row:u.o.row,barcode:u.o.barcode,qty:u.q,due:u.x.due,claim:u.x.claim,was:{due:u.o.due}});
   Object.assign(u.o,{qty:u.q,due:u.x.due,claim:nc(u.x.claim)});Q=Q.filter(y=>!u.xs.includes(y))} // เสร็จแล้วเอาออกจากคิวทันที ถ้าขั้นต่อไปพลาด กดซ้ำจะไม่บวกซ้ำ
  let miss=0;
  if(add.length){const r=await api({action:'add',items:add}),by=new Map((r.added||[]).map(a=>[a.id,a]));
   add.forEach(x=>{const a=by.get(x.id);if(!a){miss++;return}D.entries.push({tab:a.tab,row:a.row,barcode:x.barcode,item:x.item,qty:x.qty,due:x.due,claim:nc(x.claim)})})}
  const nQ=batch.length,q0=batch[0];Q=Q.filter(x=>!batch.includes(x));drawQ();
  syOk(nQ==1?'บันทึก '+q0.item+' ×'+q0.qty+' เรียบร้อย · บันทึกลงชีตแล้ว':'บันทึก '+nQ+' รายการ เรียบร้อย · บันทึกลงชีตแล้ว');
  if(miss)await load();else drawAll()} // ไม่ต้องโหลดทั้งชีทใหม่ แก้เฉพาะที่เพิ่ง/เปลี่ยน
 catch(e){if(sy)syFail('บันทึกสินค้าไม่สำเร็จ · '+e.message+' · รายการที่เหลือยังอยู่ในคิว กดบันทึกซ้ำได้ (ระบบกันบันทึกซ้ำให้)');else toast(e.message)}finally{SAVING=0}}

/* แถบคิวรอบันทึกอยู่ใต้หัวหน้า "เพิ่มสินค้า" (มือถือเลื่อนตามหน้าจอ) ไม่ต้องเลื่อนลงไปดูด้านล่าง */
(function(){const b=document.getElementById('qbar'),p=document.querySelector('#add .ph');if(b&&p&&b.previousElementSibling!==p)p.after(b)})();

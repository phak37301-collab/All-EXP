/* ============================================================
   js/alerts.js — กระดิ่งแจ้งเตือน (ป๊อปอัปรายการใกล้หมด · เลือกหลายรายการ)
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
let ALX=new Set(); // กลุ่มที่กางดูแต่ละล็อต (key = barcode|due|claim)
const ALWD=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'],ALMO=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const alKey=g=>g.b+'|'+g.due+'|'+g.claim;
const alRows=gs=>gs.flatMap(g=>g.rows);
function alGroups(){ // รวมล็อตของสินค้าเดียวกัน + วันหมดอายุเดียวกัน (+สถานะเคลมเดียวกัน) เป็นการ์ดเดียว → ตัดออกครั้งเดียวได้
 const E=D.entries.filter(e=>e.due&&days(e.due)<=TH[0]).sort(byDue),m=new Map();
 E.forEach(e=>{const cl=e.claim&&e.claim!='-'?e.claim:'',k=e.barcode+'|'+e.due+'|'+cl;let g=m.get(k);if(!g){g={b:e.barcode,n:e.item||D.db[e.barcode]||e.barcode,due:e.due,claim:cl,rows:[],qty:0};m.set(k,g)}g.rows.push(e);g.qty+=e.qty});
 return [...m.values()].sort((x,y)=>x.due<y.due?-1:x.due>y.due?1:x.n.localeCompare(y.n))}
function bellTap(){ALM=0;ALS.clear();const th=TH[0];AL=alGroups();const rs=alRows(AL).length,tot=AL.reduce((a,g)=>a+g.qty,0),np=new Set(AL.map(g=>g.b)).size;
 $('alT').textContent=AL.length?'ต้องจัดการด่วน':'แจ้งเตือน';$('alS2').textContent=ALSUB=AL.length?'ภายใน '+th+' วัน · '+np+' สินค้า · '+rs+' ล็อต · '+tot+' ชิ้น':'ตอนนี้ยังไม่มีรายการเร่งด่วน';
 alDraw();if(!$('al').open)$('al').showModal()}
function alDraw(){let h='',last=null; // แต่ละวันหมดอายุอยู่ในกรอบของตัวเอง (<section class="alg">) หัววันที่จึงไม่เลื่อนไปทับวันอื่น
 AL.forEach((g,i)=>{const d=days(g.due),n=g.rows.length,open=ALX.has(alKey(g));
  if(g.due!==last){if(last!==null)h+='</section>';last=g.due;const same=AL.filter(x=>x.due==g.due);
   const dt=new Date(g.due+'T00:00:00'),rel=d<0?'เกินมา '+(-d)+' วัน':d==0?'วันนี้':'อีก '+d+' วัน';
   h+=`<section class="alg" style="--c:${dc(d)}"><div class="ald" style="--c:${dc(d)}"><div class="aldc"><em>${ALMO[dt.getMonth()]||''}</em><b>${dt.getDate()||'–'}</b></div><div class="aldt"><b>${isNaN(dt)?'':'วัน'+ALWD[dt.getDay()]+' '}${fd(g.due)}</b><span><i>${rel}</i> · ${same.length} สินค้า · ${same.reduce((a,x)=>a+x.qty,0)} ชิ้น</span></div><button type="button" class="btn alt sm aldb" onclick="alDay('${g.due}')">เลือกทั้งวัน</button></div>`}
  h+=`<div class="ai${n>1?' mg':''}" style="--c:${dc(d)}" onclick="alRow(${i})"><i class="ack" aria-hidden="true"></i><div class="d">${Math.abs(d)}<small>${d<0?'เกินแล้ว':d==0?'วันนี้':'วัน'}</small></div><div class="t"><b>${esc(g.n)}</b><small>${esc(g.b)}${tabs().length>1?' · '+esc(g.rows[0].tab):''}</small>${n>1?`<div class="alc"><u>${n} ล็อต</u>${g.rows.map(e=>`<span>${e.qty}</span>`).join('')}</div>`:''}${g.claim?'<div style="margin-top:3px">'+clPill(g.claim)+'</div>':''}</div><div class="q">${g.qty}<small> ชิ้น</small></div>`+
   `<div class="ax">${n>1?`<button class="btn alt sm" onclick="alOpen(${i})">${open?'▴ ซ่อน':'✎ แก้ไข'}</button>`:`<button class="btn alt sm" onclick="alEdit(${i},0)">✎ แก้ไข / เคลม</button>`}<button class="btn del sm" onclick="alDel(${i})">🗑 ${n>1?'ตัดทั้งหมด':'ตัดออก'}</button></div>`+
   (n>1&&open?`<div class="aixs">${g.rows.map((e,j)=>`<div class="aix"><b>${e.qty} ชิ้น</b><small>${tabs().length>1?esc(e.tab):'แถว '+e.row}</small><button type="button" class="aixb" onclick="alEdit(${i},${j})" aria-label="แก้ไข">✎</button><button type="button" class="aixb rd" onclick="alDel1(${i},${j})" aria-label="ลบ">🗑</button></div>`).join('')}</div>`:'')+`</div>`});
 if(last!==null)h+='</section>';
 $('alL').innerHTML=h||`<div class="mut" style="padding:30px 0;text-align:center">${BR?'✅ ไม่มีสินค้าที่ต้องจัดการภายใน '+TH[0]+' วัน':'เลือกสาขาเพื่อดูแจ้งเตือน'}</div>`;alUi()}
function alUi(){const n=ALS.size,rs=alRows([...ALS].map(i=>AL[i])).length,all=alRows(AL).length;$('al').classList.toggle('sel',!!ALM);$('alSel').textContent=ALM?'ยกเลิก':'เลือก';$('alSel').classList.toggle('hide',!AL.length);
 $('alBar').classList.toggle('hide',!ALM);document.querySelectorAll('#alL .ai').forEach((r,i)=>r.classList.toggle('on',ALS.has(i)));
 $('alDelB').querySelector('b').textContent=rs;$('alDelB').disabled=!n;$('alAllC').textContent=n&&n==AL.length?'ไม่เลือกเลย':'เลือกทั้งหมด';
 $('alS2').textContent=ALM?'เลือกแล้ว '+rs+' จาก '+all+' ล็อต':ALSUB}
const alMode=()=>{ALM=!ALM;ALS.clear();alUi()};
const alRow=i=>{if(!ALM)return;ALS.has(i)?ALS.delete(i):ALS.add(i);alUi()};
const alPickAll=()=>{if(ALS.size==AL.length)ALS.clear();else AL.forEach((_,i)=>ALS.add(i));alUi()};
const alDay=due=>{const ix=AL.map((g,i)=>g.due==due?i:-1).filter(i=>i>=0),all=ix.every(i=>ALS.has(i));ix.forEach(i=>all?ALS.delete(i):ALS.add(i));alUi()}; // เลือกทุกสินค้าที่หมดอายุวันเดียวกัน
const alOpen=i=>{const k=alKey(AL[i]);ALX.has(k)?ALX.delete(k):ALX.add(k);alDraw()};
const alDelSel=()=>alDelRows(alRows([...ALS].map(i=>AL[i])));
async function alDelRows(L0){if(ALBZ)return;const L=L0.filter(e=>D.entries.includes(e));if(!L.length)return toast('ยังไม่ได้เลือกรายการ');
 if(!await ask({t:'ลบ '+L.length+' ล็อต?',b:`รวม ${L.reduce((a,e)=>a+e.qty,0)} ชิ้น<br><span style="color:#c8102e">แถวเหล่านี้จะถูกลบออกจากชีตด้วย กู้คืนไม่ได้</span>`,ok:'ลบ '+L.length+' ล็อต',danger:1}))return;
 ALBZ=1;$('alDelB').disabled=true;
 const rm=new Set(L),gn={};L.forEach(e=>(gn[e.tab]=gn[e.tab]||[]).push(e.row));D.entries=D.entries.filter(e=>!rm.has(e));Object.keys(gn).forEach(t=>shiftRows(t,gn[t]));ALS.clear();drawAll();syStart();alRefresh();const nmL=L.length+' ล็อต ('+L.reduce((a,e)=>a+e.qty,0)+' ชิ้น)'; // เอาออกจากรายการทันที แต่ยังไม่บอกว่าสำเร็จ
 BG++;try{const r=await wq(()=>api({action:'deleteMany',items:L.map(e=>({tab:e.tab,row:e.row,barcode:e.barcode,due:e.due})),_q:1})); // ส่งครั้งเดียว ไม่ต้องรอทีละแถว
  if(r.fail&&r.fail.length){syFail('ลบสำเร็จ '+(L.length-r.fail.length)+' · ไม่สำเร็จ '+r.fail.length+' จาก '+L.length+' ล็อต (ข้อมูลในชีตเปลี่ยนไป) โหลดข้อมูลล่าสุดให้แล้ว');await resync();alRefresh()}else syOk('ลบ '+nmL+' เรียบร้อย · บันทึกลงชีตแล้ว')}
 catch(x){syFail('ลบ '+nmL+' ไม่สำเร็จ · '+x.message);try{await resync();alRefresh()}catch(y){}}
 finally{ALBZ=0;BG--;setTimeout(poll,1200)}}
const alEdit=(i,j)=>{const x=D.entries.indexOf(AL[i].rows[j||0]);if(x<0)return;$('al').close();openEdit(x)};
async function alDel1(i,j){const x=D.entries.indexOf(AL[i].rows[j]);if(x<0)return;$('al').close();await del(x)}
async function alDel(i){const g=AL[i];if(!g)return;if(g.rows.length>1)return alDelRows(g.rows);await alDel1(i,0)} // หลายล็อตวันเดียวกัน → ลบครั้งเดียวทั้งกลุ่ม
const alAll=()=>{$('al').close();TAB2='urg';go('list');drawList()};
function autoAlert(){ // ไม่เปิดหน้าแจ้งเตือนเองแล้ว · ถ้ายังไม่ตั้งชื่อผู้ใช้ จะถามครั้งเดียวต่อรอบการใช้งาน
 setTimeout(()=>{if(!getWho()&&!sessionStorage.getItem('whSkip')&&BR&&!document.querySelector('dialog[open]'))askWho()},900)}

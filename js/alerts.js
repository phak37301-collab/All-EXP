/* ============================================================
   js/alerts.js — กระดิ่งแจ้งเตือน (ป๊อปอัปรายการใกล้หมด · เลือกหลายรายการ)
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
function bellTap(){ALM=0;ALS.clear();const th=TH[0];AL=D.entries.filter(e=>e.due&&days(e.due)<=th).sort(byDue);const tot=AL.reduce((a,e)=>a+e.qty,0);
 $('alT').textContent=AL.length?'ต้องจัดการด่วน':'แจ้งเตือน';$('alS2').textContent=ALSUB=AL.length?'ภายใน '+th+' วัน · '+AL.length+' ล็อต · '+tot+' ชิ้น':'ตอนนี้ยังไม่มีรายการเร่งด่วน';
 $('alL').innerHTML=AL.length?AL.map((e,i)=>{const d=days(e.due);return `<div class="ai" style="--c:${dc(d)}" onclick="alRow(${i})"><i class="ack" aria-hidden="true"></i><div class="d">${Math.abs(d)}<small>${d<0?'เกินแล้ว':d==0?'วันนี้':'วัน'}</small></div><div class="t"><b>${esc(e.item||D.db[e.barcode]||e.barcode)}</b><small>${fd(e.due)} · ${esc(e.barcode)}${tabs().length>1?' · '+esc(e.tab):''}</small>${(e.claim&&e.claim!='-')?'<div style="margin-top:3px">'+clPill(e.claim)+'</div>':''}</div><div class="q">${e.qty}<small> ชิ้น</small></div><div class="ax"><button class="btn alt sm" onclick="alEdit(${i})">✎ แก้ไข / เคลม</button><button class="btn del sm" onclick="alDel(${i})">🗑 ตัดออก</button></div></div>`}).join(''):`<div class="mut" style="padding:30px 0;text-align:center">${BR?'✅ ไม่มีสินค้าที่ต้องจัดการภายใน '+th+' วัน':'เลือกสาขาเพื่อดูแจ้งเตือน'}</div>`;
 alUi();if(!$('al').open)$('al').showModal()}
function alUi(){const n=ALS.size;$('al').classList.toggle('sel',!!ALM);$('alSel').textContent=ALM?'ยกเลิก':'เลือก';$('alSel').classList.toggle('hide',!AL.length);
 $('alBar').classList.toggle('hide',!ALM);document.querySelectorAll('#alL .ai').forEach((r,i)=>r.classList.toggle('on',ALS.has(i)));
 $('alDelB').querySelector('b').textContent=n;$('alDelB').disabled=!n;$('alAllC').textContent=n&&n==AL.length?'ไม่เลือกเลย':'เลือกทั้งหมด';
 $('alS2').textContent=ALM?'เลือกแล้ว '+n+' จาก '+AL.length+' ล็อต':ALSUB}
const alMode=()=>{ALM=!ALM;ALS.clear();alUi()};
const alRow=i=>{if(!ALM)return;ALS.has(i)?ALS.delete(i):ALS.add(i);alUi()};
const alPickAll=()=>{if(ALS.size==AL.length)ALS.clear();else AL.forEach((_,i)=>ALS.add(i));alUi()};
async function alDelSel(){if(ALBZ)return;const L=[...ALS].map(i=>AL[i]).filter(e=>D.entries.includes(e));if(!L.length)return toast('ยังไม่ได้เลือกรายการ');
 if(!await ask({t:'ลบ '+L.length+' ล็อต?',b:`รวม ${L.reduce((a,e)=>a+e.qty,0)} ชิ้น<br><span style="color:#c8102e">แถวเหล่านี้จะถูกลบออกจากชีตด้วย กู้คืนไม่ได้</span>`,ok:'ลบ '+L.length+' ล็อต',danger:1}))return;
 ALBZ=1;$('alDelB').disabled=true;
 const rm=new Set(L),gn={};L.forEach(e=>(gn[e.tab]=gn[e.tab]||[]).push(e.row));D.entries=D.entries.filter(e=>!rm.has(e));Object.keys(gn).forEach(t=>shiftRows(t,gn[t]));ALS.clear();drawAll();syStart();alRefresh();const nmL=L.length+' ล็อต ('+L.reduce((a,e)=>a+e.qty,0)+' ชิ้น)'; // เอาออกจากรายการทันที แต่ยังไม่บอกว่าสำเร็จ
 BG++;try{const r=await wq(()=>api({action:'deleteMany',items:L.map(e=>({tab:e.tab,row:e.row,barcode:e.barcode,due:e.due})),_q:1})); // ส่งครั้งเดียว ไม่ต้องรอทีละแถว
  if(r.fail&&r.fail.length){syFail('ลบสำเร็จ '+(L.length-r.fail.length)+' · ไม่สำเร็จ '+r.fail.length+' จาก '+L.length+' ล็อต (ข้อมูลในชีตเปลี่ยนไป) โหลดข้อมูลล่าสุดให้แล้ว');await resync();alRefresh()}else syOk('ลบ '+nmL+' เรียบร้อย · บันทึกลงชีตแล้ว')}
 catch(x){syFail('ลบ '+nmL+' ไม่สำเร็จ · '+x.message);try{await resync();alRefresh()}catch(y){}}
 finally{ALBZ=0;BG--;setTimeout(poll,1200)}}
const alEdit=i=>{const x=D.entries.indexOf(AL[i]);if(x<0)return;$('al').close();openEdit(x)};
async function alDel(i){const x=D.entries.indexOf(AL[i]);if(x<0)return;$('al').close();await del(x)}
const alAll=()=>{$('al').close();TAB2='urg';go('list');drawList()};
function autoAlert(){ // ไม่เปิดหน้าแจ้งเตือนเองแล้ว · ถ้ายังไม่ตั้งชื่อผู้ใช้ จะถามครั้งเดียวต่อรอบการใช้งาน
 setTimeout(()=>{if(!getWho()&&!sessionStorage.getItem('whSkip')&&BR&&!document.querySelector('dialog[open]'))askWho()},900)}

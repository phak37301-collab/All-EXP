/* ============================================================
   js/edit.js — แก้ไขรายการ · ถังขยะ/กู้คืน
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
const setEc=i=>{EC=CL[i][0];$('edC').innerHTML=chipsH(EC,'setEc')};
function openEdit(r){editing=D.entries[r];EC=editing.claim||'-';$('edC').innerHTML=chipsH(EC,'setEc');$('edN').textContent=editing.item;$('edQ').value=editing.qty;$('edD').value=editing.due;$('ed').showModal()}
let TR=[];
async function openTrash(){$('trL').innerHTML='<div class="mut" style="padding:14px 0;text-align:center">กำลังโหลด...</div>';$('trD').showModal();
 try{TR=(await api({action:'trashList'})).items||[];drawTrash()}catch(e){$('trD').close();toast(e.message)}}
function drawTrash(){$('trL').innerHTML=TR.length?TR.map((x,i)=>`<div class="lt" style="--c:#9aa1ad"><div class="ltd"><b>${esc(x.item||x.barcode)}</b><div class="ltm"><span class="ltt">${esc(x.barcode)} · ${fd(x.due)}${x.claim?' · '+esc(x.claim):''}</span></div><small>ลบเมื่อ ${esc(x.t)}</small></div><div class="ltq"><b>${x.qty}</b><small>ชิ้น</small></div><div class="lta"><button type="button" class="ib2" title="กู้คืน" aria-label="กู้คืน" onclick="W(this,()=>restoreTr(${i}))">↩</button></div></div>`).join(''):'<div class="mut" style="padding:18px 0;text-align:center">ถังขยะว่าง</div>'}
async function restoreTr(i){const x=TR[i];if(!x)return;const nm=x.item||x.barcode;syStart();
 try{const r=await api({action:'restore',items:[{id:x.id,barcode:x.barcode}]});
  if(r.fail&&r.fail.length)syFail('กู้คืน '+nm+' ไม่สำเร็จ · ถูกกู้คืนไปแล้ว หรือข้อมูลในชีตเปลี่ยน');else syOk('กู้คืน '+nm+' เรียบร้อย · ใส่กลับในชีตแล้ว');
  TR.splice(i,1);drawTrash();await load()}catch(e){syFail('กู้คืน '+nm+' ไม่สำเร็จ · '+e.message)}}
async function saveEdit(){if(!$('edD').value)return toast('เลือกวันหมดอายุก่อน');
 const e=editing,old={qty:e.qty,due:e.due,claim:e.claim},nq=+$('edQ').value,nd=$('edD').value,ec=EC;
 e.qty=nq;e.due=nd;e.claim=ec=='-'?'':ec;$('ed').close();drawAll();const nm=nmOf(e);syStart(); // แสดงผลในรายการทันที แต่แจ้งว่า 'สำเร็จ' ต่อเมื่อชีตตอบกลับแล้วเท่านั้น
 BG++;try{await wq(()=>api({action:'update',tab:e.tab,row:e.row,barcode:e.barcode,qty:nq,due:nd,claim:ec,was:{due:old.due},_q:1}));syOk('แก้ไข '+nm+' เรียบร้อย · บันทึกลงชีตแล้ว')}
 catch(x){Object.assign(e,old);drawAll();syFail(failMsg('แก้ไข',nm,x));await staleFix(x)}
 finally{BG--;setTimeout(poll,1200)}}

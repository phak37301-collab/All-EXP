/* ============================================================
   js/sync.js — อัปเดตอัตโนมัติ (poll) · แถบสถานะการบันทึก · คิวเขียนชีต · ลบ
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
// อัปเดตอัตโนมัติ: ถามเซิร์ฟเวอร์ทุก 30 วิ (เงียบ ไม่มีป๊อปอัป) ถ้าข้อมูลเปลี่ยนค่อยโหลดมาแทน
let POLLH='',BG=0,LFULL=0,LASTACT=Date.now();
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{LASTACT=Date.now()},{passive:true,capture:true}));
async function poll(){const a=document.activeElement;
 if(!loaded||document.hidden||PEND||SAVING||BG||!BR||!CODE||document.querySelector('dialog[open]')||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&Date.now()-LASTACT<60000))return; // กำลังพิมพ์จริง (ภายใน 1 นาที) ถึงจะเว้น ถ้าช่องค้นหาค้างโฟกัสเฉย ๆ ก็รีเฟรชได้
 try{const w=WSEQ;
  if(Date.now()-LFULL<300000){const p=await api({action:'ping',_q:1});if(w!==WSEQ||BG)return;if(!p.v||p.v===D.v)return} // เบา: อ่านเลขเวอร์ชันอย่างเดียว
  const r=await api({action:'list',h:POLLH,_q:1});if(w!==WSEQ||BG)return;LFULL=Date.now(); // ระหว่างโหลดมีการลบ/แก้ → ทิ้งผลนี้ ไม่เอาข้อมูลเก่ามาทับ // เช็กเต็มทุก 5 นาที เผื่อมีคนแก้ในชีตตรง ๆ
  if(r.same){D.v=r.v||D.v;return}D=r;drawAll()}catch(e){}}
setInterval(poll,45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
// ===== แถบสถานะการบันทึก: กำลังบันทึก → สำเร็จจริง / ไม่สำเร็จ (ไม่ขึ้น "สำเร็จ" ก่อนแล้วค่อยมี error ตามมา) =====
let SYP=0,SYE=[],SYOK='',SYT=0;
function syDraw(){const e=$('sy');if(!e)return;let h='';
 if(SYE.length)h=`<div class="syE"><b>❌ ไม่สำเร็จ${SYE.length>1?' '+SYE.length+' รายการ':''}</b>${SYE.map(x=>`<div>${esc(x)}</div>`).join('')}<button type="button" onclick="syClr()">รับทราบ</button></div>`;
 else if(SYP)h=`<div class="syP"><i class="syS"></i>กำลังบันทึกลงชีต${SYP>1?' ('+SYP+' รายการ)':''}… ยังไม่เสร็จ</div>`;
 else if(SYOK)h=`<div class="syO">✅ ${esc(SYOK)}</div>`;
 e.innerHTML=h;try{if(h){if(!e.matches(':popover-open'))e.showPopover()}else if(e.matches(':popover-open'))e.hidePopover()}catch(_){}}
const syStart=()=>{SYP++;SYOK='';syDraw()};
const syOk=m=>{SYP=Math.max(0,SYP-1);SYOK=m;clearTimeout(SYT);SYT=setTimeout(()=>{SYOK='';syDraw()},4200);syDraw()};
const syFail=m=>{SYP=Math.max(0,SYP-1);SYE.push(m);syDraw()};
const syClr=()=>{SYE=[];syDraw()};
const nmOf=e=>e.item||D.db[e.barcode]||e.barcode;
let WQ=Promise.resolve();
const wq=f=>{const p=WQ.then(f);WQ=p.then(()=>{},()=>{});return p}; // เขียนลงชีตทีละคำขอตามลำดับที่กด (ลบ/แก้ไขเบื้องหลังจะไม่แซงกัน)
const shiftRows=(tab,gone)=>D.entries.forEach(x=>{if(x.tab==tab){const n=gone.filter(g=>g<x.row).length;if(n)x.row-=n}}); // ลบแถวในชีตแล้ว แถวที่อยู่ล่างกว่าเลื่อนขึ้น → ปรับเลขแถวในหน้าเว็บให้ตรง
const failMsg=(act,nm,x)=>act+' '+nm+' ไม่สำเร็จ\n'+(/เปลี่ยนไปแล้ว/.test(x.message)?'มีเครื่องอื่นลบหรือแก้รายการนี้ไปก่อนแล้ว ไม่มีข้อมูลเสียหาย กำลังโหลดรายการล่าสุดให้':x.message+' · กำลังโหลดรายการล่าสุดให้');
async function staleFix(x){ // ล้มเหลวแบบไหนก็ตาม: โหลดข้อมูลจริงจากชีตมาแทน (รายการอาจถูกลบ/แก้ไปแล้วจริง แต่หน้าเว็บไม่รู้) · เหตุผลอยู่ในแถบ ❌ แล้ว ไม่แจ้งซ้ำ
 await resync()}
async function resync(){for(let k=0;k<3;k++){const w=WSEQ;try{const r=await api({action:'list',_q:1});if(w===WSEQ){D=r;drawAll();return}}catch(_){return}}}
async function del(r,fast){const e=D.entries[r];if(!await ask({t:'ลบล็อตนี้?',b:`<b>${esc(e.item||D.db[e.barcode]||e.barcode)}</b><br>จำนวน ${e.qty} ชิ้น · หมดอายุ ${fd(e.due)}<br><span style="color:#c8102e">แถวนี้จะถูกลบออกจากชีตด้วย กู้คืนไม่ได้</span>`,ok:'ลบ',danger:1}))return;
 const i=D.entries.indexOf(e);if(i<0)return;D.entries.splice(i,1);shiftRows(e.tab,[e.row]);drawAll();const nm=nmOf(e)+' '+e.qty+' ชิ้น';syStart();
 BG++;(async()=>{try{await wq(()=>api({action:'delete',tab:e.tab,row:e.row,barcode:e.barcode,was:{due:e.due},_q:1}));syOk('ลบ '+nm+' เรียบร้อย · บันทึกลงชีตแล้ว')}
  catch(x){D.entries.splice(Math.min(i,D.entries.length),0,e);D.entries.forEach(y=>{if(y!==e&&y.tab==e.tab&&y.row>=e.row)y.row++});drawAll();syFail(failMsg('ลบ',nm,x));await staleFix(x);if($('al').open)bellTap()}
  finally{BG--;setTimeout(poll,1200)}})()}

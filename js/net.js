/* ============================================================
   js/net.js — หน้าโหลด (LD) · เรียก API (post/api) · บันทึก error ฝั่งเครื่อง
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
const LDT={list:'กำลังโหลดข้อมูลสต็อก',branches:'กำลังโหลดรายชื่อสาขา',add:'กำลังบันทึกสินค้า',update:'กำลังบันทึกการแก้ไข',delete:'กำลังลบรายการ'};
let ldTm=0,ldN=0;
function LD(on,msg,sub){ // ตัวโหลดน้องแมว: หน่วงเล็กน้อย กันกระพริบเวลาโหลดเร็ว · ใช้ popover ให้ลอยเหนือป๊อปอัปได้
 const e=$('ldr');if(!e)return;ldN=Math.max(0,ldN+(on?1:-1));
 if(on){if(msg)$('ldrTx').textContent=msg;$('ldrSub').textContent=sub||'รอสักครู่นะครับ ไม่ต้องกดซ้ำ';if(ldN==1){clearTimeout(ldTm);ldTm=setTimeout(()=>{e.classList.add('big');try{if(!e.matches(':popover-open'))e.showPopover()}catch(_){}e.classList.add('on')},loaded?150:60)}}
 else if(!ldN){clearTimeout(ldTm);e.classList.remove('on');setTimeout(()=>{if(!e.classList.contains('on'))try{e.hidePopover()}catch(_){}},320)}}
async function post(b){const quiet=b&&b._q;if(quiet){b={...b};delete b._q}
 if(!quiet){PEND++;document.body.classList.add('busy');
  const it=b&&b.action=='add'&&b.items;
  LD(1,it?'กำลังบันทึก '+it.length+' รายการ · '+it.reduce((a,x)=>a+(+x.qty||0),0)+' ชิ้น':(LDT[b&&b.action]||(b&&b.action&&/^admin/.test(b.action)?'กำลังทำงาน':'กำลังโหลด')),it?it.slice(0,4).map(x=>x.item+' ×'+x.qty).join('\n')+(it.length>4?'\n…และอีก '+(it.length-4)+' รายการ':''):'')}
 const go=async()=>(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(b)})).json();
 try{try{return await go()}catch(e0){if(quiet&&/^(ping|list)$/.test(b&&b.action)){await new Promise(r=>setTimeout(r,2500));return await go()}throw e0}}
 catch(e){errNote(b&&b.action||'?','เชื่อมต่อเซิร์ฟเวอร์ไม่ได้: '+(e&&e.message||e));throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตหรือ apiUrl ใน config.js')}
 finally{if(!quiet){LD(0);if(!--PEND)document.body.classList.remove('busy')}}}
const DEV=(()=>{try{let d=localStorage.getItem('dev');if(!d){d=Math.random().toString(36).slice(2,6).toUpperCase();localStorage.setItem('dev',d)}return d}catch(e){return '-'}})(); // รหัสเครื่อง 4 ตัว ใช้ระบุในประวัติว่าใครแก้
const getWho=()=>{try{return(localStorage.getItem('who')||'').trim().slice(0,24)}catch(e){return''}};
let ERQ=[];
try{ERQ=JSON.parse(localStorage.getItem('erq')||'[]')}catch(e){}
const saveErq=()=>{try{localStorage.setItem('erq',JSON.stringify(ERQ))}catch(e){}};
function errNote(op,msg){msg=String(msg||'').slice(0,300);const l=ERQ[ERQ.length-1];if(l&&l.op==op&&l.msg==msg&&Date.now()-l.t<60000)return;ERQ.push({t:Date.now(),op:String(op||'?').slice(0,40),msg,ua:navigator.userAgent.replace(/^Mozilla\/5\.0 /,'').replace(/AppleWebKit\/[\d.]+ \(KHTML, like Gecko\) /,'').slice(0,70)});while(ERQ.length>15)ERQ.shift();saveErq()}
addEventListener('error',e=>{if(e.message)errNote('หน้าเว็บ (JS)',e.message+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno)});
addEventListener('unhandledrejection',e=>errNote('หน้าเว็บ (JS)','promise: '+(e.reason&&e.reason.message||e.reason)));
let WSEQ=0; // นับทุกครั้งที่เราเขียน (เพิ่ม/แก้/ลบ) ใช้ทิ้งผลโหลดเก่าที่เริ่มก่อนแล้วมาถึงทีหลัง
async function api(b){
 if(!BR||!CODE){openBr();throw new Error('เลือกสาขาและใส่รหัสก่อน')}
 const wr=/^(add|update|delete|deleteMany|restore|dbset|salesImport|salesApply|salesUndo|sapAdjust)$/.test(b.action);if(wr)WSEQ++;let r;
 const ce=ERQ.slice(),body={branch:BR,code:CODE,dev:DEV,who:getWho(),...b};if(ce.length)body.cerr=ce.map(x=>({...x,age:Date.now()-x.t})); // แนบข้อผิดพลาดที่ค้างอยู่ในเครื่อง ให้แอดมินเห็นในประวัติ
 try{r=await post(body);if(ce.length&&r&&!r.auth){ERQ.splice(0,ce.length);saveErq()}}finally{if(wr)WSEQ++}
 if(!r.ok){if(r.auth){CODE='';localStorage.removeItem('code');openBr()}throw new Error(r.error)}
 if(r.v&&/^(add|update|delete|deleteMany|restore|dbset|salesImport|salesApply|salesUndo|sapAdjust)$/.test(b.action))D.v=r.v;return r}

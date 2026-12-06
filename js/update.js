/* ============================================================
   js/update.js — ตรวจอัปเดตเว็บเอง (ไม่ต้องเปลี่ยนเลขเวอร์ชัน)
   หลักการ: เทียบ "เนื้อไฟล์ที่เบราว์เซอร์ใช้อยู่" กับ "ไฟล์บนเซิร์ฟเวอร์ตอนนี้"
   (index.html + css/*.css + js/*.js + config.js) ถ้าต่างกัน → ขึ้นแถบ "มีเวอร์ชันใหม่" ให้ผู้ใช้กดรีเฟรชเอง
   ตรวจ: หลังเปิดเว็บ ~15 วินาที · ตอนกลับมาเปิดแท็บ · ทุก 10 นาที · ตอนเน็ตกลับมา · ปุ่ม "ตรวจตอนนี้" ในหน้าตั้งค่า
   ============================================================ */
window.UPD=(()=>{
 const EVERY=10*60e3,SNOOZE=30*60e3;
 // แฮชข้อความแบบเร็ว (ไม่ต้องพึ่ง crypto.subtle จึงใช้ได้ทั้ง https และ http)
 const sig=s=>{let a=0xdeadbeef^s.length,b=0x41c6ce57^s.length;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (4294967296*(2097151&b)+(a>>>0)).toString(36)+'.'+s.length};
 // ไฟล์ที่ต้องเฝ้า = หน้านี้ + ทุก <script src> / <link rel=stylesheet> ที่อยู่โดเมนเดียวกัน (เพิ่มไฟล์ใหม่ใน index.html แล้วเข้ารายการเอง)
 const urls=()=>{const u=new Set([location.href.split('#')[0]]);
  document.querySelectorAll('script[src],link[rel=stylesheet][href]').forEach(e=>{try{const x=new URL(e.getAttribute('src')||e.getAttribute('href'),location.href);if(x.origin===location.origin)u.add(x.href)}catch(_){}});return [...u]};
 const sum=async(u,mode)=>{const r=await fetch(u,{cache:mode});if(!r.ok)throw new Error('HTTP '+r.status);return sig(await r.text())};
 let base=null,changed=[],lastChk=0,busy=false,snoozeTo=0,bar=null;
 const el=()=>{if(bar)return bar;bar=document.createElement('div');bar.id='updBar';bar.setAttribute('role','status');
  bar.innerHTML='<span class="ui">🔄</span><span class="ut"><b>มีเวอร์ชันใหม่ของเว็บ</b><small>รีเฟรชเพื่อใช้การแก้ไขล่าสุด</small></span><button class="ub" type="button">รีเฟรช</button><button class="ux" type="button" aria-label="ไว้ทีหลัง">✕</button>';
  bar.querySelector('.ub').onclick=apply;bar.querySelector('.ux').onclick=()=>{snoozeTo=Date.now()+SNOOZE;bar.classList.remove('on')};
  document.body.appendChild(bar);return bar};
 const show=()=>{if(Date.now()<snoozeTo)return;el().classList.add('on')};
 async function apply(){
  // กำลังบันทึกอยู่ → ถามก่อน กันรีเฟรชแล้วบันทึกไม่ครบ (รายการในคิวเก็บในเครื่องอยู่แล้ว ไม่หาย)
  if((typeof SAVING!=='undefined'&&SAVING)||(typeof BG!=='undefined'&&BG>0)){
   if(!await ask({t:'กำลังบันทึกข้อมูลอยู่',b:'ถ้ารีเฟรชตอนนี้ รายการที่กำลังบันทึกอาจไม่ครบ · รอสักครู่ก่อนดีไหม?',ok:'รีเฟรชเลย',no:'รอก่อน',danger:1}))return}
  const b=el().querySelector('.ub');b.disabled=true;b.textContent='กำลังรีเฟรช…';
  try{await Promise.all(changed.map(u=>fetch(u,{cache:'reload'})))}catch(e){}   // ดึงไฟล์ใหม่ลงแคชก่อน แล้วค่อยโหลดหน้าใหม่
  location.reload()};
 async function check(manual){
  if(!base&&manual){toast('กำลังเตรียมตรวจอัปเดต…');await init()}
  if(!base){if(manual)toast('ตรวจอัปเดตไม่ได้ (ออฟไลน์หรือเซิร์ฟเวอร์ไม่ตอบ)');return}
  if(busy)return;busy=true;
  try{
   const res=await Promise.all(Object.keys(base).map(u=>sum(u,'no-cache').then(h=>[u,h],()=>[u,null])));
   const ok=res.filter(x=>x[1]!==null);
   if(!ok.length){if(manual)toast('ตรวจอัปเดตไม่ได้ (ออฟไลน์หรือเซิร์ฟเวอร์ไม่ตอบ)');return}
   lastChk=Date.now();changed=ok.filter(([u,h])=>h!==base[u]).map(x=>x[0]);
   if(changed.length){if(manual)snoozeTo=0;show()}else{if(bar)bar.classList.remove('on');if(manual)toast('เป็นเวอร์ชันล่าสุดแล้ว ✓')}
  }finally{busy=false}}
 async function init(first){ // ไฟล์ไหนโหลดไม่ได้ (เช่น 404) ข้ามไป ไม่ล้มทั้งระบบ · ลองใหม่ได้เมื่อกด "ตรวจตอนนี้"
  try{const us=urls(),hs=await Promise.all(us.map(u=>sum(u,'force-cache').catch(()=>null))),b={};us.forEach((u,i)=>{if(hs[i]!==null)b[u]=hs[i]});
   if(!Object.keys(b).length)throw 0;base=b;if(first)setTimeout(()=>check(),15e3)}catch(e){base=null}}
 if(document.readyState==='complete')setTimeout(()=>init(1),3000);else addEventListener('load',()=>setTimeout(()=>init(1),3000));
 setInterval(()=>{if(document.visibilityState==='visible'&&base&&Date.now()-lastChk>EVERY-5e3)check()},60e3);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&base&&Date.now()-lastChk>5*60e3)check()});
 addEventListener('online',()=>{if(base)check()});
 // การ์ด "อัปเดตเว็บ" ท้ายหน้าตั้งค่า (ห่อ drawSet เพื่อให้เติมซ้ำทุกครั้งที่วาดหน้าตั้งค่าใหม่)
 const card=()=>{const b=document.getElementById('setb');if(!b||b.querySelector('#updCard'))return;const d=document.createElement('div');d.className='card';d.id='updCard';
  d.innerHTML='<h3>🔄 อัปเดตเว็บ</h3>'+SR('ตรวจเวอร์ชันใหม่','เว็บตรวจให้เองทุก 10 นาที ถ้ามีเวอร์ชันใหม่จะขึ้นแถบให้กดรีเฟรช','<button class="btn alt sm" onclick="UPD.check(true)">ตรวจตอนนี้</button>');b.appendChild(d)};
 if(typeof window.drawSet==='function'){const ds=window.drawSet;window.drawSet=function(){const r=ds.apply(this,arguments);card();return r};card()}
 return {check,apply,get changed(){return changed.slice()}}
})();

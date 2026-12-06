/* ============================================================
   js/pwa.js — ลงทะเบียน service worker (sw.js) · การ์ด "ติดตั้งแอป" ในหน้าตั้งค่า
   • service worker ทำให้เปิดหน้าเว็บตอนไม่มีเน็ตได้ และเป็นเงื่อนไขให้เบราว์เซอร์เสนอ "ติดตั้งแอป"
   • Android / Chrome / Edge: เบราว์เซอร์ส่งเหตุการณ์ beforeinstallprompt มา → เก็บไว้แล้วให้กดปุ่ม "ติดตั้งแอป" ในหน้าตั้งค่า
   • iPhone / iPad (Safari): ไม่มีปุ่มติดตั้งให้เรียกจากโค้ด → แสดงวิธี "เพิ่มไปยังหน้าจอโฮม" แทน
   (สคริปต์ธรรมดา ไม่ใช่ ES module · ต้องโหลดหลัง settings.js และก่อน update.js)
   ============================================================ */
window.PWA=(()=>{
 const secure=location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
 const ua=navigator.userAgent||'';
 const isIOS=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 let ev=null,reg=null,swState=secure&&'serviceWorker' in navigator?'wait':'none'; // wait = กำลังลงทะเบียน · ok = พร้อมใช้ออฟไลน์ · none = ใช้ไม่ได้

 // ---------- service worker ----------
 const regSW=()=>{
  if(swState=='none')return;
  navigator.serviceWorker.register('sw.js').then(r=>{reg=r;
   const done=()=>{swState='ok';redraw()};
   if(r.active)done();
   else{const w=r.installing||r.waiting;if(w)w.addEventListener('statechange',()=>{if(w.state=='activated')done()})}
  }).catch(()=>{swState='none';redraw()});
 };
 if(swState!='none'){if(document.readyState==='complete')regSW();else addEventListener('load',regSW)}

 // ---------- ติดตั้งแอป ----------
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;redraw()});
 addEventListener('appinstalled',()=>{ev=null;redraw();try{toast('ติดตั้งแอปเรียบร้อย ✓')}catch(_){}});
 async function install(){
  if(!ev)return;
  ev.prompt();
  try{const r=await ev.userChoice;if(r&&r.outcome=='accepted')ev=null}catch(_){}
  redraw()};

 // ---------- การ์ดในหน้าตั้งค่า ----------
 const html=()=>{
  let row;
  if(standalone())row=SR('สถานะ','เปิดจากไอคอนบนหน้าจอแล้ว · ใช้งานแบบแอปเต็มจอ','<span class="pill" style="--c:#d1fae5;--t:#065f46">✓ ติดตั้งแล้ว</span>');
  else if(ev)row=SR('ติดตั้งลงเครื่อง','เพิ่มไอคอนบนหน้าจอ เปิดเร็วและเต็มจอเหมือนแอปทั่วไป','<button class="btn sm" onclick="PWA.install()">📲 ติดตั้งแอป</button>');
  else if(isIOS)row=SR('ติดตั้งลงเครื่อง (iPhone / iPad)','เปิดหน้านี้ใน <b>Safari</b> → แตะปุ่มแชร์ <b>⬆︎</b> ด้านล่าง → เลือก <b>เพิ่มไปยังหน้าจอโฮม</b> → แตะ เพิ่ม','');
  else if(!secure)row=SR('ติดตั้งลงเครื่อง','ต้องเปิดผ่านลิงก์ https:// ถึงจะติดตั้งได้','');
  else row=SR('ติดตั้งลงเครื่อง','เปิดเมนูของเบราว์เซอร์ (⋮) → เลือก <b>ติดตั้งแอป</b> หรือ <b>เพิ่มไปยังหน้าจอหลัก</b> · ถ้าไม่มีตัวเลือกนี้ แปลว่าเบราว์เซอร์ยังไม่เสนอให้ (ลองใช้งานสักพักแล้วเปิดใหม่)','');
  const off=swState=='ok'?'<span class="pill" style="--c:#d1fae5;--t:#065f46">✓ พร้อม</span>':swState=='wait'?'<span class="pill" style="--c:#fef3c7;--t:#92400e">กำลังเตรียม…</span>':'<span class="pill" style="--c:#e5e7eb;--t:#374151">ใช้ไม่ได้</span>';
  return '<h3>📲 ติดตั้งแอป</h3>'+row+SR('เปิดหน้าเว็บตอนไม่มีเน็ต','เก็บหน้าเว็บไว้ในเครื่อง · ข้อมูลสต็อกยังต้องใช้เน็ตเสมอ',off)};
 const card=()=>{const b=document.getElementById('setb');if(!b)return;let d=b.querySelector('#pwaCard');
  if(!d){d=document.createElement('div');d.className='card';d.id='pwaCard';b.appendChild(d)}
  d.innerHTML=html()};
 const redraw=()=>{try{card()}catch(_){}};
 if(typeof window.drawSet==='function'){const ds=window.drawSet;window.drawSet=function(){const r=ds.apply(this,arguments);card();return r};card()}
 return {install,get state(){return swState},get installed(){return standalone()}};
})();

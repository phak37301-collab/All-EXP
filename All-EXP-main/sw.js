/* ============================================================
   sw.js — service worker: ติดตั้งเป็นแอปได้ + เปิดหน้าเว็บตอนไม่มีเน็ตได้
   • ไฟล์ของเว็บ (index.html / css / js / รูป): "เน็ตก่อน แคชสำรอง"
       ออนไลน์ = ได้ไฟล์ใหม่เสมอ (ใช้กฎแคชของเบราว์เซอร์เหมือนเดิม) · ออฟไลน์หรือเน็ตช้าเกิน 8 วินาที = ใช้ไฟล์ที่เก็บไว้
   • ฟอนต์/ไลบรารีจาก CDN: ใช้ของเก่าก่อนแล้วอัปเดตเบื้องหลัง (เปิดครั้งแรกแล้วใช้ออฟไลน์ได้)
   • เรียก Google Apps Script (ข้อมูลสต็อก) ไม่แตะเลย — ต้องมีเน็ตเสมอ
   รายการไฟล์ที่เก็บล่วงหน้า อ่านจาก index.html เอง (เพิ่มไฟล์ใน index.html แล้วเข้ารายการอัตโนมัติ)
   เปลี่ยนเลข CACHE ด้านล่างเฉพาะตอนอยากล้างแคชเก่าทั้งหมด
   ============================================================ */
const CACHE='exp-shell-v1',CDN_CACHE='exp-cdn-v1',TIMEOUT=8000;
const CDN=['fonts.googleapis.com','fonts.gstatic.com','cdnjs.cloudflare.com','cdn.jsdelivr.net'];

self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  let urls=['./','index.html'];
  try{
   const html=await (await fetch('index.html',{cache:'reload'})).text();
   for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const u=m[1];if(!/^(?:[a-z]+:)?\/\//i.test(u)&&!u.startsWith('data:'))urls.push(u)}
  }catch(_){}
  await Promise.allSettled([...new Set(urls)].map(async u=>{const r=await fetch(new Request(u,{cache:'reload'}));if(r.status===200)await cache.put(u==='./'?'index.html':u,r)}));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE&&k!==CDN_CACHE)await caches.delete(k);
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){e.respondWith(networkFirst(e));return}
 if(CDN.includes(u.hostname)){e.respondWith(staleWhileRevalidate(e));return}
 // อย่างอื่น (เช่น Apps Script API) ปล่อยผ่านตามปกติ
});

async function networkFirst(e){
 const r=e.request,cache=await caches.open(CACHE);
 const key=r.mode==='navigate'?'index.html':r;                       // เปิดหน้าไหนก็ตาม ใช้ index.html เป็นตัวสำรอง (ไม่สน ?query)
 const net=fetch(r).then(res=>{if(res&&res.status===200&&res.type==='basic')cache.put(key,res.clone()).catch(()=>{});return res});
 const slow=new Promise(ok=>setTimeout(()=>ok(null),TIMEOUT));
 try{const res=await Promise.race([net,slow]);if(res)return res}catch(_){}
 const hit=await cache.match(key,{ignoreSearch:r.mode==='navigate'});
 if(hit){e.waitUntil(net.catch(()=>{}));return hit}
 return net;                                                          // ไม่มีของสำรอง → รอเน็ตต่อ
}

async function staleWhileRevalidate(e){
 const r=e.request,cache=await caches.open(CDN_CACHE),hit=await cache.match(r);
 const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))cache.put(r,res.clone()).catch(()=>{});return res}).catch(()=>null);
 if(hit){e.waitUntil(net);return hit}
 return (await net)||Response.error();
}

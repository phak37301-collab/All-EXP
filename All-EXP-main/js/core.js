/* ============================================================
   js/core.js — ค่าตั้งต้น · ธีม · ตัวแปรกลาง · ตัวช่วยพื้นฐาน (toast, ask, W)
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
(()=>{ // iPhone: กันแตะสองทีซูม + กันบีบนิ้วซูมทั้งหน้า (ช่องกรอกยังเลือกข้อความได้)
 let lt=0;document.addEventListener('touchend',e=>{const n=Date.now(),t=e.target;if(n-lt<350&&!(t.closest&&t.closest('input,textarea,select,[contenteditable]')))e.preventDefault();lt=n},{passive:false});
 ['gesturestart','gesturechange','gestureend'].forEach(g=>document.addEventListener(g,e=>e.preventDefault()));
 document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.scale&&e.scale!==1)e.preventDefault()},{passive:false})})();
const CFG=window.APP_CONFIG||{},$=id=>document.getElementById(id),API=CFG.apiUrl||'',ls=k=>localStorage.getItem(k)||'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fd=s=>{if(!s)return'-';const p=s.split('-');return p[2]+'/'+p[1]+'/'+(S.be?+p[0]+543:p[0])},COL=['#ea4335','#ea9999','#ff9900','#ffd966','#d9ead3','#86b4fc'],TX=['#fff','#1c2240','#1c2240','#1c2240','#1c2240','#1c2240'];
const S=Object.assign({theme:'pink',style:'cute',be:0,view:-1,scanMode:'auto',autoScan:true,beep:true,vib:true,zoom:1,dup:'ask'},(()=>{try{return JSON.parse(localStorage.getItem('S')||'{}')}catch(e){return{}}})());
if(!S.tset){if(CFG.theme)S.theme=CFG.theme;if(CFG.style)S.style=CFG.style} // ธีมเริ่มต้นจาก config.js (ทุกเครื่องเหมือนกัน) จนกว่าผู้ใช้จะเลือกเอง
const LEGACY={indigo:null,ocean:'ocean',emerald:'green',rose:'red'};
if(!(S.theme in {pink:1,red:1,orange:1,green:1,teal:1,ocean:1,blue:1,violet:1,mono:1})){S.theme=(S.theme=='indigo'||!(S.theme in LEGACY))?(S.style=='cool'?'blue':'pink'):LEGACY[S.theme];try{localStorage.setItem('S',JSON.stringify(S))}catch(e){}}
const applyTheme=()=>{document.documentElement.dataset.theme=S.theme;document.documentElement.dataset.style=S.style;
 const E=S.style=='cool'?['🐈‍⬛','🐈','🐈‍⬛','😼']:['🐈','🐈‍⬛','🐱','🐱'];document.querySelectorAll('.dg i').forEach((e,i)=>e.textContent=E[i]);const lg=document.querySelector('.atLogo');if(lg&&!LOGO_OK)lg.textContent=E[3];
 try{const m=document.querySelector('meta[name=theme-color]'),t=document.createElement('i');t.style.color=S.style=='cool'?'var(--s1)':'var(--tint)';document.body.appendChild(t);m.content=getComputedStyle(t).color;t.remove()}catch(e){}};
let LOGO_OK=0;
applyTheme();
(function(){ // โลโก้จาก config.js: รองรับไฟล์ภาพทุกชนิดที่เบราว์เซอร์เปิดได้ (png jpg jpeg gif webp avif svg ico bmp apng jfif ...), URL, data: URI หรืออีโมจิ/ข้อความสั้น ๆ
 const L=CFG.logo;if(!L)return;const list=(Array.isArray(L)?L:[L]).map(x=>String(x||'').trim()).filter(Boolean),lg=document.querySelector('.atLogo');if(!lg||!list.length)return;
 const isImg=x=>/^(data:|blob:|https?:|\.{0,2}\/)/i.test(x)||/\.[a-z0-9]{2,5}([?#].*)?$/i.test(x);
 (function next(i){if(i>=list.length)return;const x=list[i];
  if(!isImg(x)){lg.textContent=x;LOGO_OK=1;return}
  const im=new Image();im.onload=()=>{LOGO_OK=1;lg.classList.add('hasLogo');if(CFG.logoFit)lg.dataset.fit=CFG.logoFit;lg.textContent='';im.alt='โลโก้';im.draggable=false;lg.appendChild(im);
   ['icon','apple-touch-icon'].forEach(r=>{let l=document.querySelector('link[rel="'+r+'"]');if(!l){l=document.createElement('link');l.rel=r;document.head.appendChild(l)}l.href=x})};
  im.onerror=()=>next(i+1);im.src=x})(0)})();
function flipStyle(){setS('style',S.style=='cool'?'cute':'cool');toast(S.style=='cool'?'โหมดเท่ 😎':'โหมดน่ารัก 💗')}
const APPN=(window.APP_CONFIG||{}).appName||'สต็อกวันหมดอายุ';
document.title=APPN;
let BR=ls('br'),CODE=ls('code'),BRN=ls('brn'),AD='',D={entries:[],db:{}},editing=null,flt=S.view,TH=JSON.parse(ls('th')||'[7,30,60]');
const NM=()=>['หมดอายุ / ตัดเบิก','ภายใน '+TH[0]+' วัน','ภายใน '+TH[1]+' วัน','ภายใน '+TH[2]+' วัน','ปกติ','ไม่ระบุวันที่'];
const lv=d=>isNaN(d)?5:d<=0?0:d<=TH[0]?1:d<=TH[1]?2:d<=TH[2]?3:4;
function days(s){const a=new Date();a.setHours(0,0,0,0);return Math.round((new Date(s+'T00:00:00')-a)/864e5)}
const EM=['🚨','⚠️','⏳','📅','✅','❔'];
const pill=d=>{const l=lv(d);return `<span class="pill" style="--c:${COL[l]};--t:${TX[l]}">${EM[l]} ${isNaN(d)?'ไม่ระบุวันที่':d<=0?'หมดอายุ ตัดเบิก':'เหลือ '+d+' วัน'}</span>`};
function toast(m,ms){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t._);t._=setTimeout(()=>t.style.display='none',ms||2600)}
localStorage.removeItem('codes');
let PEND=0,loaded=0,CODES={};
// ปุ่มที่ทำงานนาน: แสดงวงกลมหมุนและกันกดซ้ำ
async function W(b,f){if(b.classList.contains('ld'))return;const h=b.innerHTML;b.classList.add('ld');b.innerHTML='<i class="spin"></i>'+h;
 try{await f()}catch(e){toast(e.message)}finally{b.classList.remove('ld');b.innerHTML=h}}
// ป๊อปอัปยืนยัน (แทน confirm ของเบราว์เซอร์): คืน 'ok' | 'alt' | ''
function ask(o){return new Promise(res=>{const d=$('cf');let v='';
 d.classList.toggle('danger',!!o.danger);$('cfI').textContent=o.danger?'🗑️':'❓';$('cfT').textContent=o.t;$('cfB').innerHTML=o.b||'';
 const bt=$('cfBtns');bt.innerHTML=(o.alt?`<button class="btn alt" data-v="alt">${o.alt}</button>`:'')+`<button class="btn alt" data-v="">${o.no||'ยกเลิก'}</button><button class="btn ${o.danger?'dng':''}" data-v="ok">${o.ok||'ตกลง'}</button>`;
 bt.onclick=e=>{const b=e.target.closest('button');if(b){v=b.dataset.v;d.close()}};d.onclose=()=>res(v);d.showModal()})}

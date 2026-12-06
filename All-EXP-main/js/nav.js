/* ============================================================
   js/nav.js — ไปหน้าต่างๆ (go) · เมนูข้าง/ล่าง · ปุ่มสแกนลอย
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
let CUR='list';
function go(p){CUR=p;document.body.classList.toggle('pgadd',p=='add');scrollTo(0,0);setTimeout(qLbl,0);if(p=='set')drawSet();if(p=='sales'&&window.sxOpen)sxOpen();document.querySelectorAll('#nav button[data-p]').forEach(x=>x.classList.toggle('on',x.dataset.p==p));['list','add','stat','sales','set'].forEach(k=>$(k).classList.toggle('hide',k!=p))}
document.querySelectorAll('#nav button[data-p]').forEach(b=>b.onclick=()=>go(b.dataset.p));
// เมนูข้าง: พับเก็บ/เปิด (จอคอม จำค่าไว้) · มือถือ: เลื่อนลงซ่อนแถบล่าง เลื่อนขึ้นโผล่กลับ
function navTog(){const h=document.documentElement;h.classList.add('navanim');const c=h.classList.toggle('navc');try{localStorage.setItem('navc',c?'1':'0')}catch(e){}}
try{if(localStorage.getItem('navc')=='1')document.documentElement.classList.add('navc')}catch(e){}
(function(){let ly=scrollY;addEventListener('scroll',()=>{const nv=$('nav');if(!nv)return;const y=scrollY,d=y-ly;if(innerWidth>820){nv.classList.remove('hid');document.body.classList.remove('nvh');ly=y;return}
 if(Math.abs(d)<8)return;ly=y;const end=innerHeight+y>=document.documentElement.scrollHeight-6;{const h=d>0&&y>140&&!end;nv.classList.toggle('hid',h);document.body.classList.toggle('nvh',h)}},{passive:true})})();
['cf','al','qd'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()}));
// ปุ่มสแกนลอย: แตะ = เลือก ค้นหา/เพิ่มสินค้า · แตะแท็บข้างหรือปัดขวา = เก็บไว้ขอบจอ · ปัดซ้าย/แตะแท็บ = ดึงกลับ
(function(){const f=$('camF'),m=f.querySelector('.camMain');let x0=null;
 const open=o=>{f.classList.toggle('o',!!o);m.setAttribute('aria-expanded',o?'true':'false')};
 window.camSet=c=>{open(0);f.classList.toggle('c',!!c);try{localStorage.setItem('camc',c?'1':'0')}catch(e){}};
 window.camSlide=()=>camSet(!f.classList.contains('c'));
 window.camTap=()=>open(!f.classList.contains('o'));
 window.camGo=mode=>{open(0);if(!BR||!CODE)return openBr();scan(mode)};
 f.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
 f.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;const c=f.classList.contains('c');if(dx>42&&!c)camSet(1);else if(dx<-42&&c)camSet(0)},{passive:true});
 document.addEventListener('click',e=>{if(!e.target.closest('#camF'))open(0)});
 try{if(localStorage.getItem('camc')=='1')f.classList.add('c')}catch(e){}})();
try{new IntersectionObserver(([e])=>document.body.classList.toggle('hscr',!e.isIntersecting)).observe($('appTop'))}catch(e){}

/* ============================================================
   js/mobile.js — ตัวช่วยมือถือ: ปุ่มลัดขวา · คีย์บอร์ด · รางเมนู
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
/* ===== รอบ 6: สไลด์ปุ่มขวา + ข้อมูลหัว (มือถือ) ===== */
(function(){
 const A=()=>document.getElementById('qacts');
 window.qSlide=function(v){const a=A();if(!a)return;a.classList.toggle('open',v===undefined?!a.classList.contains('open'):!!v)};
 function info(){const d=document.getElementById('ahDt'),q=document.getElementById('ahQn');
  if(d)d.textContent='📅 '+new Date().toLocaleDateString('th-TH',{weekday:'short',day:'numeric',month:'short'});
  if(q){const n=(typeof Q!=='undefined'&&Q.length)||0;q.textContent=n?'🧾 คิว '+n+' รายการ':'🧾 คิวว่าง';q.classList.toggle('on',n>0)}}
 const oq=window.qLbl;if(typeof oq==='function')window.qLbl=function(){const r=oq.apply(this,arguments);try{info()}catch(e){}return r};
 const og=window.go;if(typeof og==='function')window.go=function(p){qSlide(false);const r=og.apply(this,arguments);try{info()}catch(e){}return r};
 document.addEventListener('click',function(e){const a=A();if(!a||!a.classList.contains('open'))return;
  const b=e.target.closest&&e.target.closest('#qacts .btn');
  if(b)setTimeout(()=>qSlide(false),120);
  else if(!e.target.closest('#qacts'))qSlide(false)},true);
 let sx=null,sy=0,fromEdge=false;
 document.addEventListener('touchstart',function(e){const t=e.touches[0];sx=t.clientX;sy=t.clientY;fromEdge=sx>innerWidth-32},{passive:true});
 document.addEventListener('touchend',function(e){if(sx==null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=Math.abs(t.clientY-sy);sx=null;
  if(dy>60||!document.body.classList.contains('pgadd'))return;
  const a=A();if(!a)return;
  if(fromEdge&&dx<-40)qSlide(true);
  else if(dx>40&&a.classList.contains('open')&&a.contains(e.target))qSlide(false)},{passive:true});
 try{info()}catch(e){}
})();
/* ===== รอบ 7: คีย์บอร์ด (มือถือ) ===== */
(function(){const mob=()=>matchMedia('(max-width:820px)').matches,tg=/^(INPUT|SELECT|TEXTAREA)$/;
 document.addEventListener('focusin',e=>{const t=e.target;if(mob()&&t.closest&&t.closest('#add')&&tg.test(t.tagName)&&t.type!='date')document.body.classList.add('kb')});
 document.addEventListener('focusout',()=>setTimeout(()=>{if(!tg.test((document.activeElement||{}).tagName||''))document.body.classList.remove('kb')},120));
 document.addEventListener('click',e=>{const a=document.activeElement;if(!mob()||!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName))return;
  if(e.target.closest('input,textarea,select,button,label,a,.sg2,.lotpick,.rcc,#qacts,dialog'))return;a.blur()});
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(visualViewport.height>innerHeight*0.85)document.body.classList.remove('kb')});
 document.addEventListener('click',e=>{if(document.body.classList.contains('pgadd')&&!e.target.closest('#rail')&&window.railSlide)railSlide(true)});
})();
/* ===== รอบ 8: เมนูลัดขวา ===== */
(function(){const r=$('rail');if(!r)return;
 window.railSlide=v=>{r.classList.toggle('c',v===undefined?!r.classList.contains('c'):!!v);r.classList.remove('sc')};
 window.railScan=()=>r.classList.toggle('sc');
 window.railGo=m=>{r.classList.remove('sc');if(m=='type'){go('add');setTimeout(()=>{const b=$('bc');b&&b.focus()},250);return}camGo(m)};
 const og=window.go;window.go=function(p){const x=og.apply(this,arguments);try{r.classList.remove('sc');r.classList.toggle('c',CUR=='add');r.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p==CUR))}catch(e){}return x};
 document.addEventListener('click',e=>{if(!e.target.closest('#rail'))r.classList.remove('sc')});
 try{r.classList.toggle('c',CUR=='add');r.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p==CUR))}catch(e){}
})();

/* ============================================================
   js/login.js — เลือกสาขา · PIN · ชื่อผู้ใช้ · เมนูสาขา
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
let PK='',PN2='',PIN='',PTXT=0,BL=[],PBUSY=0;
async function openBr(){
 PK='';$('lgA').classList.remove('hide');$('lgB').classList.add('hide');if(!$('lg').open)$('lg').showModal();
 $('brL').innerHTML='<div class="mut">กำลังโหลดสาขา...</div>';
 try{const r=await post({action:'branches'});BL=r.branches;
  $('brL').innerHTML=BL.map((x,i)=>`<button class="bk ${x.key==BR?'cur':''}" onclick="pickBr(${i})"><span class="bi">${esc([...x.name][0]||'?')}</span><b>${esc(x.name)}</b><small>${x.key==BR?'กำลังใช้':''}</small></button>`).join('')||'<div class="mut">ยังไม่มีสาขา ให้แอดมินเพิ่มก่อน</div>'}
 catch(e){$('brL').innerHTML='';toast('เชื่อมต่อระบบไม่ได้ ตรวจ apiUrl ใน config.js')}}
function pickBr(i){PK=BL[i].key;PN2=BL[i].name;if(PK==BR&&CODE){$('lg').close();return}showPin('')}
function showPin(err,shake){PIN='';$('lgA').classList.add('hide');$('lgB').classList.remove('hide');$('pinN').textContent=PN2;pinMode(0);drawPin();$('pinE').textContent=err||'';$('pinE2').textContent=err||'';
 $('pad').innerHTML=[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button type="button" class="${k=='⌫'?'x':''}" data-k="${k=='⌫'?'x':k}" aria-label="${k=='⌫'?'ลบ':k}">${k}</button>`).join('');
 if(shake){const d=$('pdots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');navigator.vibrate&&navigator.vibrate(120)}}
(()=>{const pad=$('pad'),act=b=>{const k=b.dataset.k;if(k==='x')pinDel();else pinKey(+k)};
 pad.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();act(b);if(navigator.vibrate)navigator.vibrate(6)}); // กดแล้วทำงานทันที ไม่รอปล่อยนิ้ว/ไม่ถูกตีความเป็นแตะสองครั้ง
 pad.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0)act(b)}); // คีย์บอร์ดจริง (Enter/Space)
})();
function pinBack(){PIN='';$('lgB').classList.add('hide');$('lgA').classList.remove('hide')}
function pinMode(t){PTXT=t?1:0;$('pinP').classList.toggle('hide',!!t);$('pinT').classList.toggle('hide',!t);$('pinM').textContent=t?'กลับไปใช้ PIN 4 หลัก':'ใช้รหัสแบบตัวอักษร';$('pinH').textContent=t?'ใส่รหัสสาขา':'ใส่รหัส 4 หลัก';if(t)setTimeout(()=>$('pw').focus(),50)}
const drawPin=()=>document.querySelectorAll('#pdots i').forEach((e,i)=>e.classList.toggle('on',i<PIN.length));
function pinKey(d){if(PBUSY||PIN.length>=4)return;PIN+=d;drawPin();$('pinE').textContent='';if(PIN.length==4)setTimeout(()=>tryLogin(PIN),120)}
function pinDel(){if(PBUSY)return;PIN=PIN.slice(0,-1);drawPin()}
$('lg').addEventListener('keydown',e=>{if($('lgB').classList.contains('hide')||PTXT)return;if(/^\d$/.test(e.key))pinKey(e.key);else if(e.key=='Backspace')pinDel()});
async function tryLogin(code,silent){const k=PK;if(!k||!code||PBUSY)return;PBUSY=1;
 try{const r=await post({branch:k,code,action:'list'});if(!r.ok)throw new Error(r.error);
  BR=k;CODE=code;BRN=PN2;localStorage.setItem('br',BR);localStorage.setItem('code',CODE);localStorage.setItem('brn',BRN);
  $('pw').value='';$('lg').close();D=r;loaded=1;drawAll();toast('เข้าสาขา '+BRN+' แล้ว');autoAlert()}
 catch(e){if(silent){delete CODES[k];localStorage.setItem('codes',JSON.stringify(CODES))}showPin(silent?'รหัสที่จำไว้ใช้ไม่ได้ ใส่ใหม่อีกครั้ง':e.message,1)}
 finally{PBUSY=0}}
function askWho(){$('whDev').textContent=DEV;$('whI').value=getWho();$('whD').showModal();setTimeout(()=>$('whI').focus(),80)}
function saveWho(){const v=$('whI').value.trim().slice(0,24);if(!v)return toast('พิมพ์ชื่อก่อน');try{localStorage.setItem('who',v)}catch(e){}$('whD').close();toast('ตั้งชื่อเป็น “'+v+'” แล้ว ประวัติจะแสดงชื่อนี้')}
function skipWho(){sessionStorage.setItem('whSkip','1');$('whD').close()}
function bark(e){e.classList.add("jmp");setTimeout(()=>e.classList.remove("jmp"),550);toast((S.style=='cool'?["เมี้ยว 😼","เช็กของใกล้หมดอายุให้ครบ 💪","ฟึ่บ… 🐈‍⬛"]:["เมี๊ยว เมี๊ยว! 🐾","แงว~ ✨","เช็กวันหมดอายุให้ครบนะ 🐱"])[Math.random()*3|0])}
function bmenu(){$('bmt').textContent=BRN||'ยังไม่ได้เลือกสาขา';$('bmw').textContent='👤 ชื่อผู้ใช้: '+(getWho()||'ยังไม่ตั้ง (แตะเพื่อตั้ง)');$('bm').showModal()}

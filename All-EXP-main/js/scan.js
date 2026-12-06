/* ============================================================
   js/scan.js — สแกนบาร์โค้ด (กล้อง)
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
$('sc').addEventListener('close',stopStream);
// สแกนบาร์โค้ดแบบเร็ว: ตัดเฉพาะกรอบกลาง ย่อเหลือ ~720px สลับหมุน 90° (สำหรับบาร์โค้ดแนวตั้ง) ใช้ BarcodeDetector ถ้ามี ไม่งั้น ZXing
let stream,tmr,ztrack,zr,SM='add',paused=0,inTick=0,rot=0,last={c:'',t:0},AC,cv,cx,rd,det,beepOn=S.beep;
const spin='<i class="spin"></i>';
const strip=r=>String(r||'').replace(/[\x00-\x1f\x7f]/g,'').trim().replace(/^\][A-Za-z][A-Za-z0-9]/,'').trim();
const zxLoad=()=>window.ZXing?0:new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const hints=()=>{const h=new Map(),F=ZXing.BarcodeFormat;h.set(ZXing.DecodeHintType.TRY_HARDER,true);h.set(ZXing.DecodeHintType.POSSIBLE_FORMATS,[F.EAN_8,F.EAN_13,F.CODE_128,F.UPC_A,F.UPC_E]);return h};
const mkRd=()=>{rd=new ZXing.MultiFormatReader();rd.setHints(hints())};
function setMode(m){SM=m;document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m==m))}
function toggleBeep(){beepOn=!beepOn;S.beep=beepOn;localStorage.setItem('S',JSON.stringify(S));$('bp').textContent=beepOn?'🔊':'🔇'}
function beep(){if(!beepOn||!AC)return;try{AC.resume&&AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='sine';o.frequency.setValueAtTime(1200,t);o.frequency.exponentialRampToValueAtTime(600,t+.15);g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.22)}catch(e){}}
function status(hit){$('vw').classList.toggle('hit',!!hit);$('sst').textContent=hit?'อ่านได้แล้ว':'กำลังสแกน';$('sdot').style.setProperty('--c',hit?'#22c7a1':'var(--ac2)')}
async function openCam(){
 const V=[{video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30,max:30}},audio:false},{video:{facingMode:{ideal:'environment'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false},{video:{facingMode:{ideal:'environment'}},audio:false}];
 let er;for(const c of V){try{return await navigator.mediaDevices.getUserMedia(c)}catch(e){er=e}}throw er}
function drawROI(v,rotated){
 const vw=v.videoWidth,vh=v.videoHeight,rw=Math.round(vw*.9),rh=Math.round(vh*.45),sx=Math.round((vw-rw)/2),sy=Math.round((vh-rh)/2),k=Math.min(1,720/rw),dw=Math.max(1,Math.round(rw*k)),dh=Math.max(1,Math.round(rh*k));
 if(rotated){cv.width=dh;cv.height=dw;cx.save();cx.translate(dh/2,dw/2);cx.rotate(Math.PI/2);cx.drawImage(v,sx,sy,rw,rh,-dw/2,-dh/2,dw,dh);cx.restore()}
 else{cv.width=dw;cv.height=dh;cx.drawImage(v,sx,sy,rw,rh,0,0,dw,dh)}}
async function tick(){
 if(inTick||paused||!stream)return;const v=$('vid');if(v.readyState<2||!v.videoWidth)return;inTick=1;
 try{const rotated=det?false:rot;rot=!rot;drawROI(v,rotated);
  if(det){try{const r=await det.detect(cv),x=r[0]&&(r[0].rawValue||r[0].displayValue);if(x){emit(x);return}}catch(e){det=null;zxLoad().then(mkRd)}}
  if(rd){try{const res=rd.decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv))));if(res)emit(res.getText())}catch(e){}}
 }catch(e){}finally{inTick=0}}
function emit(raw){const c=strip(raw),n=Date.now();if(!c||paused)return;if(last.c===c&&n-last.t<1800)return;last={c,t:n};paused=1;S.vib&&navigator.vibrate&&navigator.vibrate(50);beep();status(1);got(c)}
async function scan(m){
 setMode(m||(S.scanMode!='auto'?S.scanMode:CUR=='add'?'add':CUR=='list'?'find':SM));beepOn=S.beep;paused=0;last={c:'',t:0};status(0);$('addNew').classList.add('hide');
 try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(e){}
 $('bp').textContent=beepOn?'🔊':'🔇';$('zm').innerHTML='';$('vw').classList.add('ldc');$('sc').showModal();$('scmsg').innerHTML=spin+'กำลังเปิดกล้อง...';
 try{
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw 0;
  stream=await openCam();const v=$('vid');v.srcObject=stream;v.muted=true;v.setAttribute('playsinline','');await v.play().catch(()=>{});
  const tr=ztrack=stream.getVideoTracks()[0],cp=(tr.getCapabilities&&tr.getCapabilities())||{};
  $('tq').classList.toggle('hide',!cp.torch);$('tq').classList.remove('on');
  if(cp.zoom&&cp.zoom.max){zr=cp.zoom;const tg=Math.min(Math.max(+(S.zoom||1),zr.min),zr.max),ap=()=>tr.applyConstraints({advanced:[{zoom:tg}]}).catch(()=>{});
   $('zm').innerHTML=[1,2,3,5].filter(p=>p<=zr.max+.01).map(p=>`<button class="zb" data-z="${p}" onclick="applyZoom(${p})">${p}x</button>`).join('');setZ(tg);await ap();setTimeout(ap,400)}else zr=null;
  const adv=[];['focusMode','exposureMode','whiteBalanceMode'].forEach(k=>{if(cp[k]&&cp[k].includes('continuous'))adv.push({[k]:'continuous'})});
  if(adv.length)try{await tr.applyConstraints({advanced:adv})}catch(e){}
  cv=document.createElement('canvas');cx=cv.getContext('2d',{willReadFrequently:true});det=null;rd=null;
  if('BarcodeDetector' in window){try{det=new BarcodeDetector({formats:['ean_8','ean_13','code_128','upc_a','upc_e']})}catch(e){}}
  if(!det){$('scmsg').innerHTML=spin+'กำลังโหลดตัวอ่านบาร์โค้ด...';await zxLoad();mkRd()}
  $('vw').classList.remove('ldc');$('scmsg').textContent='เล็งบาร์โค้ดให้อยู่ในกรอบ';tmr=setInterval(tick,60);
 }catch(e){$('vw').classList.remove('ldc');stopStream();$('scmsg').textContent=/Line|FBAN|FBAV|Instagram/i.test(navigator.userAgent)?'เปิดกล้องไม่ได้ในแอปนี้ ให้เปิดลิงก์ด้วย Safari/Chrome หรือกด "ถ่ายรูปแทน"':'เปิดกล้องไม่ได้ (ต้องเปิดผ่าน https และอนุญาตกล้อง) ลองกด "ถ่ายรูปแทน" หรือพิมพ์บาร์โค้ดเอง'}}
function setZ(v){document.querySelectorAll('.zb').forEach(b=>b.classList.toggle('on',Math.abs(v-+b.dataset.z)<.15))}
async function applyZoom(p){if(!ztrack||!zr)return;const v=Math.min(Math.max(p,zr.min),zr.max);try{await ztrack.applyConstraints({advanced:[{zoom:v}]});setZ(v);S.zoom=v;localStorage.setItem('S',JSON.stringify(S))}catch(e){}}
async function focusTap(e){
 const t=ztrack;if(!t)return;const r=$('vw').getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,cp=(t.getCapabilities&&t.getCapabilities())||{},f=$('fr');
 f.style.left=x*100+'%';f.style.top=y*100+'%';f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
 const adv=[],fm=cp.focusMode||[];if(fm.includes('single-shot'))adv.push({focusMode:'single-shot'});else if(fm.includes('manual'))adv.push({focusMode:'manual'});
 if(cp.pointsOfInterest!==undefined)adv.push({pointsOfInterest:[{x,y}]});
 if(!adv.length)return;try{await t.applyConstraints({advanced:adv});setTimeout(()=>{if(fm.includes('continuous'))t.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{})},1500)}catch(e){}}
function stopStream(){clearInterval(tmr);if(stream)stream.getTracks().forEach(t=>t.stop());stream=ztrack=null;$('vid').srcObject=null}
function stopScan(){stopStream();if($('sc').open)$('sc').close()}
async function torch(){const t=ztrack;if(!t)return;t._on=!t._on;try{await t.applyConstraints({advanced:[{torch:t._on}]});$('tq').classList.toggle('on',t._on)}catch(e){t._on=!t._on}}
function toAdd(c){stopScan();go('add');SEL=null;VIA='scan';$('bc').value=c;lookup();$('nmIn')?$('nmIn').focus():focusQty()}
function got(c){
 if(SM=='add')return toAdd(c);
 const n=D.entries.filter(e=>e.barcode==c).length;
 if(n){stopScan();go('list');TAB2='all';$('q').value=c;drawList();toast('พบ '+n+' ล็อต');return}
 // ไม่พบ: เปิดกล้องค้างไว้ สแกนตัวต่อไปได้เลย
 $('scmsg').textContent='ไม่พบ '+c+' ในสต็อก (สแกนตัวต่อไปได้เลย)';const b=$('addNew');b.classList.remove('hide');b.onclick=()=>toAdd(c);
 setTimeout(()=>{paused=0;status(0)},1200)}
async function scanPic(i){
 const f=i.files[0];i.value='';if(!f)return;$('scmsg').innerHTML=spin+'กำลังอ่านรูป...';
 try{let c;
  if('BarcodeDetector' in window){const r=await new BarcodeDetector().detect(await createImageBitmap(f)).catch(()=>[]);if(r[0])c=r[0].rawValue}
  if(!c){await zxLoad();c=(await new ZXing.BrowserMultiFormatReader(hints()).decodeFromImageUrl(URL.createObjectURL(f))).getText()}
  c=strip(c);paused=1;beep();status(1);got(c)}catch(e){$('scmsg').textContent='อ่านบาร์โค้ดจากรูปไม่ได้ ลองถ่ายให้ใกล้และชัดขึ้น'}}

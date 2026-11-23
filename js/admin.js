/* ============================================================
   js/admin.js — ประวัติการใช้งาน · จัดการสาขา/ชีท (แอดมิน)
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
const adm=(a,b)=>post({action:a,admin:AD,...b});
// ===== ประวัติการใช้งาน (เฉพาะแอดมิน): ใคร/เครื่องไหน เพิ่ม แก้ ลบ อะไร เมื่อไหร่ =====
let HS={k:'',a:'',q:'',off:0},ADL=[];
const HSA=[['','ทั้งหมด'],['เพิ่ม','เพิ่ม'],['แก้ไข','แก้ไข'],['ลบ','ลบ'],['กู้คืน','กู้คืน'],['แก้ชื่อ','แก้ชื่อสินค้า'],['ข้อผิดพลาด','⚠️ ข้อผิดพลาด']];
const HSC={'เพิ่ม':['#17724a','#e1f6ea'],'แก้ไข':['#8a5a00','#fff1c9'],'ลบ':['#b3202c','#fde2e4'],'กู้คืน':['#1b5fb4','#dfeeff'],'แก้ชื่อ':['#6a3fb0','#ece3fb'],'ข้อผิดพลาด':['#9a3412','#ffedd5']};
function hsChips(){$('hsA').innerHTML=HSA.map(([v,t])=>`<button type="button" class="hsc${HS.a==v?' on':''}" onclick="HS.a='${v}';hsChips();hsLoad(0)">${t}</button>`).join('')}
function openHist(){HS={k:'',a:'',q:'',off:0};$('hsB').innerHTML='<option value="">ทุกสาขา</option>'+ADL.map(b=>`<option value="${esc(b.key)}">${esc(b.name)}</option>`).join('');$('hsQ').value='';hsChips();$('hsL').innerHTML='';$('hsS').textContent='';$('hsMore').classList.add('hide');$('hsD').showModal();hsLoad(0)}
const ERH=[[/เปลี่ยนไปแล้ว/,'มีคนอื่นแก้หรือลบแถวนี้ไปก่อน (หรือมีการจัดเรียงชีต) เกิดได้ตามปกติ ระบบโหลดข้อมูลใหม่ให้แล้ว ไม่ต้องแก้'],
 [/ไม่รู้จักคำสั่ง/,'โค้ดฝั่งชีตเก่ากว่าหน้าเว็บ: วาง Code.gs ใหม่แล้ว Deploy > Manage deployments > Edit > New version'],
 [/lock|Lock/,'มีคนบันทึกพร้อมกันหลายเครื่อง ให้ลองกดใหม่อีกครั้ง (ถ้าเกิดบ่อยแจ้งผู้พัฒนา)'],
 [/เชื่อมต่อเซิร์ฟเวอร์ไม่ได้|Failed to fetch|NetworkError|Load failed/,'เน็ตของเครื่องนั้นหลุดหรือสัญญาณอ่อน และ apiUrl ใน config.js ต้องตรงกับลิงก์ /exec ที่ Deploy ล่าสุด'],
 [/maximum execution time|Exceeded/,'ชีตใหญ่หรือ Google ช้า: ลองใหม่ ถ้าซ้ำให้ลดจำนวนแถวหรือแจ้งผู้พัฒนา'],
 [/permission|authorization|สิทธิ์/i,'สคริปต์ยังไม่ได้รับสิทธิ์: เปิด Apps Script รันฟังก์ชันใดก็ได้หนึ่งครั้งเพื่ออนุญาต'],
 [/ไม่พบ(ชีท|แท็บ)|Cannot read properties of null|ไม่มีแท็บ/,'ชื่อแท็บ/ชีทถูกเปลี่ยนหรือลบ: ตรวจที่ ตั้งค่า > จัดการสาขา ว่าชื่อแท็บตรงกับในชีต'],
 [/จำนวนไม่ถูกต้อง/,'ส่งจำนวนที่ไม่ใช่ตัวเลข/ติดลบ ตรวจช่องจำนวนในฟอร์ม'],
 [/JS|promise|is not defined|undefined|null/,'บั๊กในหน้าเว็บ: ถ่ายหน้าจอข้อความนี้ส่งให้ผู้พัฒนา (บอกด้วยว่ากดอะไรอยู่)']];
const errHint=m=>{const f=ERH.find(([re])=>re.test(m));return f?f[1]:''};
const hsRow=x=>{if(x.act.startsWith('ข้อผิดพลาด')){const hn=errHint((x.tab||'')+' '+(x.note||''));return `<div class="hsr"><div class="hsr1"><span class="hsb" style="color:#9a3412;background:#ffedd5">⚠️ ${esc(x.act)}</span><b>${esc(x.tab||'ระบบ')}</b></div><div class="hsr3">${esc(x.note)}</div>${hn?`<div class="hsr2">💡 ${esc(hn)}</div>`:''}<div class="hsr4"><span>🕒 ${esc(x.t)}</span><span>🏬 ${esc(x.br)}</span><span>👤 ${esc(x.dev)}</span></div></div>`}
const k=Object.keys(HSC).find(k=>x.act.startsWith(k))||'',c=HSC[k]||['#444','#eceef2'],meta=[x.qty!==''&&x.qty!=null?x.qty+' ชิ้น':'',x.due?fd(x.due):'',x.claim].filter(Boolean).join(' · ');
 return `<div class="hsr"><div class="hsr1"><span class="hsb" style="color:${c[0]};background:${c[1]}">${esc(x.act)}</span><b>${esc(x.item||x.barcode)}</b></div><div class="hsr2">${esc(x.barcode)}${x.tab?' · '+esc(x.tab):''}${meta?' · '+esc(meta):''}</div>${x.note?`<div class="hsr3">${esc(x.note)}</div>`:''}<div class="hsr4"><span>🕒 ${esc(x.t)}</span><span>🏬 ${esc(x.br)}</span><span>👤 ${esc(x.dev)}</span></div></div>`};
async function hsLoad(more){
 if(!more){HS.off=0;$('hsL').innerHTML='<div class="mut hsE">กำลังโหลด...</div>'}
 $('hsMore').classList.add('hide');
 try{const r=await adm('adminLogs',{key:HS.k,act:HS.a,q:HS.q,offset:HS.off,limit:100});
  if(!r.ok)throw new Error(r.error||'โหลดไม่สำเร็จ');
  const h=r.rows.map(hsRow).join('');
  $('hsL').innerHTML=(more?$('hsL').innerHTML:'')+(h||(more?'':'<div class="mut hsE">ไม่พบรายการ</div>'));
  HS.off+=r.rows.length;$('hsS').textContent=r.total?'พบ '+r.total+' รายการ · แสดง '+HS.off+' (ใหม่สุดก่อน)':'';
  $('hsMore').classList.toggle('hide',!r.more)}
 catch(e){$('hsL').innerHTML=`<div class="mut hsE">${esc(/ไม่รู้จักคำสั่ง/.test(e.message)?'ฝั่งชีตยังเป็นโค้ดเวอร์ชันเก่า: ต้องวาง code.gs ใหม่แล้วกด Deploy เป็น New version ก่อน':e.message)}</div>`}}
async function admLoad(){AD=$('adm').value;let r=await adm('adminList');
 if(r.needInit){if(AD.length<4)return toast('ตั้งรหัสแอดมินอย่างน้อย 4 ตัว');r=await adm('adminInit');if(!r.ok)return toast(r.error);toast('ตั้งรหัสแอดมินแล้ว');r=await adm('adminList')}
 if(!r.ok)return toast(r.error);drawAdm(r.list)}
function drawAdm(l){ADL=l;$('brs').innerHTML='<button class="btn big" style="margin:10px 0" onclick="openHist()">📜 ดูประวัติการใช้งาน (Log)</button>'+l.map(b=>brCard(b)).join('')+'<button class="btn alt big" onclick="this.insertAdjacentHTML(\'beforebegin\',brCard({key:\'\',name:\'\',id:\'\'}))">＋ เพิ่มสาขา</button>'+'<div class="row" style="margin-top:14px"><input id="npw" class="pwm" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore placeholder="รหัสแอดมินใหม่"><button class="btn alt fit" onclick="W(this,admPw)">เปลี่ยนรหัสแอดมิน</button></div>'}
const brCard=b=>`<div class="card" style="box-shadow:none;border:1px solid var(--ln);margin-top:12px" data-k="${esc(b.key)}"><label>ชื่อสาขา</label><input class="bn" value="${esc(b.name)}"><label>ลิงก์หรือ ID ของสเปรดชีตสาขา (ว่าง = ชีทที่ผูกกับสคริปต์)</label><input class="bi" value="${esc(b.id)}"><label>PIN รหัสสาขา (ตัวเลข 4 หลัก) ${b.hasCode?'(เว้นว่าง = ไม่เปลี่ยน)':'(ยังไม่ได้ตั้ง ต้องใส่)'}</label><div class="row"><input class="bc2 pwm" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore inputmode="numeric" maxlength="4" placeholder="PIN 4 หลัก เช่น 1234"><button type="button" class="btn alt sm fit" onclick="const i=this.previousElementSibling;i.classList.remove('pwm');i.value=String(1000+Math.floor(Math.random()*9000))">🎲 สุ่ม PIN</button></div><div class="row" style="margin-top:10px"><button class="btn sm" onclick="W(this,()=>svBr(this))">บันทึก</button><button class="btn del sm" onclick="W(this,()=>dlBr(this))">ลบสาขา</button>${b.key?'<button class="btn alt sm" onclick="W(this,()=>unlockBr(this))">🔓 ปลดล็อก</button>':''}${b.key?'<button class="btn alt sm" onclick="W(this,()=>shLoad(this))">จัดการชีท</button>':''}</div><div class="shp"></div></div>`;
const shPrev=r=>Object.entries(r.preview||{}).map(([t,rows])=>`<div class="mut" style="margin-top:10px">ตัวอย่างที่อ่านได้จากชีท <b>${esc(t)}</b></div>`+(rows.length?`<div style="overflow-x:auto"><table><tr><th>บาร์โค้ด</th><th>ชื่อ</th><th>จำนวน</th><th>หมดอายุ</th><th>เคลม</th></tr>${rows.map(x=>'<tr>'+x.map(c=>`<td>${esc(c)}</td>`).join('')+'</tr>').join('')}</table></div>`:'<div class="mut">ยังไม่มีข้อมูลในชีทนี้</div>')).join('');
const shView=(k,r)=>`<div class="row" style="margin:8px 0"><button class="btn sm" onclick="W(this,()=>shDet(this))">🔍 ตรวจชีทอัตโนมัติ</button></div>`+shPrev(r)+`<div class="mut" style="margin-top:12px">ติ๊ก "สต็อก" ได้หลายชีท · เลือก "ฐานข้อมูล" 1 ชีท</div>`+r.sheets.map(n=>`<div class="sr"><b>${esc(n)}</b><div class="row"><label><input type="checkbox" class="shs" value="${esc(n)}" ${r.tabs.includes(n)?'checked':''}> สต็อก</label><label><input type="radio" name="db_${k}" class="shd" value="${esc(n)}" ${r.db==n?'checked':''}> ฐานข้อมูล</label><button class="btn alt sm fit" data-n="${esc(n)}" onclick="W(this,()=>shRen(this))">เปลี่ยนชื่อ</button></div></div>`).join('')+`<div class="row" style="margin-top:10px"><input class="shn" placeholder="ชื่อชีทใหม่"><button class="btn alt sm fit" onclick="W(this,()=>shAdd(this))">＋ สร้างชีท</button></div><button class="btn sm" style="margin-top:10px" onclick="W(this,()=>shSet(this))">บันทึกการเลือกชีท</button><label style="margin-top:14px">ตัวเลือกสถานะเคลมเพิ่มเอง (คั่นด้วย , ) · ระบบดึงจากค่าในชีทให้อัตโนมัติอยู่แล้ว</label><div class="row"><input class="shc" value="${esc((r.claims||[]).join(', '))}" placeholder="เช่น Lotus's, Makro"><button class="btn alt sm fit" onclick="W(this,()=>shCl(this))">บันทึก</button></div>`;
const shRun=async(el,b)=>{const c=el.closest('[data-k]'),r=await adm(b.action,{key:c.dataset.k,...b});if(!r.ok)return toast(r.error);c.querySelector('.shp').innerHTML=shView(c.dataset.k,r);toast('บันทึกแล้ว');if(BR&&CODE&&c.dataset.k==BR)load()};
async function shLoad(el){const c=el.closest('[data-k]'),r=await adm('adminSheets',{key:c.dataset.k});if(!r.ok)return toast(r.error);c.querySelector('.shp').innerHTML=shView(c.dataset.k,r)}
const shDet=el=>shRun(el,{action:'adminSheetDetect'});
const shCl=el=>shRun(el,{action:'adminClaims',claims:el.closest('.shp').querySelector('.shc').value});
const shAdd=el=>shRun(el,{action:'adminSheetAdd',sheet:el.closest('.shp').querySelector('.shn').value});
const shRen=el=>{const to=prompt('ชื่อใหม่ของชีท',el.dataset.n);return to&&to!=el.dataset.n?shRun(el,{action:'adminSheetRename',from:el.dataset.n,to}):0};
const shSet=el=>{const p=el.closest('.shp'),d=p.querySelector('.shd:checked');return shRun(el,{action:'adminSheetSet',tabs:[...p.querySelectorAll('.shs:checked')].map(x=>x.value),db:d?d.value:''})};
async function svBr(el){const c=el.closest('[data-k]'),pin0=c.querySelector('.bc2').value,m=c.querySelector('.bi').value.match(/\/d\/([\w-]+)/);
 const r=await adm('adminSave',{key:c.dataset.k,name:c.querySelector('.bn').value,id:m?m[1]:c.querySelector('.bi').value.trim(),code:c.querySelector('.bc2').value});
 if(!r.ok)return toast(r.error);drawAdm(r.list);
 const cd=document.querySelector('[data-k="'+r.key+'"]');if(cd){const x=await adm('adminSheets',{key:r.key});if(x.ok){cd.querySelector('.shp').innerHTML=shView(r.key,x);cd.scrollIntoView({block:'nearest'})}}
 toast('บันทึกสาขาแล้ว'+(pin0?' · PIN ใหม่ '+pin0+' (จดแจ้งพนักงาน)':' · ตรวจชีทให้อัตโนมัติ ดูตัวอย่างด้านล่าง'),pin0?9000:0)}
async function unlockBr(el){const c=el.closest('[data-k]'),r=await adm('adminUnlock',{key:c.dataset.k});if(!r.ok)return toast(r.error);toast('ปลดล็อกแล้ว ใส่ PIN ได้ใหม่ทันที')}
async function dlBr(el){const c=el.closest('[data-k]');if(!c.dataset.k)return c.remove();if(!await ask({t:'ลบสาขานี้?',b:'ข้อมูลในชีตจะไม่ถูกลบ แต่สาขานี้จะเข้าใช้งานไม่ได้อีก',ok:'ลบสาขา',danger:1}))return;const r=await adm('adminDel',{key:c.dataset.k});if(!r.ok)return toast(r.error);drawAdm(r.list)}
async function admPw(){const r=await adm('adminPw',{newAdmin:$('npw').value});if(!r.ok)return toast(r.error);AD=$('npw').value;$('adm').value=AD;$('npw').value='';toast('เปลี่ยนรหัสแอดมินแล้ว')}

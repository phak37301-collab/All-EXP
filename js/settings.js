/* ============================================================
   js/settings.js — หน้าตั้งค่า · ธีม · ส่งออก · ออกจากระบบ
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
// หน้าตั้งค่า (ค่าเก็บในเครื่องนี้)
const THEMES=[['pink','ชมพู',338,'#ec4899','#f472b6'],['red','แดง',358,'#e11d48','#fb7185'],['orange','ส้ม',22,'#ea580c','#fb923c'],['green','เขียว',148,'#059669','#34d399'],['teal','เขียวมิ้นต์',178,'#0d9488','#2dd4bf'],['ocean','ฟ้าทะเล',202,'#0284c7','#38bdf8'],['blue','น้ำเงิน',224,'#2563eb','#60a5fa'],['violet','ม่วง',262,'#7c3aed','#a78bfa'],['mono','เทา-ดำ',220,'#374151','#9ca3af']];
const qv=v=>typeof v=='string'?"'"+v+"'":v;
const seg=(k,o)=>'<div class="sg">'+o.map(([v,t])=>`<button class="${S[k]===v?'on':''}" onclick="setS('${k}',${qv(v)})">${t}</button>`).join('')+'</div>';
const sw=k=>`<button class="sw ${S[k]?'on':''}" role="switch" aria-checked="${!!S[k]}" onclick="setS('${k}',${!S[k]})"></button>`;
function setS(k,v){S[k]=v;if(k=='theme'||k=='style')S.tset=1;localStorage.setItem('S',JSON.stringify(S));applyTheme();drawAll();drawSet()}
const SR=(t,d,c)=>`<div class="sr"><div><b>${t}</b><div class="mut">${d}</div></div><div>${c}</div></div>`;
function drawSet(){
 const th=THEMES.map(t=>`<button class="${S.theme==t[0]?'on':''}" style="--a:${t[3]};--b:${t[4]}" aria-label="${t[1]}" aria-pressed="${S.theme==t[0]}" onclick="setS('theme','${t[0]}')"><span>${t[1]}</span></button>`).join('');
 const thN=(THEMES.find(t=>t[0]==S.theme)||THEMES[0])[1];
 const vw='<select onchange="setS(\'view\',+this.value)"><option value="-1">ทั้งหมด</option>'+NM().map((n,i)=>`<option value="${i}" ${S.view==i?'selected':''}>${n}</option>`).join('')+'</select>';
 const ti=[0,1,2].map(i=>`<div><label>${['เตือนด่วน ≤','เฝ้าระวัง ≤','ติดตาม ≤'][i]}</label><input id="t${i}" type="number" min="1" value="${TH[i]}" onchange="saveTh()"></div>`).join('');
 const pv=NM().map((n,i)=>`<span class="pill" style="--c:${COL[i]};--t:${TX[i]}">${EM[i]} ${n}</span>`).join(' ');
 $('setb').innerHTML=
 '<div class="card"><h3>👤 บัญชีและสาขา</h3>'+SR('สาขาที่ใช้งาน',esc(BRN||'ยังไม่ได้เลือกสาขา'),'<button class="btn alt sm" onclick="openBr()">เปลี่ยนสาขา</button>')+SR('เปิดชีตของสาขา','ดูหรือแก้ข้อมูลใน Google Sheets','<button class="btn alt sm" onclick="openSheet()">เปิดชีต</button>')+SR('ออกจากสาขานี้','ลบรหัสที่จำไว้ในเครื่องนี้','<button class="btn del sm" onclick="logout()">ออกจากระบบ</button>')+'</div>'+
 '<div class="card"><h3>🎨 การแสดงผล</h3>'+SR('สไตล์หน้าจอ','น่ารัก (พาสเทล) หรือ เท่ (เข้ม) · แตะโลโก้แมวบนหัวเว็บเพื่อสลับเร็ว',seg('style',[['cute','💗 น่ารัก'],['cool','🖤 เท่']]))+SR('ธีมสี','สีหลักของทั้งแอป ใช้ได้กับทั้งแบบน่ารักและแบบเท่ · ตอนนี้: '+thN,'')+`<div class="th">${th}</div>`+SR('รูปแบบปี','แสดงในรายการและรายงาน',seg('be',[[0,'ค.ศ.'],[1,'พ.ศ.']]))+'</div>'+
 `<div class="card"><h3>🚦 เกณฑ์สถานะสี (วัน)</h3><div class="row">${ti}</div><div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${pv}</div></div>`+
 '<div class="card"><h3>▣ การสแกน</h3>'+SR('เสียงบี๊บ','เมื่ออ่านบาร์โค้ดได้',sw('beep'))+SR('สแกนต่อเนื่อง','หลังเข้าคิวจากการสแกน จะเปิดกล้องสแกนชิ้นต่อไปให้ (รอ 2 วิ · แตะที่อื่นเพื่อยกเลิกได้)',sw('autoScan'))+SR('สั่นเมื่อสแกนติด','เฉพาะมือถือที่รองรับ',sw('vib'))+SR('โหมดสแกนเริ่มต้น','กดสแกนแล้วเริ่มที่โหมดไหน',seg('scanMode',[['auto','ตามหน้า'],['add','เพิ่ม'],['find','ค้นหา']]))+SR('ซูมกล้องเริ่มต้น','ถ้ากล้องรองรับ',seg('zoom',[[1,'1x'],[2,'2x'],[3,'3x'],[5,'5x']]))+'</div>'+
 '<div class="card"><h3>📝 การบันทึกสินค้า</h3>'+SR('เมื่อมีล็อตวันหมดอายุเดียวกันอยู่แล้ว','บาร์โค้ดและวันที่ตรงกัน',seg('dup',[['ask','ถามทุกครั้ง'],['merge','บวกจำนวน'],['new','แถวใหม่']]))+'</div>'+
 '<div class="card"><h3>🛠 ข้อมูลและระบบ</h3>'+SR('สำรองข้อมูลทั้งหมด','ดาวน์โหลดทุกล็อตเป็น CSV','<button class="btn alt sm" onclick="csvAll()">ดาวน์โหลด</button>')+SR('ตรวจการเชื่อมต่อ','ทดสอบการติดต่อ Apps Script','<button class="btn alt sm" onclick="W(this,ping)">ทดสอบ</button>')+SR('คืนค่าตั้งต้น','ล้างค่าตั้งทั้งหมดของเครื่องนี้','<button class="btn del sm" onclick="resetS()">คืนค่า</button>')+'</div>'}
const inApp=()=>/Line|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
function out(b,n){ // ดาวน์โหลดไฟล์; ในแอปแชท/มือถือที่ดาวน์โหลดไม่ได้ ใช้ปุ่มแชร์ของเครื่องแทน
 try{const f=new File([b],n,{type:b.type});if(inApp()&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:n}).catch(()=>{});return}}catch(e){}
 const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},4000);
 if(inApp())toast('ถ้าไม่มีไฟล์ดาวน์โหลด ให้เปิดลิงก์ด้วย Chrome/Safari แล้วลองอีกครั้ง',5000)}
const bcx=b=>'="'+b+'"'; // กัน Excel แปลงบาร์โค้ดเป็น 8.85E+12
const csvBlob=r=>new Blob(['\ufeff'+r.map(x=>x.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv'});
function dl(r,nm){out(csvBlob(r),nm+new Date().toISOString().slice(0,10)+'.csv')}
function csvAll(){if(!D.entries.length)return toast('ยังไม่มีข้อมูล');dl([['บาร์โค้ด','ชื่อสินค้า','จำนวน','วันหมดอายุ','เหลือ(วัน)']].concat(D.entries.map(e=>{const d=days(e.due);return[bcx(e.barcode),e.item||D.db[e.barcode]||'',e.qty,fd(e.due),isNaN(d)?'':d]})),'สำรองสต็อก_')}
async function ping(){const t=performance.now(),r=await post({action:'branches'});toast(r.ok?'เชื่อมต่อปกติ · '+Math.round(performance.now()-t)+' ms':'ระบบตอบกลับผิดปกติ')}
function openSheet(){D.url?window.open(D.url,'_blank'):toast('ยังไม่มีลิงก์ชีต ให้เข้าสาขาก่อน')}
function logout(){CODE=BR=BRN='';['code','br','brn'].forEach(k=>localStorage.removeItem(k));D={entries:[],db:{}};loaded=0;drawAll();drawSet();openBr()}
async function resetS(){if(await ask({t:'คืนค่าตั้งต้น?',b:'ล้างค่าตั้งทั้งหมดของเครื่องนี้ (ธีม เกณฑ์สี การสแกน)',ok:'คืนค่า',danger:1})){['S','th'].forEach(k=>localStorage.removeItem(k));location.reload()}}
// ตั้งค่า
function saveTh(){const t=[0,1,2].map(i=>+$('t'+i).value);if(!(t[0]>0&&t[1]>t[0]&&t[2]>t[1]))return toast('ต้องเรียงจากน้อยไปมาก เช่น 7 / 30 / 60');TH=t;localStorage.setItem('th',JSON.stringify(t));drawAll();drawSet();toast('บันทึกเกณฑ์แล้ว')}

/* ============================================================
   js/list.js — โหลดข้อมูล (load/drawAll) · หน้าสถิติ/หน้าแรก · หน้ารายการ · แถบสรุป
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
async function load(first){if(!loaded)document.body.classList.add('ldg');try{let w=WSEQ,r=await api({action:'list'});for(let k=0;k<2&&w!==WSEQ;k++){w=WSEQ;r=await api({action:'list',_q:1})}D=r;loaded=1;drawAll();if(first)autoAlert()}catch(e){toast(e.message)}finally{document.body.classList.remove('ldg')}}
function drawAll(){if(D.h&&D.h!==POLLH){POLLH=D.h;LFULL=Date.now()}buildCL();const n=BRN||'เลือกสาขา',m=n.match(/[A-Za-z]+\d+|[A-Za-z0-9]{2,}/g);
 document.querySelectorAll('.brl').forEach(e=>e.textContent=n);$('lgb').textContent=m?m[m.length-1].slice(0,4):[...n].slice(0,3).join('');
 drawFb();drawAdd();drawQ();drawTop();drawHome();drawList();drawRep();drawExtra();lookup()}
function drawTop(){
 const E=(D&&D.entries)||[],ur=E.filter(e=>e.due&&days(e.due)<=TH[0]).length,nr=E.filter(e=>e.due&&days(e.due)<=TH[1]).length,ex=E.filter(e=>e.due&&days(e.due)<0).length,pc=E.reduce((a,e)=>a+(+e.qty||0),0),h=new Date().getHours();
 try{$('atDate').textContent=new Date().toLocaleDateString('th-TH'+(S.be?'':'-u-ca-gregory'),{weekday:'long',day:'numeric',month:'short',year:'numeric'})}catch(e){}
 $('atHi').textContent=h<11?'สวัสดีตอนเช้า ☀️':h<17?'สวัสดีตอนบ่าย 🌤️':h<20?'สวัสดีตอนเย็น 🌇':'สวัสดีตอนค่ำ 🌙';
 $('atChips').innerHTML=loaded?`<button class="atC u" title="ต้องจัดการด่วน" onclick="jumpList('urg')">🚨<b>${ur}</b><i>ด่วน</i></button><button class="atC w" title="ใกล้หมดอายุ" onclick="jumpList('near')">⏳<b>${nr}</b><i>ใกล้หมด</i></button><button class="atC x" title="หมดอายุแล้ว" onclick="jumpList('exp')">⛔<b>${ex}</b><i>หมดแล้ว</i></button><button class="atC" title="ล็อตทั้งหมด" onclick="jumpList('all')">📦<b>${E.length}</b><i>ล็อต</i></button><button class="atC" title="ดูสถิติ" onclick="go('stat')">🧮<b>${pc.toLocaleString('th-TH')}</b><i>ชิ้น</i></button>`:'<span class="atC"><i>กำลังรอข้อมูลสาขา…</i></span>'}
const cm=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')};
const monthLbl=k=>{const[y,m]=k.split('-');return new Date(+y,+m-1,1).toLocaleDateString('th-TH'+(S.be?'':'-u-ca-gregory'),{month:'long',year:'numeric'})};
const tabName=t=>t=='urg'?'ด่วน ≤'+TH[0]+' วัน':t=='near'?'ใกล้หมด ≤'+TH[1]+' วัน':/^L\d$/.test(t)?NM()[+t[1]]:/^D\d$/.test(t)?(+t[1]?'อีก '+t[1]+' วัน':'หมดอายุวันนี้'):t=='M<'?'เลยกำหนดก่อนเดือนนี้':/^M\d/.test(t)?'เดือน '+monthLbl(t.slice(1)):'ตัวกรอง';
function jumpList(t){TAB2=t;$('q').value='';go('list');drawList()}
function openItem(b){SELB=b;TAB2='all';$('q').value='';go('list');drawList();if(!wide())$('dt').showModal()}
function drawHome(){
 const E=D.entries,sum=a=>a.reduce((s,e)=>s+e.qty,0),d=e=>days(e.due),n0=x=>x.toLocaleString('th-TH');
 const ur=E.filter(e=>d(e)<=TH[0]),nr=E.filter(e=>d(e)<=TH[1]),ex=E.filter(e=>d(e)<0);
 $('kp2').innerHTML=[['urg','🚨','#f06a6c','ต้องจัดการด่วน','ภายใน '+TH[0]+' วัน',ur],['near','⏳','#ee7b11','ใกล้หมดอายุ','ภายใน '+TH[1]+' วัน',nr],['exp','⛔','#2732c2','หมดอายุแล้ว','ต้องตัดเบิก',ex],['all','📦','var(--ac)','ทั้งหมด','ทุกล็อตในสาขา',E]].map(([t,ic,c,n,s,a])=>`<button class="kt" style="--c:${c}" onclick="jumpList('${t}')"><i>${ic}</i><span>${n}<small>${s}</small></span><b>${n0(a.length)}</b><em>ล็อต · ${n0(sum(a))} ชิ้น ›</em></button>`).join('');
 const c=[0,0,0,0,0,0],q=[0,0,0,0,0,0];E.forEach(e=>{const l=lv(d(e));c[l]++;q[l]+=e.qty});const tot=E.length||1;
 $('stBar').innerHTML=c.map((n,i)=>n?`<button style="flex:${n};background:${COL[i]}" onclick="jumpList('L${i}')" title="${NM()[i]}: ${n} ล็อต" aria-label="${NM()[i]}"></button>`:'').join('')||'<i class="stE">ยังไม่มีข้อมูล</i>';
 $('stLg').innerHTML=NM().map((n,i)=>`<button class="stl ${c[i]?'':'z'}" style="--c:${COL[i]}" onclick="jumpList('L${i}')"><span class="stn"><i class="dot"></i>${n}</span><b>${c[i]}<u>ล็อต</u></b><small>${n0(q[i])} ชิ้น</small></button>`).join('');
 const now=new Date(),M=[{k:'<',n:'เลยกำหนด',v:0,red:1}].concat([...Array(6)].map((_,i)=>{const dt=new Date(now.getFullYear(),now.getMonth()+i,1);return{k:dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0'),n:dt.toLocaleDateString('th-TH',{month:'short'}),v:0}})),cur=M[1].k;
 E.forEach(e=>{if(!e.due)return;const k=e.due.slice(0,7),m=k<cur?M[0]:M.find(x=>x.k==k);if(m)m.v+=e.qty});
 const mx=Math.max(1,...M.map(m=>m.v));
 $('bars').innerHTML=M.map((m,i)=>`<button class="mb" onclick="jumpList('M${m.k}')" ${m.v?'':'disabled'}><small>${m.v?n0(m.v):''}</small><div><i style="--i:${i};height:${Math.max(m.v/mx*100,m.v?4:1)}%;background:${m.red?'linear-gradient(180deg,#ff8a80,#e53935)':'linear-gradient(180deg,var(--ac2),var(--ac))'}"></i></div><em>${m.n}</em></button>`).join('');
 $('topl').innerHTML=[...E].filter(e=>e.due).sort(byDue).slice(0,8).map(e=>{const k=d(e);return `<button class="ti" onclick="openItem('${esc(e.barcode)}')"><div class="td2" style="--c:${dc(k)}">${k<0?'-'+(-k):k}<small>วัน</small></div><div class="tn"><b>${esc(e.item||D.db[e.barcode]||e.barcode)}</b><small>${fd(e.due)}${tabs().length>1?' · '+esc(e.tab):''}</small></div>${(e.claim&&e.claim!='-')?clPill(e.claim):''}<div class="tq"><b>${e.qty}</b><small>ชิ้น</small></div><em>›</em></button>`}).join('')||'<div class="mut" style="padding:20px;text-align:center">ยังไม่มีข้อมูล</div>'}
const dc=d=>isNaN(d)?'#9aa1ad':d<0?'#2732c2':d==0?'#ea3033':d<=TH[0]?'#f06a6c':d<=TH[1]?'#ee7b11':d<=TH[2]?'#f2ef0c':'#00a655';
const BK=[[d=>d<0,'หมดอายุแล้ว'],[d=>d==0,'วันนี้'],[d=>d==1,'พรุ่งนี้'],[d=>d<=5,'อีก 2–5 วัน'],[d=>d<=10,'อีก 6–10 วัน'],[d=>d<=30,'อีก 11–30 วัน'],[d=>d<=90,'อีก 31–90 วัน'],[d=>true,'มากกว่า 90 วัน']],NMB=BK.map(x=>x[1]).concat('ไม่ระบุวันที่');
const TABS=[['all','ทั้งหมด'],['exp','หมดแล้ว'],['0','วันนี้'],['7','7 วัน'],['30','30 วัน'],['90','90 วัน'],['cl','สินค้าเคลม']];
let TAB2='all',SELB='',GP=[];
const wide=()=>matchMedia('(min-width:1000px)').matches,byDue=(a,b)=>(a.due||'9')<(b.due||'9')?-1:1;
function tabOk(t,e){const d=days(e.due);return t=='all'||(t=='exp'?d<0:t=='0'?d==0:t=='cl'?!!e.claim&&e.claim!='-'&&!/ไม่/.test(e.claim):t=='urg'?d<=TH[0]:t=='near'?d<=TH[1]:/^L\d$/.test(t)?lv(d)==+t[1]:/^D\d$/.test(t)?d==+t[1]:t=='M<'?!!e.due&&e.due.slice(0,7)<cm():/^M\d/.test(t)?(e.due||'').slice(0,7)==t.slice(1):d>=0&&d<=+t)}
function drawList(){
 const E=D.entries,tot=E.reduce((a,e)=>a+e.qty,0),urg=E.filter(e=>days(e.due)<=TH[0]).length;
 $('lsub').textContent=new Set(E.map(e=>e.barcode)).size+' รายการ, รวม '+tot+' ชิ้น'+(loaded?' · เชื่อมต่อ Google Sheets แล้ว':'');
 document.querySelectorAll('.bn').forEach(b=>{b.textContent=urg;b.style.display=urg?'':'none'});
 const cdl=i=>{const d=new Date();d.setDate(d.getDate()+i);const w=i?d.toLocaleDateString('th-TH',{weekday:'long'}).replace('วัน',''):'วันนี้';return `<b>${w}</b><span>${d.toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'})}</span>`};
 const c=[...Array(9)].map((_,i)=>E.filter(e=>days(e.due)==i).reduce((a,e)=>a+e.qty,0)),mx=Math.max(1,...c);
 $('c8t').textContent='รวม '+c.reduce((a,b)=>a+b,0)+' ชิ้น';
 $('c8').innerHTML=c.map((v,i)=>`<button class="cb" ${v?`onclick="jumpList('D${i}')"`:'disabled'}><small>${v}</small><i style="height:${v?Math.max(8,v/mx*96):3}px;background:${v?dc(i):'#d9dde3'}"></i><em class="cd">${cdl(i)}</em></button>`).join('');
 $('tabs').innerHTML=TABS.map(([k,n])=>`<button class="tab ${TAB2==k?'on':''}" onclick="TAB2='${k}';drawList()">${n}</button>`).join('')+(TABS.some(x=>x[0]==TAB2)?'':`<button class="tab on" onclick="TAB2='all';drawList()">${tabName(TAB2)} ✕</button>`);
 const q=$('q').value.toLowerCase(),m={};
 E.filter(e=>tabOk(TAB2,e)&&okF(e)&&((e.item||D.db[e.barcode]||'')+e.barcode).toLowerCase().includes(q)).forEach(e=>(m[e.barcode]=m[e.barcode]||{b:e.barcode,n:e.item||D.db[e.barcode]||e.barcode,l:[]}).l.push(e));
 GP=Object.values(m).map(p=>{p.l.sort(byDue);p.d=days(p.l[0].due);p.q=p.l.reduce((a,e)=>a+e.qty,0);p.fq=p.l.filter(e=>e.due==p.l[0].due).reduce((a,e)=>a+e.qty,0);p.k=isNaN(p.d)?8:BK.findIndex(x=>x[0](p.d));return p}).sort((x,y)=>x.k-y.k||x.d-y.d||x.n.localeCompare(y.n));
 const n={};GP.forEach(p=>n[p.k]=(n[p.k]||0)+1);let last=-1,h='';
 GP.forEach((p,i)=>{if(p.k!=last){last=p.k;h+=`<div class="grp" style="--c:${dc(p.d)}"><b>${NMB[p.k]}</b><span>${n[p.k]} รายการ</span></div>`}
  const cls=[...new Set(p.l.map(e=>e.claim).filter(x=>x&&x!='-'))];
  h+=`<button class="rw ${SELB==p.b?'on':''}${p.q!=p.fq?' mx':''}" style="--c:${dc(p.d)}" onclick="pickP(${i})"><div class="dn${String(p.d).length>3?' d4':String(p.d).length==3?' d3':''}" style="--c:${dc(p.d)}">${isNaN(p.d)?'–':p.d}<small>วัน</small></div><div class="nm2"><b>${esc(p.n)}</b><small><span class="bcx">${esc(p.b)} · </span>${p.l.length} ล็อต${p.q!=p.fq?' · รวม '+p.q+' ชิ้น':''}</small>${dch(p)}${cls.length?'<div class="mcs">'+cls.map(x=>clPill(x)).join('')+'</div>':''}</div><div class="bar2"><i style="width:${isNaN(p.d)?0:Math.max(4,Math.min(Math.max(p.d,0),30)/30*100)}%;background:${dc(p.d)}"></i></div><div class="dt2">${fd(p.l[0].due)}</div><div class="qt"><b>${p.fq}</b><small>ชิ้น</small></div></button>`});
 $('lst').innerHTML=h||`<div class="mut" style="padding:36px 0;text-align:center"><div style="font-size:48px;line-height:1.2">🐱</div>${!loaded?(BR?'กำลังโหลดข้อมูล…':'เลือกสาขาเพื่อเริ่มใช้งาน'):'ไม่พบรายการ'}</div>`;drawDetail()}
function dch(p){ // แยกยอดตามวันหมดอายุ: โชว์ทุกวันในแถวเดียว เลื่อนซ้าย-ขวาดูได้ (มือถือปัดนิ้ว · คอมใช้ล้อเมาส์) ไม่ต้องกดเข้าไปดูทุกครั้ง
 const g={};p.l.forEach(e=>{const k=e.due||'';g[k]=(g[k]||0)+e.qty});const ks=Object.keys(g).sort();if(ks.length<2)return'';
 const n=12,sd=k=>{if(!k)return'ไม่ระบุ';const f=fd(k);return f.slice(0,5)+'/'+f.slice(-2)};
 return `<div class="dcs">${ks.slice(0,n).map((k,i)=>`<span class="dcp${i?'':' f'}" style="--c:${dc(days(k))}"><i></i>${sd(k)}<em>${g[k]}</em></span>`).join('')}${ks.length>n?`<span class="dcp more">+${ks.length-n}</span>`:''}</div>`}
function pickP(i){SELB=GP[i].b;drawList();if(!wide())$('dt').showModal()}
const alRefresh=()=>{if($('al').open)bellTap()}; // วาดรายการในหน้าต่างแจ้งเตือนใหม่เฉพาะตอนมันเปิดอยู่ ไม่เปิดเด้งขึ้นมาเอง
let AL=[],ALBACK=0,ALM=0,ALS=new Set(),ALSUB='',ALBZ=0;
const lc=(n,sub,right,ph,act)=>`<div class="lc" style="--c:${(ph.match(/--c:([^">;]+)/)||[])[1]||'#ddd'}"><div class="t"><b>${esc(n)}</b><span class="mut">${sub}</span><div>${ph}</div></div><div class="r"><b>${right}</b>${act||''}</div></div>`;
function cnt(id,to){const el=$(id);if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=to;return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}
function drawExtra(){
 const E0=D.entries,ex=E0.filter(e=>e.due&&days(e.due)<=0),u7=E0.filter(e=>e.due&&days(e.due)>0&&days(e.due)<=TH[0]),hot=ex.length+u7.length;
 $('bn').classList.toggle('hot',hot>0);$('bnA').textContent=!BR||!E0.length?'📦':hot?'🚨':'✅';
 $('bn1').textContent=!BR?'เลือกสาขาเพื่อเริ่มใช้งาน':!E0.length?'ยังไม่มีข้อมูลในสาขานี้':hot?'มี '+hot+' ล็อตที่ต้องจัดการด่วน':'สต็อกปกติดี ไม่มีของหมดอายุเร่งด่วน';
 $('bn2').textContent=E0.length?(hot?'หมดอายุแล้ว '+ex.length+' ล็อต · หมดภายใน '+TH[0]+' วัน '+u7.length+' ล็อต':'ติดตามต่อได้ในหน้ารายการ (ล็อตทั้งหมด '+E0.length+')'):'กดสแกนหรือเพิ่มสินค้าเพื่อเริ่มต้น';
 RG=group(+$('f2').value);$('tbc').innerHTML=RG.map((e,i)=>{const k=days(e.due);return `<button type="button" class="rcd ${RSEL.has(e.k)?'sel':''}" style="--c:${COL[lv(k)]}" onclick="rTog(${i})"><span class="rck">${RSEL.has(e.k)?'✓':''}</span><span class="rcb2"><b>${esc(e.item)}</b><small>${esc(e.barcode)} · ${fd(e.due)}</small><span>${pill(k)}${clPill(e.claim)}</span></span><span class="rcq"><b>${e.qty}</b><small>ชิ้น</small></span></button>`}).join('')}

/* ชิปวันหมดอายุในการ์ดรายการ: เลื่อนซ้าย-ขวาด้วยล้อเมาส์บนคอม (มือถือปัดนิ้วได้อยู่แล้ว) */
document.addEventListener('wheel',e=>{const s=e.target.closest&&e.target.closest('.dcs');if(!s)return;const mx=s.scrollWidth-s.clientWidth;if(mx<=1||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
 if((e.deltaY>0&&s.scrollLeft<mx-1)||(e.deltaY<0&&s.scrollLeft>0)){s.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});

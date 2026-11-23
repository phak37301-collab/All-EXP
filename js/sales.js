/* ============================================================
   js/sales.js — ยอดขาย & เทียบ SAP
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
/* ===== ยอดขาย & เทียบ SAP ===== */
(function(){
const SX=window.SX={mc:{},rf:'',rt:'',rday:'',rr:null,rbusy:0,tab:'imp',mode:'day',month:'',day:'',list:null,sap:null,cf:'bad',q:'',hq:'',plan:null,rows:null,deduct:true,done:null,sapRows:null,sapSkip:0,sapMeta:null,cmp:[],br:'',items:null,sel:{},pf:'all',pq:'',fname:'',loading:0,pdes:{},pl:[],led:null,nf:'all',nq:'',ns:'name',lf:'all',lq:'',lm:80};
const r3=x=>Math.round((+x||0)*1000)/1000,nf=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:2}),mny=n=>'฿'+nf(n),ds=s=>s?fd(s):'-',pad=n=>('0'+n).slice(-2);
const jp=s=>{try{return s?JSON.parse(s):[]}catch(e){return[]}};
const mLabel=m=>{const p=m.split('-'),n=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];return n[+p[1]-1]+' '+(S.be?+p[0]+543:p[0])};

/* ---------- อ่านไฟล์ ---------- */
function csvParse(t){t=t.replace(/^\uFEFF/,'');const R=[];let r=[],c='',q=0;
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=0}else c+=ch}
  else if(ch=='"')q=1;else if(ch==','){r.push(c);c=''}
  else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;r.push(c);c='';R.push(r);r=[]}else c+=ch}
 if(c!==''||r.length){r.push(c);R.push(r)}return R}
function thDate(s){const m=String(s||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(!m)return'';let y=+m[3];if(y>2400)y-=543;return y+'-'+pad(m[2])+'-'+pad(m[1])}
function parseSales(text){const R=csvParse(text),h=R.findIndex(r=>String(r[0]).trim().toUpperCase()=='SKU');
 if(h<0)throw new Error('ไม่ใช่ไฟล์ยอดขาย (ไม่พบหัวตาราง SKU)');
 const H=R[h].map(x=>String(x).trim()),ix=n=>H.indexOf(n),iS=ix('SKU'),iT=ix('Title'),iTy=ix('Type'),iSt=ix('Station'),iD=ix('Date'),iQ=ix('Qty'),iP=ix('PPU'),iTo=ix('Total');
 if([iS,iD,iQ].some(i=>i<0))throw new Error('ไฟล์ขาดคอลัมน์ SKU / Date / Qty');
 const out=[];
 R.slice(h+1).forEach(r=>{const b=String(r[iS]||'').trim(),q=parseFloat(r[iQ]),d=thDate(r[iD]);
  if(!/^\S{4,}$/.test(b)||!isFinite(q)||!d)return;if(iTy>=0&&r[iTy]&&!/item/i.test(r[iTy]))return;
  out.push({date:d,barcode:b,name:String(r[iT]||'').trim(),qty:q,ppu:parseFloat(r[iP])||0,total:parseFloat(r[iTo])||0,station:iSt>=0?String(r[iSt]||'').trim():''})});
 if(!out.length)throw new Error('ไม่พบรายการขายในไฟล์');return out}
function sapFromRows(R){const h=R.findIndex(r=>r.some(c=>/^barcode/i.test(String(c).trim())));
 if(h<0)throw new Error('ไม่พบคอลัมน์ Barcode ในไฟล์ SAP');
 const H=R[h].map(x=>String(x).trim()),iB=H.findIndex(x=>/^barcode/i.test(x)),iM=H.indexOf('Material'),iN=H.indexOf('Material description'),iG=H.indexOf('Material Group Description');
 let iQ=H.indexOf('Base Unit');iQ=(iQ>=0&&/^unrestr/i.test(H[iQ+1]||''))?iQ+1:H.map((x,i)=>/^unrestr/i.test(x)?i:-1).filter(i=>i>=0).pop();
 if(iQ==null||iQ<0)throw new Error('ไม่พบคอลัมน์ยอดคงเหลือ (Unrestr.) ในไฟล์ SAP');
 const rows=[];let skip=0,sci=0;
 R.slice(h+1).forEach(r=>{const b=String(r[iB]==null?'':r[iB]).trim();if(!b){if(String(r[iM]||'').trim())skip++;return}
  if(/e\+/i.test(b))sci++;
  rows.push({barcode:b,material:iM>=0?String(r[iM]||'').trim():'',name:iN>=0?String(r[iN]||'').trim():'',group:iG>=0?String(r[iG]||'').trim():'',qty:parseFloat(String(r[iQ]||'0').replace(/,/g,''))||0})});
 if(!rows.length)throw new Error('ไม่พบรายการสินค้าในไฟล์ SAP');
 if(sci)throw new Error('บาร์โค้ดในไฟล์ถูกแปลงเป็นเลขวิทยาศาสตร์ (E+) กรุณา export ใหม่ให้บาร์โค้ดเป็นข้อความ');
 return{rows,skip}}
function loadX(){return window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(new Error('โหลดตัวอ่าน Excel ไม่สำเร็จ (ต้องต่ออินเทอร์เน็ต) · หรือบันทึกไฟล์ SAP เป็น .csv แล้วเลือกใหม่'));document.head.appendChild(s)})}
async function readSap(f){let R;
 if(/\.csv$/i.test(f.name))R=csvParse(await f.text());
 else{await loadX();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''})}
 return sapFromRows(R)}
function exportInfo(f){const m=f.name.match(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?/);let y,mo,d,h,mi;
 if(m&&+m[1]>2000&&+m[1]<2100&&+m[2]<13&&+m[3]<32&&+m[4]<24){[y,mo,d,h,mi]=[+m[1],+m[2],+m[3],+m[4],+m[5]]}
 else{const t=new Date(f.lastModified||Date.now());[y,mo,d,h,mi]=[t.getFullYear(),t.getMonth()+1,t.getDate(),t.getHours(),t.getMinutes()]}
 const day=new Date(y,mo-1,d);if(h<6)day.setDate(day.getDate()-1); // ส่งออกตอนเช้ามืด = ยังไม่รวมยอดขายของวันนี้
 return{exportAt:y+'-'+pad(mo)+'-'+pad(d)+' '+pad(h)+':'+pad(mi),asOf:day.getFullYear()+'-'+pad(day.getMonth()+1)+'-'+pad(day.getDate())}}

/* ---------- โครงหน้า ---------- */
function tabsH(){return[['imp','📥 นำเข้า'],['his','📅 ประวัติขาย'],['net','📦 ยอดสุทธิ'],['cmp','📊 สรุป & เทียบ SAP']].map(([k,t])=>`<button class="tab ${SX.tab==k?'on':''}" onclick="sxTab('${k}')">${t}</button>`).join('')}
/* ---------- แถบสถานะ: ตอนนี้อยู่ขั้นไหน · ต้องทำอะไรต่อ ---------- */
function flowStat(){const L=SX.list,S0=SX.sap,b=L&&L.batches&&L.batches[0],has=!!(S0&&S0.meta),pl=S0?pendList():[],pu=r3(pl.reduce((a,x)=>a+x.p,0));
 let ok=0,bad=0;if(has){const A=cmpData();ok=A.filter(x=>x.c=='ok').length;bad=A.filter(x=>x.c=='hi'||x.c=='lo').length}
 return{L,S0,b,has,pl,pu,ok,bad,tr:ok+bad}}
function flowH(){const f=flowStat(),T=SX.tab;
 const st=(n,t,s,c,fn,on)=>`<button class="fws ${c} ${on?'on':''}" onclick="${fn}"><i>${c=='done'?'✓':n}</i><span><b>${t}</b><small>${s}</small></span></button>`;
 const s1=!f.L?st(1,'นำเข้ายอดขาย','กำลังโหลด…','todo',"sxTab('imp')",T=='imp'):f.b?st(1,'นำเข้ายอดขาย',`ล่าสุด ${ds(f.b.to)} · ${f.b.n} รายการ`,'done',"sxTab('imp')",T=='imp'):st(1,'นำเข้ายอดขาย','ยังไม่เคยนำเข้า','todo',"sxTab('imp')",T=='imp');
 const s2=!f.S0?st(2,'ตัดสต็อก','กำลังโหลด…','todo',"sxTab('cmp')",T=='cmp'):f.pl.length?st(2,'ตัดสต็อก',`⏳ รอตัด ${f.pl.length} รายการ`,'warn',"sxTab('cmp')",T=='cmp'):st(2,'ตัดสต็อก','ไม่มีรายการรอตัด','done',"sxTab('cmp')",T=='cmp');
 const s3=!f.S0?st(3,'เทียบ SAP','กำลังโหลด…','todo',"sxTab('cmp')",0):!f.has?st(3,'เทียบ SAP','ยังไม่มียอด SAP','todo',"sxTab('imp')",0):f.bad?st(3,'เทียบ SAP',`ไม่ตรง ${f.bad} · ตรง ${f.tr?Math.round(f.ok/f.tr*100):0}%`,'bad',"SX.cf='bad';sxTab('cmp')",0):st(3,'เทียบ SAP','ตรงทุกรายการ','done',"sxTab('cmp')",0);
 const ban=(k,ic,t,s,bt,fn)=>`<div class="fwb ${k}"><span class="fwi">${ic}</span><div><b>${t}</b><small>${s}</small></div>${bt?`<button class="btn mini" onclick="${fn}">${bt}</button>`:''}</div>`;
 let nx='';
 if(f.L&&f.S0){
  if(!f.has)nx=ban('info','🧾','ยังไม่มียอด SAP ของสาขานี้','อัปโหลดไฟล์ SAP เพื่อเทียบกับสต็อกในเว็บ','ไปอัปโหลด',"sxTab('imp')");
  else if(f.pl.length)nx=ban('warn','⏳',`ต้องทำต่อ: ตัดสต็อก ${f.pl.length} รายการ (${nf(f.pu)} ชิ้น)`,'บันทึกยอดขายแล้วแต่ยังไม่หักสต็อกในเว็บ · เทียบ SAP ได้เลยโดยระบบหักยอดรอตัดให้แล้ว','ไปตัดสต็อก',"sxTab('cmp')");
  else if(f.bad)nx=ban('bad','⚠️',`ยังไม่ตรงกับ SAP ${f.bad} รายการ`,`ตรงแล้ว ${f.tr?Math.round(f.ok/f.tr*100):0}% · ดูรายการที่ต่างมากสุดแล้วกด “ปรับ”`,'ดูรายการ',"SX.cf='bad';sxTab('cmp')");
  else nx=ban('ok','✅','เรียบร้อย ไม่มีอะไรค้าง','ไม่มียอดรอตัด และตรงกับ SAP ทุกรายการ','','')}
 return `<div class="fwrap"><div class="fws3">${s1}${s2}${s3}</div>${nx}</div>`}
function draw(){const a=$('sxTabs'),b=$('sxBody');if(!a)return;a.innerHTML=tabsH();
 b.innerHTML=flowH()+(SX.tab=='imp'?impH():SX.tab=='his'?hisH():SX.tab=='net'?netH():cmpH())}
window.sxOpen=()=>{if(SX.br!=BR){Object.assign(SX,{mc:{},rr:null,rbusy:0,rday:'',br:BR,list:null,sap:null,plan:null,rows:null,done:null,sapRows:null,month:'',day:'',items:null,sel:{},pdes:{},pq:'',pf:'all',loading:0,led:null,nq:'',lq:'',lm:80})}sxTab(SX.tab)};
window.sxTab=async k=>{SX.tab=k;draw();
 try{if(k=='his')await loadHis(SX.month);else if(k=='cmp')await loadSap();else if(k=='net')await Promise.all([loadSap(),loadLedger()]);else{await Promise.all([loadHis(SX.month,1),loadSap(1)])}}catch(e){toast(e.message)}
 if(SX.tab==k)draw();
 try{if(k=='his'&&!SX.sap)await loadSap(1);else if((k=='cmp'||k=='net')&&!SX.list)await loadHis(SX.month,1)}catch(e){}
 if(SX.tab==k)draw()}
async function loadHis(m,q){const r=await api(q?{action:'salesList',month:m||'',_q:1}:{action:'salesList',month:m||''});SX.list=r;SX.month=r.month;SX.mc[r.month]=r.rows;
 const ds2=[...new Set(r.rows.map(a=>a[0]))].sort();if(!SX.day||SX.day.slice(0,7)!=r.month||ds2.indexOf(SX.day)<0)SX.day=ds2[ds2.length-1]||''}
async function loadSap(q){SX.sap=await api(q?{action:'sapGet',_q:1}:{action:'sapGet'})}

/* ---------- 1) นำเข้า ---------- */
const IC_UP='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>';
function dz(id,acc,fn,t,h){return `<label class="sxdz" ondragover="event.preventDefault();this.classList.add('ov')" ondragleave="this.classList.remove('ov')" ondrop="sxDrop(event,this)"><input type="file" id="${id}" accept="${acc}" onchange="${fn}(this)"><span class="sxdi">${IC_UP}</span><span class="sxdt"><b>${t}</b><small>${h}</small></span><span class="sxdb">เลือกไฟล์</span></label>`}
window.sxDrop=(e,el)=>{e.preventDefault();el.classList.remove('ov');const f=e.dataTransfer&&e.dataTransfer.files;if(!f||!f.length)return;const i=el.querySelector('input');try{i.files=f}catch(x){return}i.dispatchEvent(new Event('change'))};
const skey=x=>x.d+'|'+x.b;
const webQ=b=>r3(D.entries.filter(e=>e.barcode==b).reduce((a,e)=>a+e.qty,0));
function stOf(x){const w=webQ(x.b);return !x.tracked&&!w?{k:'out',w}:w<=0?{k:'none',w}:w<x.q?{k:'low',w}:{k:'ok',w}}
const pfOk=(x,f)=>{if(f=='all')return true;const k=stOf(x).k;return f=='web'?(k=='ok'||k=='low'):(k=='out'||k=='none')};
const stChip=x=>{const t=stOf(x);return t.k=='out'?'<span class="sxc z">🧦 ไม่อยู่ในเว็บ</span>':t.k=='none'?'<span class="sxc z">🏁 ไม่มีสต็อกในเว็บ</span>':t.k=='low'?`<span class="sxc w">⚠️ เว็บมี ${nf(t.w)} · ขาย ${nf(x.q)} (ไม่พอ)</span>`:`<span class="sxc ok">เว็บมี ${nf(t.w)}</span>`};
function impH(){const m=SX.sap&&SX.sap.meta;
 return `<div class="sxcols"><div class="card"><h3>📥 1) ยอดขายรายวัน <small class="mut">(ไฟล์ DailySale .csv)</small></h3>
 <div class="mut" style="margin-bottom:12px">เลือกไฟล์ → ระบบสรุปให้ดูและให้ติ๊ก<b>เลือกรายการ</b>ที่จะบันทึก · <b>ยังไม่ตัดสต็อก</b> ไปตัดหรือปรับต่อที่แท็บ “สรุป &amp; เทียบ SAP” · นำเข้าไฟล์เดิมซ้ำได้ ไม่บันทึกซ้ำ</div>
 ${dz('sxF','.csv,text/csv','sxPickSales','ลากไฟล์ยอดขายมาวาง หรือแตะเพื่อเลือก','DailySale .csv')}<div id="sxPlan">${planH()}</div></div>
 <div class="card"><h3>🧾 2) ยอดสต็อก SAP <small class="mut">(ไฟล์ EXPORT .xlsx)</small></h3>
 <div class="mut" style="margin-bottom:12px">${m?`ล่าสุด: ${esc(m.file||'-')} · ${m.n} รายการ<br>ส่งออก ${esc(m.exportAt||'-')} · SAP รวมยอดขายถึง ${ds(m.asOf)}`:'ยังไม่เคยอัปโหลดยอด SAP ของสาขานี้'}</div>
 ${dz('sxS','.xlsx,.xls,.csv','sxPickSap','ลากไฟล์ SAP มาวาง หรือแตะเพื่อเลือก','EXPORT .xlsx / .csv')}<div id="sxSp">${sapPvH()}</div></div></div>
 ${batchH()}`}
function selStat(){const A=SX.items||[],sel=A.filter(x=>SX.sel[skey(x)]);return{A,sel,u:r3(sel.reduce((a,x)=>a+x.q,0)),t:sel.reduce((a,x)=>a+x.t,0),nw:sel.filter(x=>pfOk(x,'out')).length}}
function goBtn(){const k=selStat();return `<button class="btn big sxgo" onclick="sxGo(this)" ${k.sel.length?'':'disabled'}>${k.sel.length?`บันทึกยอดขาย ${k.sel.length} รายการ (ยังไม่ตัดสต็อก)`:'ยังไม่ได้เลือกรายการ'}</button>`}
function plSum(){const k=selStat(),byD={};k.sel.forEach(x=>byD[x.d]=(byD[x.d]||0)+x.q);const dk=Object.keys(byD).sort(),mx=Math.max(1,...dk.map(d=>byD[d]));
 return `<div class="sxg g3"><div><b>${k.sel.length}<small class="mut">/${k.A.length}</small></b><i>รายการที่เลือก</i></div><div><b>${nf(k.u)}</b><i>ชิ้นที่ขาย</i></div><div><b>${k.nw}</b><i>ไม่มีในเว็บ</i></div></div>`
 +(dk.length>1?`<div class="sxmini" title="จำนวนชิ้นรายวัน (ที่เลือก)">${dk.map(d=>`<span title="${ds(d)} · ${nf(byD[d])} ชิ้น" style="--h:${Math.max(4,byD[d]/mx*100)}%"><i></i><em>${+d.slice(8)}</em></span>`).join('')}</div>`:'')+goBtn()}
function plList(){const q=SX.pq.trim().toLowerCase(),f=SX.pf;
 const L=SX.items.map((x,i)=>({x,i})).filter(o=>pfOk(o.x,f)&&(!q||(o.x.n+' '+o.x.b).toLowerCase().includes(q)));
 if(!L.length)return'<div class="mut" style="padding:8px 0">ไม่พบรายการ</div>';
 const PG=50,np=Math.ceil(L.length/PG);SX.ppg=Math.min(Math.max(0,SX.ppg||0),np-1);const a=SX.ppg*PG,pg=np>1?`<div class="sxpg"><button class="btn alt sm fit" onclick="sxPg(-1)" ${SX.ppg?'':'disabled'}>‹ ก่อนหน้า</button><span class="mut">หน้า ${SX.ppg+1}/${np} · ${a+1}–${Math.min(a+PG,L.length)} จาก ${L.length}</span><button class="btn alt sm fit" onclick="sxPg(1)" ${SX.ppg<np-1?'':'disabled'}>ถัดไป ›</button></div>`:'';
 return pg+L.slice(a,a+PG).map(o=>{const x=o.x,on=!!SX.sel[skey(x)];return `<label class="sxs ${on?'':'off'}"><input type="checkbox" ${on?'checked':''} onchange="sxTog(${o.i},this)"><i class="sxk"></i><div class="sxn"><b>${esc(x.n)}</b><small>${esc(x.b)} · ${ds(x.d)}</small><div class="sxcs">${stChip(x)}</div></div><div class="sxv"><i>ชิ้น</i><b>${nf(x.q)}</b></div></label>`}).join('')+pg}
window.sxPg=d=>{SX.ppg=(SX.ppg||0)+d;const l=$('sxPlL');if(l){l.innerHTML=plList();l.scrollIntoView({block:'start',behavior:'smooth'})}};
function planH(){const P=SX.plan;if(SX.done)return doneH();if(!P)return SX.loading?'<div class="sxb">⏳ กำลังอ่านไฟล์และสรุป…</div>':'';
 const s=P.sum,A=SX.items,dup=P.items.filter(x=>x.st=='dup'),less=P.items.filter(x=>x.st=='less'),ds0=[...new Set(SX.rows.map(x=>x.date))].sort(),tot=r3(SX.rows.reduce((a,x)=>a+x.qty,0)),st=SX.rows[0]&&SX.rows[0].station;
 let h=`<div class="sxb"><div class="sxfn"><span class="sxfl">📄 <b>${esc(SX.fname||'ไฟล์ยอดขาย')}</b></span><button class="btn del mini" onclick="sxClear()">🗑 ลบไฟล์</button></div><b>${SX.rows.length}</b> บรรทัด · วันที่ ${ds0.length>1?ds(ds0[0])+' – '+ds(ds0[ds0.length-1]):ds(ds0[0])} · รวม <b>${nf(tot)}</b> ชิ้น${st?`<br><small class="mut">เครื่องขาย: ${esc(st)}</small>`:''}</div>`;
 if(!A.length)return h+`<div class="sxb ok">✅ ไฟล์นี้นำเข้าไปแล้วทั้งหมด (ซ้ำ ${s.dup} รายการ) ไม่มีอะไรต้องทำ</div>`+(s.less?`<div class="mut" style="margin:8px 0">ℹ️ ${s.less} รายการมียอดน้อยกว่าที่เคยนำเข้าไว้ → ข้าม</div>`:'');
 const nw=A.filter(x=>pfOk(x,'out')).length,chip=(k,t,n)=>`<button class="tab ${SX.pf==k?'on':''}" onclick="sxPf('${k}')">${t} <small>${n}</small></button>`;
 h+=`<div class="sxb sxinfo">🕒 ขั้นนี้ <b>แค่บันทึกยอดขาย + สรุป</b> ยังไม่แตะสต็อก · ติ๊กเลือกได้ว่าจะเอารายการไหน แล้วไปตัดสต็อก/ปรับตาม SAP ที่แท็บ “สรุป &amp; เทียบ SAP”</div>
 <div id="sxPlS">${plSum()}</div>
 <div class="tabs" style="margin-top:12px">${chip('all','ทั้งหมด',A.length)}${chip('web','🛒 มีสต็อกในเว็บ',A.length-nw)}${chip('out','🧦 ไม่มีในเว็บ',nw)}</div>
 <div class="sxtb"><div class="srch"><input placeholder="ค้นหาชื่อสินค้า / บาร์โค้ด" value="${esc(SX.pq)}" oninput="sxPq(this.value)"></div><button class="btn alt sm fit" onclick="sxSelAll(1)">เลือกทั้งหมด</button><button class="btn alt sm fit" onclick="sxSelAll(0)">ไม่เลือก</button></div>
 <div class="sxls" id="sxPlL">${plList()}</div><div id="sxPlB">${goBtn()}</div>`;
 if(dup.length||less.length)h+=`<details class="sxd2"><summary>↩️ ข้าม <b>${dup.length+less.length}</b> รายการ (เคยนำเข้าแล้ว)</summary><div class="mut" style="margin-top:6px">${dup.length?`ซ้ำเท่าเดิม ${dup.length} รายการ`:''}${dup.length&&less.length?' · ':''}${less.length?`ยอดน้อยกว่าที่เคยนำเข้า ${less.length} รายการ (ไม่ย้อนแก้อัตโนมัติ)`:''}</div></details>`;
 return h}
function plRefresh(){const a=$('sxPlS'),b=$('sxPlB');if(a)a.innerHTML=plSum();if(b)b.innerHTML=goBtn()}
function doneH(){const s=SX.done,pn=SX.sap?pendList().length:s.pend;
 return `<div class="sxb ok">✅ บันทึกยอดขายแล้ว <b>${s.rows}</b> รายการ · <b>${nf(s.units)}</b> ชิ้น<br>${pn?`⏳ ยังรอตัดสต็อก <b>${pn}</b> รายการ`:'✅ ไม่มีรายการรอตัดสต็อกแล้ว'}${s.notWeb?` · 🧦 ไม่อยู่ในเว็บ ${s.notWeb}`:''}${s.skipped?` · ไม่ได้เลือก ${s.skipped}`:''}</div><button class="btn big" onclick="sxTab('cmp')">${pn?'ไปหน้าสรุป — ตัดสต็อก / เทียบ SAP →':'ไปหน้าสรุป — เทียบ SAP →'}</button>`}
window.sxPickSales=async inp=>{const f=inp.files[0];if(!f)return;SX.done=null;SX.plan=null;SX.items=null;SX.fname=f.name;SX.loading=1;$('sxPlan').innerHTML=planH();
 try{SX.rows=parseSales(await f.text());await dry();SX.items=SX.plan.items.filter(x=>!x.st);SX.sel={};SX.items.forEach(x=>SX.sel[skey(x)]=1);SX.pf='all';SX.pq='';SX.ppg=0}catch(e){SX.rows=null;SX.plan=null;toast(e.message)}
 SX.loading=0;$('sxPlan').innerHTML=planH()}
async function dry(){SX.plan=await api({action:'salesImport',rows:SX.rows,dry:true})}
window.sxClear=()=>{SX.rows=null;SX.plan=null;SX.items=null;SX.sel={};SX.fname='';SX.pq='';SX.pf='all';SX.done=null;try{$('sxF').value=''}catch(e){}$('sxPlan').innerHTML=planH();toast('ลบไฟล์ที่เลือกแล้ว')};
window.sxClearSap=()=>{SX.sapRows=null;SX.sapMeta=null;try{$('sxS').value=''}catch(e){}$('sxSp').innerHTML=sapPvH()};
window.sxTog=(i,el)=>{const x=SX.items[i];if(!x)return;if(el.checked)SX.sel[skey(x)]=1;else delete SX.sel[skey(x)];el.closest('label').classList.toggle('off',!el.checked);plRefresh()};
window.sxPf=k=>{SX.pf=k;SX.ppg=0;SX.sel={};(SX.items||[]).forEach(x=>{if(pfOk(x,k))SX.sel[skey(x)]=1});$('sxPlan').innerHTML=planH()};
window.sxPq=v=>{SX.pq=v;SX.ppg=0;const l=$('sxPlL');if(l)l.innerHTML=plList()};
window.sxSelAll=on=>{const q=SX.pq.trim().toLowerCase(),f=SX.pf;SX.items.forEach(x=>{const inF=pfOk(x,f),inQ=!q||(x.n+' '+x.b).toLowerCase().includes(q);if(on){if(inF&&inQ)SX.sel[skey(x)]=1;else if(!inF)delete SX.sel[skey(x)]}else if(inF&&inQ)delete SX.sel[skey(x)]});$('sxPlan').innerHTML=planH()};
window.sxGo=b=>W(b,async()=>{const k=selStat();if(!k.sel.length)return toast('ยังไม่ได้เลือกรายการ');
 const keys=new Set(k.sel.map(skey)),rows=SX.rows.filter(r=>keys.has(r.date+'|'+r.barcode)),skip=k.A.length-k.sel.length;
 const v=await ask({t:'บันทึกยอดขายที่เลือก?',b:`${k.sel.length} รายการ · ${nf(k.u)} ชิ้น<br>จะ<b>ยังไม่ตัดสต็อก</b> เก็บเป็นสถานะ “รอตัด” ไปตัดหรือปรับต่อที่หน้าสรุป`+(skip?`<br><small>ไม่ได้เลือก ${skip} รายการ (ไม่ถูกบันทึก · นำเข้าไฟล์เดิมซ้ำเพื่อเลือกเพิ่มได้)</small>`:'')+'<br><small>ผิดพลาดแล้วกด “ยกเลิก” ที่ชุดนำเข้าได้</small>',ok:'บันทึก'});
 if(v!='ok')return;
 const r=await api({action:'salesImport',rows,batch:SX.plan.batch});
 SX.done={rows:r.sum.rows,units:r.sum.units,notWeb:r.sum.notWeb,pend:r.sum.rows-r.sum.notWeb,money:k.t,skipped:skip};SX.rows=null;SX.plan=null;SX.items=null;SX.sel={};
 toast('บันทึกแล้ว '+r.sum.rows+' รายการ (รอตัดสต็อก)');SX.mc={};SX.rr=null;await Promise.all([loadHis(SX.month,1),loadSap(1)]);draw()})
function sapPvH(){const R=SX.sapRows,M=SX.sapMeta;if(!R)return'';
 return `<div class="sxb">พบ <b>${R.length}</b> รายการ${SX.sapSkip?` · ข้าม ${SX.sapSkip} (ไม่มีบาร์โค้ด)`:''}<br><small class="mut">เวลาส่งออกจาก SAP: ${esc(M.exportAt)}</small></div>
 <label>SAP รวมยอดขายถึงวันที่ <small class="mut">(ขายหลังวันนี้ ระบบจะหักออกจากยอด SAP ก่อนเทียบ)</small></label><input type="date" value="${M.asOf}" onchange="SX.sapMeta.asOf=this.value">
 <div class="sxtb" style="margin-top:10px"><button class="btn big" style="flex:1;margin:0" onclick="sxUpSap(this)">อัปโหลดยอด SAP</button><button class="btn del fit" style="padding:14px 18px" onclick="sxClearSap()">🗑 ลบไฟล์</button></div>`}
window.sxPickSap=async inp=>{const f=inp.files[0];if(!f)return;SX.sapRows=null;
 try{const r=await readSap(f);SX.sapRows=r.rows;SX.sapSkip=r.skip;SX.sapMeta={...exportInfo(f),file:f.name}}catch(e){toast(e.message)}$('sxSp').innerHTML=sapPvH()}
window.sxUpSap=b=>W(b,async()=>{const M=SX.sapMeta;if(!/^\d{4}-\d{2}-\d{2}$/.test(M.asOf))return toast('ใส่วันที่ที่ SAP รวมยอดขายถึง');
 await api({action:'sapImport',rows:SX.sapRows,asOf:M.asOf,exportAt:M.exportAt,file:M.file});
 SX.sapRows=null;try{$('sxS').value=''}catch(e){}toast('อัปโหลด SAP แล้ว');SX.tab='cmp';await loadSap();draw()})
function batchH(){const B=SX.list&&SX.list.batches||[];if(!B.length)return'';
 return `<div class="card"><h3>🕘 การนำเข้าล่าสุด</h3>${B.map(x=>{const cut=x.q?Math.min(100,x.dd/x.q*100):0,rest=r3(x.q-x.dd);
  return `<div class="sxr"><div class="sxn"><b>${ds(x.from)}${x.to!=x.from?' – '+ds(x.to):''}</b><small>${x.n} รายการ${x.who?' · '+esc(x.who):''}</small>
  <div class="bsb" title="ตัดสต็อกจริง ${nf(x.dd)} จากขาย ${nf(x.q)}"><i style="width:${cut}%"></i></div>
  <small>ขาย <b>${nf(x.q)}</b> ชิ้น · ตัดสต็อกจริง <b>${nf(x.dd)}</b>${x.pend?` · ⏳ รอตัด ${x.pend} รายการ`:rest>0?` · ส่วนที่เหลือ ${nf(rest)} = ขายเกินสต็อกเว็บ หรือปรับตาม SAP แล้ว`:''}</small></div><button class="btn del mini" onclick="sxUndo('${esc(x.batch)}')">🗑 ลบชุดนี้</button></div>`}).join('')}<div class="mut" style="margin-top:8px">ยกเลิก = คืนจำนวนกลับล็อตเดิม (ล็อตที่หมดไปจะสร้างกลับให้)</div></div>`}
window.sxUndo=async b=>{const v=await ask({t:'ยกเลิกชุดนำเข้านี้?',b:'คืนจำนวนที่ตัดไปกลับเข้าล็อตเดิม และลบประวัติขายของชุดนี้ออก',ok:'ยกเลิกชุดนี้',danger:1});if(v!='ok')return;
 try{const r=await api({action:'salesUndo',batch:b});toast('ยกเลิกแล้ว คืนสต็อก '+nf(r.back)+' ชิ้น');SX.mc={};SX.rr=null;await load();await loadHis(SX.month,1);draw()}catch(e){toast(e.message)}}

/* ---------- 2) ประวัติขาย ---------- */
const wd=d=>['อา','จ','อ','พ','พฤ','ศ','ส'][new Date(d+'T00:00:00').getDay()];
const ld=d=>{if(!d)return'';const s=String(d),y=+s.slice(0,4);return y>2400?(y-543)+s.slice(4):s}; // กันปีซ้อน พ.ศ.+543
function colsH(rng,T,sel,fn,mm){const mx=Math.max(1,...rng.map(d=>T[d]||0));
 return `<div class="vcol">${rng.map(d=>{const v=T[d]||0;return `<button ${v?'':'disabled'} class="${d==sel?'on':''}" onclick="${fn}('${d}')" title="${ds(d)} · ${nf(v)} ชิ้น"><em>${v?nf(v):''}</em><i style="--h:${v?Math.max(4,Math.round(v/mx*104)):2}"></i><span>${+d.slice(8)}<small>${wd(d)}</small>${mm&&(d.slice(8)=='01'||d==rng[0])?`<small style="opacity:1;font-weight:700;color:var(--ac)">${mLabel(d.slice(0,7)).split(' ')[0]}</small>`:''}</span></button>`}).join('')}</div>`}
const chipsOf=x=>x.lots.map(l=>`<span class="sxc ${l.l<=0?'z':''}">${l.d?ds(l.d):'ไม่ระบุวันหมดอายุ'} ${l.l<=0?'🏁 หมดล็อต':'เหลือ '+l.l}</span>`).join('')+(x.s=='รอตัด'?'<span class="sxc p">⏳ รอตัด</span>':x.s=='ปรับตาม SAP'?'<span class="sxc">↔ ปรับตาม SAP</span>':/ไม่อยู่ในเว็บ/.test(x.note)?'<span class="sxc">ไม่อยู่ในเว็บ</span>':/ขายเกิน/.test(x.note)?`<span class="sxc w">${esc(x.note)}</span>`:/ไม่ตัด/.test(x.note)?'<span class="sxc">ไม่ตัดสต็อก</span>':'');
function hrow(o){const s=o.ser||{},rng=o.rng,smx=Math.max(1,...rng.map(d=>s[d]||0)),tot=r3(rng.reduce((a,d)=>a+(s[d]||0),0)),nd=rng.filter(d=>s[d]).length,pct=Math.max(2,Math.round(o.q/o.mx*100)),
 spark=o.multi?`<div class="hsp" title="ยอดขายสินค้านี้รายวัน">${rng.map(d=>`<u class="${s[d]?(d==o.sel?'on':''):'z'}" title="${ds(d)} · ${nf(s[d]||0)} ชิ้น" style="--h:${s[d]?Math.max(14,s[d]/smx*100):0}"></u>`).join('')}</div>`:'',md=['🥇','🥈','🥉'][o.i];
 return `<div class="hr ${o.i<3?'t'+(o.i+1):''}"><span class="sxrk">${md||o.i+1}</span><div class="sxn"><b>${esc(o.n)}</b><small>${esc(o.b)}${o.sub?' · '+o.sub:''}</small>${o.chips?`<div class="sxcs">${o.chips}</div>`:''}</div><div class="hm"><div class="hbar" title="${pct}% ของอันดับ 1"><i style="width:${pct}%"></i></div><small>${pct}% ของอันดับ 1 · ${o.noTot?'':`เดือนนี้ <b>${nf(tot)}</b> ชิ้น · `}ขาย <b>${nd}</b> วัน</small>${spark}</div><div class="hq2"><b>${nf(o.q)}</b><i>ชิ้น</i></div></div>`}
const hrh='<div class="hrh"><span></span><span>สินค้า</span><span>เทียบกับสินค้าขายดีอันดับ 1</span><span>จำนวนที่ขาย</span></div>';
/* ---------- ช่วงวันที่กำหนดเอง ---------- */
const rAdd=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const rToday=()=>{const t=new Date();return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate())};
function dayRange(a,b){const o=[];if(!a||!b||a>b)return o;for(let d=a,i=0;d<=b&&i<400;d=rAdd(d,1),i++)o.push(d);return o}
async function loadRange(){const a=SX.rf,b=SX.rt;if(!a||!b)return;
 const ms=((SX.list&&SX.list.months)||[]).map(x=>x.m).filter(m=>m>=a.slice(0,7)&&m<=b.slice(0,7));
 await Promise.all(ms.filter(m=>!SX.mc[m]).map(async m=>{const r=await api({action:'salesList',month:m});SX.mc[m]=r.rows}));
 SX.rr=[].concat(...ms.map(m=>SX.mc[m]||[])).filter(x=>x[0]>=a&&x[0]<=b)}
function rngCtl(){const pr=[['7 วัน',6],['30 วัน',29],['90 วัน',89]],n=dayRange(SX.rf,SX.rt).length,
 inp=(k,l)=>`<div><label style="margin-top:0">${l}</label><input type="date" value="${SX[k]}" onchange="sxRng('${k}',this.value)" onblur="sxRng('${k}',this.value,1)" onkeydown="if(event.key=='Enter')this.blur()"></div>`;
 return `<div class="mut" style="margin-bottom:6px">เลือกช่วงวันที่ที่ต้องการดูยอดขาย · พิมพ์เองหรือกดไอคอนปฏิทินก็ได้</div>
 <div class="row" style="align-items:flex-end;margin-bottom:8px">${inp('rf','ตั้งแต่วันที่')}${inp('rt','ถึงวันที่')}<button class="btn alt fit" onclick="sxCsv()">CSV</button></div>
 <div class="mut" style="margin-bottom:10px">📅 กำลังแสดง <b>${ds(SX.rf)} – ${ds(SX.rt)}</b> · ${n} วัน</div>
 <div class="tabs">${pr.map(p=>`<button class="tab" onclick="sxPre(${p[1]})">${p[0]}ล่าสุด</button>`).join('')}<button class="tab" onclick="sxPre(-1)">เดือนนี้</button></div>`}
let rTm;
window.sxRng=(k,v,now)=>{clearTimeout(rTm);if(!/^20\d\d-\d{2}-\d{2}$/.test(v)||v==SX[k])return;
 const go=()=>{SX[k]=v;
  if(SX.rf>SX.rt){if(k=='rf')SX.rt=v;else SX.rf=v}
  if(rAdd(SX.rf,365)<SX.rt){if(k=='rf')SX.rt=rAdd(SX.rf,365);else SX.rf=rAdd(SX.rt,-365);toast('เลือกได้ไม่เกิน 1 ปี')}
  SX.rday='';SX.rr=null;draw()};
 if(now)go();else rTm=setTimeout(go,900)};
window.sxPre=n=>{const t=rToday();SX.rt=t;SX.rf=n<0?t.slice(0,8)+'01':rAdd(t,-n);SX.rday='';SX.rr=null;draw()};
window.sxRDay=d=>{SX.rday=SX.rday==d?'':d;draw()};

function hisH(){const L=SX.list;if(!L)return'<div class="card mut">กำลังโหลด…</div>';
 if(!L.months.length)return'<div class="card mut">ยังไม่มีประวัติยอดขาย · ไปที่แท็บ “นำเข้า” เพื่อนำเข้าไฟล์ยอดขาย</div>';
 const R=SX.mode=='rng',src=R?(SX.rr||[]):L.rows,q=SX.hq.trim().toLowerCase(),all=src.map(a=>({d:a[0],b:a[1],n:a[2],q:a[3],p:a[4],t:a[5],dd:a[6],lots:jp(a[7]).map(l=>({...l,d:ld(l.d)})),note:a[9]||'',s:a[10]})),
  rows=all.filter(x=>(!q||(x.n+' '+x.b).toLowerCase().includes(q))&&(!R||!SX.rday||x.d==SX.rday)),dT={},ser={};
 all.forEach(x=>{dT[x.d]=r3((dT[x.d]||0)+x.q);const o=ser[x.b]||(ser[x.b]={});o[x.d]=r3((o[x.d]||0)+x.q)});
 const dk=Object.keys(dT).sort(),last=dk.length?+dk[dk.length-1].slice(8):0,rng=R?dayRange(SX.rf,SX.rt):[];if(!R)for(let i=1;i<=last;i++)rng.push(L.month+'-'+pad(i));
 const totQ=r3(dk.reduce((a,d)=>a+dT[d],0)),avg=dk.length?totQ/dk.length:0,sq=r3(rows.reduce((a,x)=>a+x.q,0)),sm=rows.reduce((a,x)=>a+x.t,0);
 let h=(R?rngCtl():`<div class="row" style="margin-bottom:10px"><select onchange="sxMonth(this.value)">${L.months.map(m=>`<option value="${m.m}" ${m.m==L.month?'selected':''}>${mLabel(m.m)}</option>`).join('')}</select><button class="btn alt fit" onclick="sxCsv()">CSV</button></div>`)+`
 <div class="tabs"><button class="tab ${SX.mode=='day'?'on':''}" onclick="sxMode('day')">รายวัน</button><button class="tab ${SX.mode=='mon'?'on':''}" onclick="sxMode('mon')">รายเดือน</button><button class="tab ${SX.mode=='rng'?'on':''}" onclick="sxMode('rng')">กำหนดเอง</button></div>
 <div class="srch" style="margin-bottom:12px"><input placeholder="ค้นหาชื่อสินค้า / บาร์โค้ด" value="${esc(SX.hq)}" oninput="sxHq(this.value)"></div>`;
 if(R&&!SX.rr){if(!SX.rbusy){SX.rbusy=1;loadRange().catch(e=>{SX.rr=[];toast(e.message)}).then(()=>{SX.rbusy=0;if(SX.tab=='his')draw()})}return h+'<div class="card mut">กำลังโหลด…</div>'}
 if(SX.mode=='day'){const cur=rows.filter(x=>x.d==SX.day).sort((a,b)=>b.q-a.q),cq=r3(cur.reduce((a,x)=>a+x.q,0)),cm=cur.reduce((a,x)=>a+x.t,0),pn=cur.filter(x=>x.s=='รอตัด').length,mx=Math.max(1,...cur.map(x=>x.q)),dv=avg?Math.round(((dT[SX.day]||0)-avg)/avg*100):0;
  h+=`<div class="hsh"><div class="hq"><i>ขายวัน${SX.day?wd(SX.day):''}ที่ ${ds(SX.day)}${q?' · เฉพาะที่ค้นหา':''}</i><b>${nf(cq)}</b><small>ชิ้น${!q&&dk.length>1?` · ${dv>=0?'▲':'▼'} ${Math.abs(dv)}% เทียบค่าเฉลี่ย ${nf(Math.round(avg))}/วัน`:''}</small></div>
   <div class="hk"><div><b>${cur.length}</b><i>รายการสินค้า</i></div><div><b>${mny(cm)}</b><i>ยอดเงิน</i></div><div><b ${pn?'style="color:#d97706"':''}>${pn}</b><i>รอตัดสต็อก</i></div></div></div>
   <div class="card"><h3>📊 ยอดขายรายวัน · ${mLabel(L.month)} <small class="mut">แตะแท่งเพื่อดูรายวัน</small></h3>${colsH(rng,dT,SX.day,'sxDay')}</div>
   <div class="card"><h3>🛍️ สินค้าที่ขาย <small class="mut">${cur.length} รายการ · เรียงจากขายมากสุด</small></h3>${cur.length?hrh+cur.map((x,i)=>hrow({multi:dk.length>1,i,n:x.n,b:x.b,q:x.q,mx,ser:ser[x.b],rng,sel:SX.day,chips:chipsOf(x)})).join(''):'<div class="mut">ไม่มีรายการ</div>'}</div>`}
 else{const it={},so=[];rows.forEach(x=>{const o=it[x.b]||(it[x.b]={b:x.b,n:x.n,q:0,d:new Set(),nw:0});o.q=r3(o.q+x.q);o.d.add(x.d);if(/ไม่อยู่ในเว็บ/.test(x.note))o.nw=1;x.lots.forEach(l=>{if(l.l<=0)so.push({n:x.n,day:x.d,d:l.d})})});
  const top=Object.values(it).sort((a,b)=>b.q-a.q).slice(0,100),mx=Math.max(1,...top.map(x=>x.q)),bd=dk.reduce((a,d)=>dT[d]>dT[a]?d:a,dk[0]);
  h+=`<div class="hsh"><div class="hq"><i>ยอดขายรวม ${R?ds(SX.rf)+' – '+ds(SX.rt):mLabel(L.month)}${R&&SX.rday?' · เฉพาะวันที่ '+ds(SX.rday):''}${q?' · เฉพาะที่ค้นหา':''}</i><b>${nf(sq)}</b><small>ชิ้น · เฉลี่ย ${nf(Math.round(avg))}/วัน · ขาย ${dk.length} วัน</small></div>
   <div class="hk"><div><b>${Object.keys(it).length}</b><i>สินค้า</i></div><div><b>${mny(sm)}</b><i>ยอดเงิน</i></div><div><b>${bd?+bd.slice(8):'-'}</b><i>วันขายดีสุด${bd?' · '+nf(dT[bd])+' ชิ้น':''}</i></div></div></div>
   <div class="card"><h3>📊 ยอดขายรายวัน <small class="mut">${R?'แตะแท่งเพื่อกรองเฉพาะวัน · แตะซ้ำเพื่อดูทั้งช่วง':'แตะแท่งเพื่อดูรายละเอียดวันนั้น'}</small></h3>${R?colsH(rng,dT,SX.rday,'sxRDay',1):colsH(rng,dT,'','sxPickDay')}</div>
   <div class="card"><h3>🏆 สินค้าขายดี <small class="mut">เรียงตามจำนวนชิ้น</small></h3>${hrh}${top.map((x,i)=>hrow({multi:dk.length>1,i,n:x.n,b:x.b,q:x.q,mx,ser:ser[x.b],rng,sel:R?SX.rday:'',noTot:1,chips:x.nw?'<span class="sxc">ไม่อยู่ในเว็บ</span>':''})).join('')||'<div class="mut">ไม่มีรายการ</div>'}</div>`;
  if(so.length)h+=`<div class="card"><h3>🏁 ล็อตที่ขายหมด${R?'ในช่วงนี้':'ในเดือนนี้'} <small class="mut">${so.length} ล็อต</small></h3>${so.sort((a,b)=>b.day<a.day?-1:1).map(x=>`<div class="sxl"><b>${esc(x.n)}</b><small>ล็อต ${x.d?ds(x.d):'ไม่ระบุวันหมดอายุ'} · หมดเมื่อ ${ds(x.day)}</small></div>`).join('')}</div>`}
 return h}
window.sxPickDay=d=>{SX.day=d;SX.mode='day';draw()};
window.sxMonth=async m=>{try{await loadHis(m)}catch(e){toast(e.message)}draw()};
window.sxMode=m=>{SX.mode=m;
 if(m=='rng'){if(!SX.rf||!SX.rt){const L=SX.list,a=L?L.rows.map(x=>x[0]).sort():[],e=a[a.length-1]||rToday();SX.rt=e;SX.rf=rAdd(e,-6)}SX.rday='';SX.rr=null}
 draw()};window.sxDay=d=>{SX.day=d;draw()};
window.sxHq=v=>{SX.hq=v;const p=document.activeElement,s=p&&p.selectionStart;draw();const i=document.querySelector('#sxBody .srch input');if(i){i.focus();try{i.setSelectionRange(s,s)}catch(e){}}};
window.sxCsv=()=>{const L=SX.list,R=SX.mode=='rng',RW=R?(SX.rr||[]):(L?L.rows:[]);if(!L||!RW.length)return toast('ไม่มีข้อมูล');const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
 const t='\uFEFF'+['วันที่,บาร์โค้ด,สินค้า,จำนวน,ราคา/หน่วย,ยอดเงิน,ตัดสต็อกจริง,หมายเหตุ'].concat(RW.map(a=>[a[0],'="'+a[1]+'"',q(a[2]),a[3],a[4],a[5],a[6],q(a[9])].join(','))).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='ยอดขาย_'+(R?SX.rf+'_'+SX.rt:L.month)+'.csv';a.click()}

/* ---------- 3) สรุป & เทียบ SAP ---------- */
const nameOf=b=>D.db[b]||((D.entries.find(e=>e.barcode==b)||{}).item)||b;
function cmpData(){const S0=SX.sap;if(!S0||!S0.meta)return[];
 const pend=S0.pend||{},web={},has={};D.entries.forEach(e=>{web[e.barcode]=r3((web[e.barcode]||0)+e.qty);has[e.barcode]=1});
 const sap={};S0.rows.forEach(r=>sap[r[0]]={b:r[0],n:r[2],q:r[4]});
 const out=[];new Set([...Object.keys(sap),...Object.keys(has)]).forEach(b=>{const s=sap[b],w=web[b]||0,p=pend[b]||0,inWeb=(b in has)||(b in D.db);
  if(s){if(!inWeb){out.push({b,n:s.n,s:s.q,w:0,c:'out'});return}
   const aft=S0.after[b]||0,exp=Math.max(0,r3(s.q-aft)),wp=Math.max(0,r3(w-p)),diff=r3(wp-exp);
   out.push({b,n:D.db[b]||s.n,s:s.q,aft,exp,w,p,wp,diff,tg:exp,c:diff==0?'ok':diff>0?'hi':'lo'})}
  else if(w>0)out.push({b,n:D.db[b]||b,w,p,c:'nosap'})});
 return out}
function lotsH(b){const L=D.entries.filter(e=>e.barcode==b&&e.qty>0).sort(byDue);return L.length?`<div class="sxcs">${L.slice(0,6).map(e=>`<span class="sxc ${days(e.due)<=0&&e.due?'w':''}">${e.due?ds(e.due):'ไม่ระบุวันหมดอายุ'} ×${e.qty}</span>`).join('')}${L.length>6?`<span class="sxc">+${L.length-6}</span>`:''}</div>`:'<div class="sxcs"><span class="sxc z">🏁 ไม่เหลือล็อตในเว็บ</span></div>'}

/* ----- ยอดขายรอตัด (เลือกรายการแล้วสั่งตัดที่นี่) ----- */
function pendList(){const P=(SX.sap&&SX.sap.pend)||{};return Object.keys(P).filter(b=>P[b]>0).map(b=>({b,n:nameOf(b),p:r3(P[b]),w:r3(D.entries.filter(e=>e.barcode==b).reduce((a,e)=>a+e.qty,0))})).sort((a,b)=>b.p-a.p)}
function pRow(x,i){const on=!SX.pdes[x.b],aft=Math.max(0,r3(x.w-x.p)),over=x.p>x.w;return `<label class="sxs pr ${on?'':'off'}"><input type="checkbox" ${on?'checked':''} onchange="sxPt(${i},this)"><i class="sxk"></i><div class="sxn"><b>${esc(x.n)}</b><small>${esc(x.b)}<span class="wm"> · เว็บมี ${nf(x.w)} → เหลือ ${nf(aft)} ชิ้น</span></small>${over?`<div class="sxcs"><span class="sxc w">ขายเกินสต็อกในเว็บ ${nf(r3(x.p-x.w))}</span></div>`:''}</div><div class="pmid"><span>เว็บมี <b>${nf(x.w)}</b></span><em>→</em><span class="${over?'ov':''}">เหลือ <b>${nf(aft)}</b></span></div><div class="pq"><i>ขาย</i><b>${nf(x.p)}</b></div></label>`}
function pBtn(){const L=(SX.pl||[]).filter(x=>!SX.pdes[x.b]),u=r3(L.reduce((a,x)=>a+x.p,0));return `<button class="btn big" onclick="sxApplySel(this)" ${L.length?'':'disabled'}>${L.length?`ตัดสต็อก ${L.length} รายการที่เลือก (${nf(u)} ชิ้น)`:'ยังไม่ได้เลือกรายการ'}</button>`}
function pendPage(L){const PG=50,np=Math.ceil(L.length/PG);SX.pgp=Math.min(Math.max(0,SX.pgp||0),Math.max(0,np-1));const a=SX.pgp*PG,
 pg=np>1?`<div class="sxpg" style="grid-column:1/-1"><button class="btn alt sm fit" onclick="sxPPg(-1)" ${SX.pgp?'':'disabled'}>‹ ก่อนหน้า</button><span class="mut">หน้า ${SX.pgp+1}/${np} · ${a+1}–${Math.min(a+PG,L.length)} จาก ${L.length}</span><button class="btn alt sm fit" onclick="sxPPg(1)" ${SX.pgp<np-1?'':'disabled'}>ถัดไป ›</button></div>`:'';
 return pg+L.slice(a,a+PG).map((x,j)=>pRow(x,a+j)).join('')+pg}
window.sxPPg=d=>{SX.pgp=(SX.pgp||0)+d;const l=$('sxPL');if(l){l.innerHTML=pendPage(SX.pl||[]);l.scrollIntoView({block:'start',behavior:'smooth'})}};
function pendH(){const L=SX.pl=pendList();
 if(!L.length)return `<div class="card"><h3>⏳ ยอดขายรอตัดสต็อก</h3><div class="mut">ไม่มีรายการรอตัด ✅</div></div>`;
 const tot=r3(L.reduce((a,x)=>a+x.p,0));
 return `<div class="card"><h3>⏳ ยอดขายรอตัดสต็อก <small class="mut">${L.length} รายการ · ${nf(tot)} ชิ้น</small></h3>
 <div class="mut" style="margin-bottom:10px">บันทึกยอดขายไว้แล้วแต่ยังไม่หักสต็อกในเว็บ · ติ๊กรายการที่จะตัด (ตัดล็อตที่หมดอายุก่อน) หรือจะใช้ “ปรับตาม SAP” ด้านล่างแทนก็ได้</div>
 <div class="sxtb"><button class="btn alt sm fit" onclick="sxPAll(1)">เลือกทั้งหมด</button><button class="btn alt sm fit" onclick="sxPAll(0)">ไม่เลือก</button></div>
 <div class="sxls" id="sxPL">${pendPage(L)}</div><div id="sxPB">${pBtn()}</div></div>`}
window.sxPt=(i,el)=>{const x=SX.pl[i];if(!x)return;if(el.checked)delete SX.pdes[x.b];else SX.pdes[x.b]=1;el.closest('label').classList.toggle('off',!el.checked);$('sxPB').innerHTML=pBtn()};
window.sxPAll=on=>{(SX.pl||[]).forEach(x=>{if(on)delete SX.pdes[x.b];else SX.pdes[x.b]=1});draw()};
async function doApply(bcs){const r=await api({action:'salesApply',barcodes:bcs});
 toast(`ตัดแล้ว ${r.done} รายการ · ${nf(r.units)} ชิ้น`+(r.soldOut.length?` · 🏁 หมดล็อต ${r.soldOut.length}`:'')+(r.short?` · ⚠️ ขายเกินสต็อก ${r.short}`:''),5000);
 SX.pdes={};await load();await Promise.all([loadSap(1),loadHis(SX.month,1)]);draw()}
window.sxApplySel=b=>W(b,async()=>{const L=(SX.pl||[]).filter(x=>!SX.pdes[x.b]);if(!L.length)return;const u=r3(L.reduce((a,x)=>a+x.p,0)),over=L.filter(x=>x.p>x.w).length;
 const v=await ask({t:`ตัดสต็อก ${L.length} รายการ?`,b:`ตามยอดขายที่รอตัด ${nf(u)} ชิ้น<br><small>ตัดล็อตที่หมดอายุก่อน · ล็อตที่เหลือ 0 ย้ายลงถังขยะ (กู้คืนได้)${over?`<br>⚠️ ${over} รายการขายเกินสต็อกเว็บ ตัดได้เท่าที่มี`:''}</small>`,ok:'ตัดสต็อก'});if(v!='ok')return;
 await doApply(L.map(x=>x.b))});
window.sxApply1=async i=>{const x=SX.cmp[i];if(!x||!(x.p>0))return;
 const v=await ask({t:'ตัดสต็อกตามยอดขาย?',b:`<b>${esc(x.n)}</b><br>รอตัด ${nf(x.p)} ชิ้น · เว็บมี ${nf(x.w)} → เหลือ ${nf(x.wp)}<br><small>ตัดล็อตที่หมดอายุก่อน</small>`,ok:'ตัดเลย'});if(v!='ok')return;
 try{await doApply([x.b])}catch(e){toast(e.message)}};

/* ----- กราฟเทียบยอด เว็บ vs SAP ----- */
function chartH(A){const T=A.filter(x=>x.c=='ok'||x.c=='hi'||x.c=='lo');if(!T.length)return'';
 const n=c=>T.filter(x=>x.c==c).length,N=T.length,tw=r3(T.reduce((a,x)=>a+x.wp,0)),ts=r3(T.reduce((a,x)=>a+x.exp,0)),mx=Math.max(1,tw,ts),hasP=T.some(x=>x.p>0),pct=Math.round(n('ok')/N*100),a=n('ok')/N*100,b=a+n('hi')/N*100;
 const hi=T.filter(x=>x.c=='hi').sort((p,q)=>q.diff-p.diff),lo=T.filter(x=>x.c=='lo').sort((p,q)=>p.diff-q.diff);
 const grp=(L,t,s)=>{if(!L.length)return'';const S=L.slice(0,20),m=Math.max(1,...S.map(x=>Math.max(x.wp,x.exp))),ht=v=>Math.max(v>0?4:0,Math.round(v/m*104));
  return `<div class="sxsub">${t} <small class="mut">${L.length} รายการ · ${s}${L.length>20?' · แสดง 20 อันดับแรก':''}${S.length>5?' · เลื่อนไปทางขวาเพื่อดูเพิ่ม →':''}</small></div><div class="vgs">${S.map(x=>`<div class="vg"><span class="sxd ${x.c}">${x.diff>0?'+':''}${nf(x.diff)}</span><div class="vb"><div><em>${nf(x.wp)}</em><i style="--h:${ht(x.wp)}"></i></div><div><em>${nf(x.exp)}</em><i class="s" style="--h:${ht(x.exp)}"></i></div></div><b title="${esc(x.n)}">${esc(x.n)}</b></div>`).join('')}</div>`};
 return `<div class="card"><h3>📊 เทียบยอด เว็บ vs SAP</h3>
 <div class="sxlg"><span><i></i>เว็บ${hasP?' (หลังหักยอดรอตัด)':''}</span><span><i class="s"></i>SAP (ปรับวันที่แล้ว)</span></div>
 <div class="cg"><div class="dnw"><div class="dnr" style="background:conic-gradient(#22c55e 0 ${a}%,#ef4444 ${a}% ${b}%,#f59e0b ${b}% 100%)"><div><b>${pct}%</b><small>ตรง SAP</small></div></div>
  <div class="dnl"><span><i style="background:#22c55e"></i>ตรง <b>${n('ok')}</b></span><span><i style="background:#ef4444"></i>เว็บมากกว่า <b>${n('hi')}</b></span><span><i style="background:#f59e0b"></i>เว็บน้อยกว่า <b>${n('lo')}</b></span></div></div>
  <div><div class="tc"><div><em>${nf(tw)}</em><i style="--h:${Math.max(4,Math.round(tw/mx*120))}"></i><span>เว็บ</span></div><div><em>${nf(ts)}</em><i class="s" style="--h:${Math.max(4,Math.round(ts/mx*120))}"></i><span>SAP</span></div></div>
  <div class="mut" style="text-align:center;font-size:12.5px;margin-top:6px">รวม ${N} รายการที่ติดตาม · ต่างกัน ${nf(r3(Math.abs(tw-ts)))} ชิ้น</div></div></div>
 ${grp(hi,'🔴 เว็บมากกว่า SAP','ปรับ = ลดยอดในเว็บ')}${grp(lo,'🟠 เว็บน้อยกว่า SAP','ปรับ = เพิ่มล็อต “ไม่ระบุวันหมดอายุ”')}
 ${hi.length+lo.length?'':'<div class="sxb ok">🎉 ทุกรายการตรงกับ SAP</div>'}</div>`}

function cmpH(){const S0=SX.sap;if(!S0)return'<div class="card mut">กำลังโหลด…</div>';
 const pd=pendH();
 if(!S0.meta)return pd+'<div class="card"><h3>ยังไม่มียอด SAP</h3><div class="mut">ไปแท็บ “นำเข้า” → ข้อ 2 เพื่ออัปโหลดไฟล์ SAP ก่อน จะได้ดูกราฟเทียบยอดและปรับยอดให้ตรง</div></div>';
 const A=SX.cmp=cmpData(),M=S0.meta,cnt=c=>A.filter(x=>x.c==c).length,tr=cnt('ok')+cnt('hi')+cnt('lo'),aq=Object.values(S0.after).reduce((a,b)=>a+b,0),np=(SX.pl||[]).length;
 const f=SX.cf,q=SX.q.trim().toLowerCase();
 let L=A.filter(x=>f=='bad'?(x.c=='hi'||x.c=='lo'):f=='trk'?(x.c=='ok'||x.c=='hi'||x.c=='lo'):x.c==f).filter(x=>!q||(x.n+' '+x.b).toLowerCase().includes(q));
 L.sort((a,b)=>f=='bad'?Math.abs(b.diff)-Math.abs(a.diff):String(a.n).localeCompare(String(b.n),'th'));
 const bad=A.filter(x=>x.c=='hi'||x.c=='lo');
 const chip=(k,t,n)=>`<button class="tab ${f==k?'on':''}" onclick="sxCf('${k}')">${t} <small>${n}</small></button>`;
 return `<div class="card"><div class="sxg"><div><b>${tr?Math.round(cnt('ok')/tr*100):0}%</b><i>ตรงกับ SAP</i></div><div><b style="color:#d6336c">${bad.length}</b><i>ไม่ตรง</i></div><div><b>${np}</b><i>รอตัดสต็อก</i></div><div><b>${cnt('out')}</b><i>ไม่อยู่ในเว็บ</i></div></div>
 <div class="mut" style="margin-top:8px;font-size:13px">SAP ส่งออก ${esc(M.exportAt||'-')} · รวมยอดขายถึง ${ds(M.asOf)}${aq?`<br>ยอดที่คาดหวัง = SAP − ขายหลังวันนั้น (${nf(aq)} ชิ้น)`:''}</div></div>
 ${pd}${chartH(A)}
 <div class="tabs">${chip('bad','⚠️ ไม่ตรง',bad.length)}${chip('ok','✅ ตรง',cnt('ok'))}${chip('trk','ทั้งหมดที่ติดตาม',tr)}${chip('out','🧦 ไม่อยู่ในเว็บ',cnt('out'))}${chip('nosap','ไม่พบใน SAP',cnt('nosap'))}</div>
 <div class="srch" style="margin-bottom:10px"><input placeholder="ค้นหาชื่อสินค้า / บาร์โค้ด" value="${esc(SX.q)}" oninput="sxQ(this.value)"></div>
 ${f=='bad'&&bad.length?`<button class="btn big" style="width:100%;margin-bottom:12px" onclick="sxAdjAll(this)">ปรับทุกรายการที่ไม่ตรงให้เท่า SAP (${bad.length})</button>`:''}
 ${f=='out'?'<div class="mut" style="margin-bottom:8px">สินค้าที่มีใน SAP แต่ไม่อยู่ฐานข้อมูลเว็บ (เช่น ถุงเท้า) · ไม่ต้องตามล็อต ถ้าอยากติดตามให้เพิ่มในหน้า “เพิ่มสินค้า”</div>':''}
 <div class="card">${L.length?L.slice(0,300).map(rowH).join('')+(L.length>300?`<div class="mut" style="margin-top:8px">แสดง 300 จาก ${L.length} · ใช้ช่องค้นหาเพื่อกรอง</div>`:''):'<div class="mut">'+(f=='bad'?'🎉 ไม่มีรายการที่ไม่ตรง':'ไม่มีรายการ')+'</div>'}</div>`}
function rowH(x){const i=SX.cmp.indexOf(x),nm=esc(x.n);
 if(x.c=='out')return `<div class="sxr"><div class="sxn"><b>${nm}</b><small>${esc(x.b)}</small></div><div class="sxv"><i>SAP</i><b>${nf(x.s)}</b></div></div>`;
 if(x.c=='nosap')return `<div class="sxr"><div class="sxn"><b>${nm}</b><small>${esc(x.b)}</small>${lotsH(x.b)}</div><div class="sxv"><i>เว็บ</i><b>${nf(x.w)}</b></div><div class="sxd z">ไม่มีใน SAP</div></div>`;
 const pc=x.p>0?`<div class="sxcs"><span class="sxc p">⏳ รอตัด −${nf(x.p)} → เหลือ ${nf(x.wp)}</span></div>`:'';
 return `<div class="sxr"><div class="sxn"><b>${nm}</b><small>${esc(x.b)}${x.aft?` · ขายหลัง SAP −${nf(x.aft)}`:''}${x.s<0?' · SAP ติดลบ':''}</small>${pc}${lotsH(x.b)}</div><div class="sxv"><i>เว็บ</i><b>${nf(x.w)}</b></div><div class="sxv"><i>SAP</i><b>${nf(x.exp)}</b></div><div class="sxd ${x.c}">${x.diff>0?'+':''}${nf(x.diff)}</div><div class="sxa">${x.p>0?`<button class="btn alt mini" onclick="sxApply1(${i})">ตัด</button>`:''}${x.c!='ok'?`<button class="btn alt mini" onclick="sxAdj(${i})">ปรับ</button>`:''}</div></div>`}
window.sxCf=k=>{SX.cf=k;draw()};
window.sxQ=v=>{SX.q=v;const p=document.activeElement,s=p&&p.selectionStart;draw();const i=document.querySelector('#sxBody .srch input');if(i){i.focus();try{i.setSelectionRange(s,s)}catch(e){}}};
const how=r=>r.w>r.tg?'ลดตามล็อตที่หมดอายุก่อน (ล็อตที่เหลือ 0 จะย้ายลงถังขยะ)':'เพิ่มเป็นล็อต “ไม่ระบุวันหมดอายุ” (ไม่ทราบวันหมดอายุของส่วนที่เพิ่ม)';
async function doAdj(L){const r=await api({action:'sapAdjust',items:L.map(x=>({barcode:x.b,target:x.tg,was:x.w,name:x.n}))}),sk=r.res.filter(x=>x.skip=='changed').length;
 toast('ปรับแล้ว '+r.done+' รายการ'+(sk?' · ข้าม '+sk+' (มีคนแก้ระหว่างนี้ ลองใหม่)':''),4000);await load();draw()}
window.sxAdj=async i=>{const r=SX.cmp[i];if(!r)return;
 const v=await ask({t:'ปรับยอดให้เท่า SAP?',b:`<b>${esc(r.n)}</b><br>เว็บ ${nf(r.w)} → ${nf(r.tg)} ชิ้น<br><small>${how(r)}${r.p>0?`<br>ยอดขายรอตัด ${nf(r.p)} ชิ้นของสินค้านี้ ถือว่ารวมอยู่ใน SAP แล้ว (ไม่ตัดซ้ำ)`:''}</small>`,ok:'ปรับเลย'});if(v!='ok')return;
 try{await doAdj([r])}catch(e){toast(e.message)}}
window.sxAdjAll=async b=>{const L=SX.cmp.filter(x=>x.c=='hi'||x.c=='lo');if(!L.length)return;const up=L.filter(x=>x.w<x.tg).length;
 const addU=r3(L.filter(x=>x.w<x.tg).reduce((a,x)=>a+x.tg-x.w,0)),cutU=r3(L.filter(x=>x.w>x.tg).reduce((a,x)=>a+x.w-x.tg,0));
 const v=await ask({t:`ปรับ ${L.length} รายการให้เท่า SAP?`,b:`ลดยอด ${L.length-up} รายการ (−${nf(cutU)} ชิ้น) · เพิ่มยอด ${up} รายการ (+${nf(addU)} ชิ้น)<br><small>ลด = ตัดล็อตที่หมดอายุก่อน · เพิ่ม = ล็อต “ไม่ระบุวันหมดอายุ”<br>ทุกการปรับมีประวัติ และล็อตที่ถูกตัดหมดกู้คืนได้จากถังขยะ</small>`,ok:'ปรับทั้งหมด',danger:1});if(v!='ok')return;
 W(b,()=>doAdj(L.slice(0,500)))}
/* ===== v3: ยอดสุทธิ (SAP ตั้งต้น − ยอดขายหลังวันที่ SAP) + ประวัติความเคลื่อนไหวพร้อมเวลา + ส่งออก Excel/PDF ===== */
async function loadLedger(q){SX.led=await api(q?{action:'ledgerGet',_q:1}:{action:'ledgerGet'})}
function netData(){const S0=SX.sap;if(!S0||!S0.meta)return null;
 const pend=S0.pend||{},aft=S0.after||{},web={},has={};
 D.entries.forEach(e=>{web[e.barcode]=r3((web[e.barcode]||0)+e.qty);has[e.barcode]=1});
 const sap={};(S0.rows||[]).forEach(r=>{sap[r[0]]={n:r[2],g:r[3],q:r[4]}});
 const out=[];new Set([...Object.keys(sap),...Object.keys(has)]).forEach(b=>{
  const s=sap[b],w=web[b]||0,p=pend[b]||0,a=aft[b]||0,wp=Math.max(0,r3(w-p)),inWeb=(b in has)||(b in D.db);
  if(s){const net=r3(s.q-a),diff=inWeb?r3(wp-Math.max(0,net)):null;
   out.push({b,n:D.db[b]||s.n,g:s.g||'',s:s.q,a,net,w,p,wp,diff,c:!inWeb?'out':diff==0?'ok':'bad'})}
  else if(w>0)out.push({b,n:D.db[b]||b,g:'',s:null,a:0,net:wp,w,p,wp,diff:null,c:'nosap'})});
 return out}
function netView(){const A=netData();if(!A)return null;const q=(SX.nq||'').trim().toLowerCase(),f=SX.nf;
 let L=A.filter(x=>f=='has'?x.net>0:f=='zero'?x.net<=0:f=='diff'?x.c=='bad':f=='out'?x.c=='out':f=='nosap'?x.c=='nosap':true).filter(x=>!q||(x.n+' '+x.b).toLowerCase().includes(q));
 L.sort(SX.ns=='net'?(a,b)=>b.net-a.net:SX.ns=='low'?(a,b)=>a.net-b.net:(a,b)=>String(a.n).localeCompare(String(b.n),'th'));return{A,L}}
const stTxt=x=>x.c=='ok'?'ตรงกับเว็บ':x.c=='bad'?'เว็บต่าง '+(x.diff>0?'+':'')+nf(x.diff):x.c=='out'?'ไม่อยู่ในเว็บ':'ไม่มีใน SAP';
function netRow(x){const cl=x.net<0?'neg':x.net==0?'z':'';
 const w=x.c=='out'?'<span class="nt-o">ไม่อยู่ในเว็บ</span>':`<b>${nf(x.wp)}</b>${x.c=='bad'?`<em class="${x.diff>0?'hi':'lo'}">${x.diff>0?'+':''}${nf(x.diff)}</em>`:''}`;
 return `<div class="nt"><div class="sxn"><b>${esc(x.n)}</b><small>${esc(x.b)}<span class="mm"> · SAP ${x.s==null?'-':nf(x.s)}${x.a?' − ขาย '+nf(x.a):''}</span></small></div><div class="hm">${x.s==null?'-':nf(x.s)}</div><div class="hm ${x.a?'sold':''}">${x.a?'−'+nf(x.a):'0'}</div><div class="nn ${cl}">${nf(x.net)}</div><div class="nw">${w}</div></div>`}
function netListH(){const V=netView();if(!V)return'';const L=V.L,show=L.slice(0,300);
 return `<div class="mut" style="font-size:13px;margin:4px 0 6px">พบ <b>${nf(L.length)}</b> รายการ${L.length>300?' · แสดง 300 แรก (ส่งออกได้ครบทุกรายการ)':''}</div>`+
 `<div class="nt nth"><div>สินค้า</div><div class="hm">SAP ตั้งต้น</div><div class="hm">ขายหลัง SAP</div><div class="nn" style="background:none;color:inherit">สุทธิ</div><div class="nw">เว็บ</div></div>`+
 (show.length?show.map(netRow).join(''):'<div class="mut" style="padding:14px 0">ไม่มีรายการ</div>')}
/* --- ประวัติเคลื่อนไหว --- */
const kindOf=a=>/^เพิ่ม|^กู้คืน/.test(a)?'in':/^แก้/.test(a)?'edit':/^ลบ/.test(a)?'del':/SAP|^ปรับตาม/.test(a)?'sap':'sale';
const KIC={in:'➕',edit:'✏️',del:'🗑️',sale:'🛒',sap:'🧾'};
function tlAll(){const L=SX.led;if(!L)return null;
 const a=L.rows.concat(L.sap.map(s=>({ts:s.ts,t:s.t,dev:s.dev,act:'อัปโหลด SAP',tab:'',b:'',n:s.file||'ไฟล์ SAP',q:s.n,due:'',claim:'',note:s.note})));
 a.sort((x,y)=>y.ts-x.ts);return a}
function tlView(){const A=tlAll();if(!A)return null;const q=(SX.lq||'').trim().toLowerCase(),f=SX.lf;
 return{A,L:A.filter(x=>f=='all'||kindOf(x.act)==f).filter(x=>!q||[x.n,x.b,x.act,x.note,x.dev].join(' ').toLowerCase().includes(q))}}
const dayK=ts=>{if(!ts)return'';const d=new Date(ts);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const dayL=k=>{if(!k)return'ไม่ทราบเวลา';return k==dayK(Date.now())?'วันนี้':k==dayK(Date.now()-864e5)?'เมื่อวาน':ds(k)};
const hhmm=ts=>{if(!ts)return'--:--';const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
function tlQty(x){const a=x.act,q=x.q;if(q===''||q==null)return'';
 if(/^เพิ่ม/.test(a))return `<div class="tlq in">+${nf(q)}</div>`;
 if(/^ลบ/.test(a))return `<div class="tlq del">−${nf(q)}</div>`;
 if(/^แก้ไข|^ขาย|^ปรับตาม|^กู้คืน/.test(a))return `<div class="tlq">${nf(q)}<small>คงเหลือล็อต</small></div>`;
 if(a=='อัปโหลด SAP')return `<div class="tlq">${nf(q)}<small>รายการ</small></div>`;return''}
function tlRow(x){const k=kindOf(x.act);
 return `<div class="tli k-${k}" title="${esc(x.t)}"><div class="tlt">${hhmm(x.ts)}</div><div class="tlic">${KIC[k]}</div><div class="sxn"><b>${esc(x.n||x.b||'-')}</b><small><span class="tla">${esc(x.act)}</span>${x.b?esc(x.b):''}${x.due?' · หมดอายุ '+ds(x.due):''}${x.note?' · '+esc(x.note):''}</small><small class="tlw">โดย ${esc(x.dev||'-')}${x.tab?' · แท็บ '+esc(x.tab):''}</small></div>${tlQty(x)}</div>`}
function tlListH(){const V=tlView();if(!V)return'<div class="mut" style="padding:10px 0">กำลังโหลดประวัติ…</div>';
 const L=V.L,sh=L.slice(0,SX.lm);let cur='x',h='';
 sh.forEach(x=>{const k=dayK(x.ts);if(k!==cur){cur=k;h+=`<div class="tld">${dayL(k)}</div>`}h+=tlRow(x)});
 return (h||'<div class="mut" style="padding:10px 0">ไม่มีรายการ</div>')+(L.length>sh.length?`<button class="btn alt sm" style="margin:12px auto 0;display:block" onclick="sxLmore()">แสดงเพิ่ม (เหลือ ${nf(L.length-sh.length)})</button>`:'')}
/* --- หน้า ยอดสุทธิ --- */
function netH(){const S0=SX.sap;if(!S0)return'<div class="card mut">กำลังโหลด…</div>';
 if(!S0.meta)return '<div class="card"><h3>📦 ยอดสุทธิ</h3><div class="mut">ยังไม่มียอด SAP ตั้งต้นของสาขานี้ · ไปแท็บ “นำเข้า” → ข้อ 2 อัปโหลดไฟล์ SAP ก่อน แล้วระบบจะคำนวณยอดสุทธิให้ (SAP − ยอดขายหลังวันที่ SAP นับถึง)</div></div>'+tlCardH();
 const V=netView(),A=V.A,M=S0.meta,pos=A.filter(x=>x.net>0),neg=A.filter(x=>x.net<0).length,
  tot=r3(A.reduce((a,x)=>a+Math.max(0,x.net),0)),sapT=r3(A.reduce((a,x)=>a+(x.s||0),0)),aftT=r3(A.reduce((a,x)=>a+x.a,0)),webT=r3(A.reduce((a,x)=>a+x.wp,0)),
  lastSale=SX.list&&SX.list.batches&&SX.list.batches[0]?SX.list.batches[0].to:'',up=SX.led&&SX.led.sap&&SX.led.sap[0]?SX.led.sap[0].t.slice(0,16):'';
 const chip=(k,t,n)=>`<button class="tab ${SX.nf==k?'on':''}" onclick="sxNf('${k}')">${t} <small>${n}</small></button>`;
 return `<div class="card"><div class="nhd"><h3>📦 ยอดสต็อกสุทธิ ณ ปัจจุบัน</h3><div class="nxb"><button class="btn alt sm fit" onclick="sxNetXlsx(this)">📗 Excel</button><button class="btn alt sm fit" onclick="sxNetPdf()">📄 PDF</button></div></div>
 <div class="nk"><div class="nkm"><i>ยอดสุทธิรวม</i><b>${nf(tot)} ชิ้น</b><small>${nf(pos.length)} รายการที่มีของ${neg?` · ⚠️ ติดลบ ${neg}`:''}</small></div>
 <div><i>SAP ตั้งต้น</i><b>${nf(sapT)}</b><small>นับถึง ${ds(M.asOf)}${up?'<br>อัปเดต '+esc(up):''}</small></div>
 <div><i>ขายหลัง SAP</i><b style="color:#b45309">−${nf(aftT)}</b><small>${lastSale?'ขายล่าสุด '+ds(lastSale):'ยังไม่มียอดขาย'}</small></div>
 <div><i>เว็บ (หลังหักรอตัด)</i><b>${nf(webT)}</b><small>${r3(webT-tot)==0?'ตรงกับยอดสุทธิ':'ต่าง '+(webT>tot?'+':'')+nf(r3(webT-tot))}</small></div></div>
 <div class="nfx"><b>สูตร:</b> ยอดสุทธิ = <b>ยอด SAP ล่าสุด</b> (อัปโหลดทุกวันเพื่ออัปเดตยอดตั้งต้น) − <b>ยอดขายที่เกิดหลังวันที่ SAP นับถึง</b> · อัปโหลด SAP ใหม่เมื่อไร ยอดตั้งต้นและวันที่นับถึงจะเลื่อนตามอัตโนมัติ</div></div>
 <div class="card"><h3>รายการสินค้า</h3>
 <div class="tabs">${chip('all','ทั้งหมด',A.length)}${chip('has','มีของ',pos.length)}${chip('zero','หมด/ติดลบ',A.filter(x=>x.net<=0).length)}${chip('diff','ไม่ตรงเว็บ',A.filter(x=>x.c=='bad').length)}${chip('out','ไม่อยู่ในเว็บ',A.filter(x=>x.c=='out').length)}${chip('nosap','ไม่มีใน SAP',A.filter(x=>x.c=='nosap').length)}</div>
 <div class="sxtb" style="margin-top:10px"><div class="srch"><input placeholder="ค้นหาชื่อสินค้า / บาร์โค้ด" value="${esc(SX.nq)}" oninput="sxNq(this.value)"></div><select onchange="sxNs(this.value)"><option value="name" ${SX.ns=='name'?'selected':''}>เรียงตามชื่อ</option><option value="net" ${SX.ns=='net'?'selected':''}>สุทธิ มาก→น้อย</option><option value="low" ${SX.ns=='low'?'selected':''}>สุทธิ น้อย→มาก</option></select></div>
 <div id="netL">${netListH()}</div></div>`+tlCardH()}
function tlCardH(){const V=tlView(),A=V?V.A:[],n=k=>A.filter(x=>kindOf(x.act)==k).length,
 chip=(k,t,c)=>`<button class="tab ${SX.lf==k?'on':''}" onclick="sxLf('${k}')">${t} <small>${c}</small></button>`,sp=(SX.led&&SX.led.sap||[]).slice(0,5);
 return `<div class="card"><h3>🕒 ประวัติความเคลื่อนไหว <small class="mut">เพิ่ม · แก้ไข · ลบ · ตัดสต็อก · SAP พร้อมเวลา</small></h3>
 ${sp.length?`<div class="sph">${sp.map(s=>`<span>🧾 SAP ${esc(s.t.slice(0,16))} · ${esc((s.note.match(/ถึง (\d{4}-\d{2}-\d{2})/)||[])[1]?'นับถึง '+ds(s.note.match(/ถึง (\d{4}-\d{2}-\d{2})/)[1]):'')} · ${nf(s.n)} รายการ</span>`).join('')}</div>`:''}
 <div class="tabs" style="margin-top:10px">${chip('all','ทั้งหมด',A.length)}${chip('in','➕ เพิ่ม/กู้คืน',n('in'))}${chip('edit','✏️ แก้ไข',n('edit'))}${chip('del','🗑️ ลบ',n('del'))}${chip('sale','🛒 ขาย/ตัดสต็อก',n('sale'))}${chip('sap','🧾 SAP',n('sap'))}</div>
 <div class="srch" style="margin:10px 0"><input placeholder="ค้นหาชื่อสินค้า / บาร์โค้ด / ผู้ทำรายการ" value="${esc(SX.lq)}" oninput="sxLq(this.value)"></div>
 <div id="tlL">${tlListH()}</div>${SX.led&&SX.led.total>SX.led.rows.length?`<div class="mut" style="font-size:12.5px;margin-top:8px">แสดงย้อนหลัง ${nf(SX.led.rows.length)} จาก ${nf(SX.led.total)} รายการ · ดูครบทุกรายการได้ในชีท _ประวัติ</div>`:''}</div>`}
window.sxNf=k=>{SX.nf=k;draw()};
window.sxNq=v=>{SX.nq=v;const e=$('netL');if(e)e.innerHTML=netListH()};
window.sxNs=v=>{SX.ns=v;const e=$('netL');if(e)e.innerHTML=netListH()};
window.sxLf=k=>{SX.lf=k;SX.lm=80;draw()};
window.sxLq=v=>{SX.lq=v;SX.lm=80;const e=$('tlL');if(e)e.innerHTML=tlListH()};
window.sxLmore=()=>{SX.lm+=120;const e=$('tlL');if(e)e.innerHTML=tlListH()};
/* --- ส่งออก --- */
const stamp=()=>{const d=new Date();return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'_'+pad(d.getHours())+pad(d.getMinutes())};
const nowTxt=()=>{const d=new Date();return fd(d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()))+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const FLT={all:'ทั้งหมด',has:'มีของ',zero:'หมด/ติดลบ',diff:'ไม่ตรงเว็บ',out:'ไม่อยู่ในเว็บ',nosap:'ไม่มีใน SAP'};
function netSummary(V){const A=V.A,M=SX.sap.meta;return{tot:r3(A.reduce((a,x)=>a+Math.max(0,x.net),0)),sapT:r3(A.reduce((a,x)=>a+(x.s||0),0)),aftT:r3(A.reduce((a,x)=>a+x.a,0)),webT:r3(A.reduce((a,x)=>a+x.wp,0)),asOf:M.asOf,up:SX.led&&SX.led.sap&&SX.led.sap[0]?SX.led.sap[0].t:''}}
window.sxNetXlsx=b=>W(b,async()=>{const V=netView();if(!V){toast('ยังไม่มียอด SAP');return}
 if(!SX.led)try{await loadLedger(1)}catch(e){}
 const sm=netSummary(V),H=a=>a.map(v=>({v,s:'head'})),z=i=>i%2;
 const stS=x=>x.c=='ok'?['#dcfce7','#166534',1,11,'Center','#bbf7d0']:x.c=='bad'?['#fef3c7','#92400e',1,11,'Center','#fde68a']:x.c=='out'?['#e5e7eb','#4b5563',1,11,'Center','#d1d5db']:['#dbeafe','#1e40af',1,11,'Center','#bfdbfe'];
 const r1=[{h:30,c:[{v:'รายงานยอดสต็อกสุทธิ · '+(BRN||'-'),s:'title',m:9}]},{h:20,c:[{v:'จัดทำเมื่อ '+nowTxt()+' · SAP ตั้งต้นนับถึง '+ds(sm.asOf)+(sm.up?' (อัปโหลด '+sm.up.slice(0,16)+')':'')+' · ตัวกรอง: '+FLT[SX.nf]+(SX.nq?' “'+SX.nq+'”':''),s:'sub',m:9}]},
  [{v:'ยอดสุทธิรวม (ชิ้น)',s:'kl'},{v:sm.tot,s:'kvm'}],[{v:'SAP ตั้งต้นรวม',s:'kl'},{v:sm.sapT,s:'kv'}],[{v:'ขายหลัง SAP รวม',s:'kl'},{v:sm.aftT,s:'kv'}],[{v:'เว็บ (หลังหักรอตัด)',s:'kl'},{v:sm.webT,s:'kv'}],[''],
  {h:34,c:H(['บาร์โค้ด','ชื่อสินค้า','กลุ่มสินค้า','SAP ตั้งต้น','ขายหลัง SAP','ยอดสุทธิ','เว็บ (ล็อตรวม)','เว็บ (หลังหักรอตัด)','เว็บ − สุทธิ','สถานะ'])}];
 V.L.forEach((x,i)=>{const t=z(i)?'t1':'t0',n=z(i)?'n1':'n0';
  r1.push([{v:String(x.b),s:t},{v:x.n,s:t},{v:x.g,s:t},{v:x.s==null?'':x.s,s:n},{v:x.a?-x.a:0,s:x.a?['#fef3c7','#92400e',0,11,'Center','#dfe3f2','#,##0.##']:n},{v:x.net,s:x.net<0?'r':x.net==0?'z':'g'},{v:x.w,s:n},{v:x.wp,s:n},{v:x.diff==null?'':x.diff,s:x.diff?(x.diff>0?'r':'a'):n},{v:stTxt(x),s:stS(x)}])});
 r1.push([''],[{v:'ยอดสุทธิ = ยอด SAP ล่าสุด − ยอดขายที่เกิดหลังวันที่ SAP นับถึง',s:'foot',m:9}]);
 const sheets=[{name:'ยอดสุทธิ',cols:[18,42,16,13,13,13,14,18,13,18],rows:r1,freeze:8}];
 const KS={in:['#dcfce7','#166534'],edit:['#dbeafe','#1e40af'],del:['#fee2e2','#b91c1c'],sale:['#fef3c7','#92400e'],sap:['#ccfbf1','#0f766e']},T=tlView();
 if(T){const r2=[{h:28,c:[{v:'ประวัติความเคลื่อนไหว · '+(BRN||'-'),s:'title',m:8}]},{h:24,c:H(['เวลา','การกระทำ','สินค้า','บาร์โค้ด','จำนวน','วันหมดอายุ','รายละเอียด','ผู้ทำรายการ','แท็บ'])}];
  T.L.slice(0,5000).forEach((x,i)=>{const t=z(i)?'t1':'t0',k=KS[kindOf(x.act)];r2.push([{v:x.t,s:t},{v:x.act,s:[k[0],k[1],1,11,'Center','#ffffff']},{v:x.n,s:t},{v:String(x.b),s:t},{v:x.q===''?'':x.q,s:z(i)?'n1':'n0'},{v:x.due?ds(x.due):'',s:z(i)?'n1':'n0'},{v:x.note,s:t},{v:x.dev,s:t},{v:x.tab,s:t}])});
  sheets.push({name:'ประวัติเคลื่อนไหว',cols:[19,18,38,18,10,13,52,16,12],rows:r2,freeze:2})}
 const sp=(SX.led&&SX.led.sap)||[];
 if(sp.length){const r3s=[{h:28,c:[{v:'ประวัติการอัปโหลด SAP',s:'title',m:4}]},{h:24,c:H(['อัปโหลดเมื่อ','ไฟล์','จำนวนรายการ','รายละเอียด','ผู้ทำรายการ'])}];
  sp.forEach((s,i)=>{const t=z(i)?'t1':'t0';r3s.push([{v:s.t,s:t},{v:s.file,s:t},{v:s.n,s:z(i)?'n1':'n0'},{v:s.note,s:t},{v:s.dev,s:t}])});
  sheets.push({name:'ประวัติ SAP',cols:[19,34,14,62,16],rows:r3s,freeze:2})}
 out(ssBook(sheets),'ยอดสต็อกสุทธิ_'+stamp()+'.xls');toast('ส่งออก Excel แล้ว ('+V.L.length+' รายการ)')});
function printHtml(title,body){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 const d=f.contentWindow.document;d.open();
 d.write(`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>${esc(title)}</title><link href="https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;700&display=swap" rel="stylesheet"><style>
@page{size:A4;margin:11mm 9mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Prompt,"IBM Plex Sans Thai","Noto Sans Thai",Tahoma,sans-serif;font-size:11px;color:#1c2240;margin:0}
.hd{background:linear-gradient(135deg,#3730a3,#7c3aed);color:#fff;border-radius:12px;padding:13px 18px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:12px}
.hd h1{font-size:20px;margin:0 0 3px;color:#fff}.hd .sub{color:#e4e6ff;font-size:10.5px;line-height:1.5}.hd .br{flex:none;text-align:center;padding:6px 16px;border-radius:10px;background:rgba(255,255,255,.18);border:1.5px solid rgba(255,255,255,.5)}.hd .br span{display:block;font-size:9.5px;color:#e0e3ff}.hd .br b{font-size:22px}
h2{font-size:13.5px;margin:18px 0 6px;padding:5px 12px;border-radius:8px;background:#ede9fe;color:#4c1d95;border-left:6px solid #7c3aed}.fm{color:#5b6585;font-size:10.5px;margin:2px 0 6px}
.k{display:flex;gap:8px;margin:8px 0 6px}.k div{flex:1;border:1.5px solid #d9deee;border-radius:10px;padding:8px 10px}.k i{display:block;font-style:normal;font-size:10px;opacity:.85}.k b{font-size:18px}
.k .m{background:linear-gradient(135deg,#4f46e5,#7c3aed);border-color:#4f46e5;color:#fff}.k .s{background:#e0f2fe;border-color:#7dd3fc;color:#075985}.k .a{background:#fef3c7;border-color:#fcd34d;color:#92400e}.k .w{background:#dcfce7;border-color:#86efac;color:#166534}
table{width:100%;border-collapse:separate;border-spacing:0;border:1.5px solid #c7cbf5;border-radius:8px;overflow:hidden}thead{display:table-header-group}
th{background:#4f46e5;color:#fff;text-align:left;padding:6px 7px;font-size:10.5px;font-weight:600}td{padding:5px 7px;border-bottom:1px solid #e3e7f4;vertical-align:middle}tbody tr:nth-child(even) td{background:#f4f5ff}tr{page-break-inside:avoid}
.n{text-align:center;white-space:nowrap}th.n{text-align:center}.mut{color:#6f7a99;font-size:9.5px}
.c{display:inline-block;min-width:34px;padding:1px 9px;border-radius:99px;font-weight:700;text-align:center}.c.g{background:#dcfce7;color:#166534;border:1px solid #86efac;font-size:13px}.c.z{background:#e5e7eb;color:#4b5563;border:1px solid #d1d5db;font-size:13px}.c.r{background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;font-size:13px}.c.a{background:#fef3c7;color:#92400e;border:1px solid #fcd34d}
.t{display:inline-block;padding:1px 9px;border-radius:99px;font-size:9.5px;font-weight:600}.t.ok{background:#dcfce7;color:#166534}.t.bad{background:#fef3c7;color:#92400e}.t.out{background:#e5e7eb;color:#4b5563}.t.nosap{background:#dbeafe;color:#1e40af}
.t.in{background:#dcfce7;color:#166534}.t.edit{background:#dbeafe;color:#1e40af}.t.del{background:#fee2e2;color:#b91c1c}.t.sale{background:#fef3c7;color:#92400e}.t.sap{background:#ccfbf1;color:#0f766e}
.ft{margin-top:10px;padding:6px 10px;border-radius:8px;background:#f2f4fb;border:1px dashed #c9d0ea;color:#6f7a99;font-size:10px;text-align:center}
</style></head><body>${body}</body></html>`);d.close();
 let done=0;const go=()=>{if(done)return;done=1;try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast('เปิดหน้าพิมพ์ไม่ได้ ลองใช้ปุ่ม Excel แทน')}setTimeout(()=>f.remove(),90000)};
 Promise.race([(d.fonts&&d.fonts.ready)||Promise.resolve(),new Promise(r=>setTimeout(r,2500))]).then(()=>setTimeout(go,200))}
window.sxNetPdf=()=>{const V=netView();if(!V){toast('ยังไม่มียอด SAP');return}const sm=netSummary(V),T=tlView(),mv=T?T.L.slice(0,150):[];
 const rows=V.L.map(x=>`<tr><td>${esc(x.n)}<div class="mut">${esc(x.b)}</div></td><td class="n">${x.s==null?'-':nf(x.s)}</td><td class="n">${x.a?'−'+nf(x.a):'0'}</td><td class="n"><span class="c ${x.net<0?'r':x.net==0?'z':'g'}">${nf(x.net)}</span></td><td class="n">${x.c=='out'?'-':nf(x.wp)}</td><td class="n"><span class="t ${x.c}">${esc(stTxt(x))}</span></td></tr>`).join('');
 const mrows=mv.map(x=>`<tr><td style="white-space:nowrap">${esc(x.t.slice(0,16))}</td><td><span class="t ${kindOf(x.act)}">${esc(x.act)}</span></td><td>${esc(x.n||'-')}<div class="mut">${esc(x.b)}</div></td><td class="n">${x.q===''||x.q==null?'':nf(x.q)}</td><td>${esc(x.note||'')}${x.due?' · หมดอายุ '+ds(x.due):''}</td><td>${esc(x.dev||'')}</td></tr>`).join('');
 printHtml('ยอดสต็อกสุทธิ '+(BRN||''),`<div class="hd"><div><h1>รายงานยอดสต็อกสุทธิ</h1><div class="sub">จัดทำเมื่อ ${nowTxt()} · SAP ตั้งต้นนับถึง ${ds(sm.asOf)}${sm.up?' (อัปโหลด '+esc(sm.up.slice(0,16))+')':''}<br>ตัวกรอง: ${FLT[SX.nf]}${SX.nq?' “'+esc(SX.nq)+'”':''} · ${nf(V.L.length)} รายการ</div></div><div class="br"><span>สาขา</span><b>${esc(BRN||'-')}</b></div></div>
 <div class="k"><div class="m"><i>ยอดสุทธิรวม</i><b>${nf(sm.tot)} ชิ้น</b></div><div class="s"><i>SAP ตั้งต้น</i><b>${nf(sm.sapT)}</b></div><div class="a"><i>ขายหลัง SAP</i><b>−${nf(sm.aftT)}</b></div><div class="w"><i>เว็บ (หลังหักรอตัด)</i><b>${nf(sm.webT)}</b></div></div>
 <div class="fm">ยอดสุทธิ = ยอด SAP ล่าสุด − ยอดขายที่เกิดหลังวันที่ SAP นับถึง</div>
 <table><thead><tr><th>สินค้า / บาร์โค้ด</th><th class="n">SAP ตั้งต้น</th><th class="n">ขายหลัง SAP</th><th class="n">ยอดสุทธิ</th><th class="n">เว็บ</th><th class="n">สถานะ</th></tr></thead><tbody>${rows||'<tr><td colspan="6">ไม่มีรายการ</td></tr>'}</tbody></table>
 ${mrows?`<h2>🕒 ประวัติความเคลื่อนไหวล่าสุด (${mv.length} รายการ)</h2><table><thead><tr><th>เวลา</th><th>การกระทำ</th><th>สินค้า</th><th class="n">จำนวน</th><th>รายละเอียด</th><th>ผู้ทำ</th></tr></thead><tbody>${mrows}</tbody></table>`:''}
 <div class="ft">สร้างโดยระบบสต็อก · สาขา ${esc(BRN||'-')} · ${nowTxt()}</div>`)};

window.sxSapFromRows=sapFromRows;window.sxParseSales=parseSales;
})();

/* ============================================================
   js/report.js — รายงาน: เลือกรายการ · CSV · Excel · พิมพ์ PDF
   (สคริปต์ธรรมดา ไม่ใช่ ES module: ตัวแปร/ฟังก์ชันกลางใช้ร่วมกันทุกไฟล์)
   ============================================================ */
function group(f){const m={};D.entries.filter(e=>okF(e)&&(f<0||lv(days(e.due))==f)).forEach(e=>{const k=e.barcode+'|'+e.due+'|'+(e.claim||'-');(m[k]=m[k]||{...e,k,item:e.item||D.db[e.barcode]||'',qty:0}).qty+=e.qty});return Object.values(m).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1)}
let RSEL=new Set(),RG=[];
function drawRep(){
 const s=$('f2'),v=s.value||-1;s.innerHTML='<option value="-1">ทุกสถานะ</option>'+NM().map((n,i)=>`<option value="${i}">${n}</option>`).join('');s.value=v;
 const g=RG=group(+s.value),n=g.filter(e=>RSEL.has(e.k)).length,all=g.length&&n==g.length;
 $('sum').innerHTML=`<b>${g.length} รายการ / ${g.reduce((a,e)=>a+e.qty,0)} ชิ้น</b>`;
 $('rsel').innerHTML=`<span>${n?'✅ เลือกแล้ว <b>'+n+'</b> จาก '+g.length+' รายการ · ส่งออก/พิมพ์เฉพาะที่เลือก':'แตะแถวเพื่อเลือกบางรายการ · ถ้าไม่เลือก = ทั้งหมดตามตัวกรอง ('+g.length+')'}</span><button type="button" class="chipb" onclick="rSelAll(1)">เลือกทั้งหมด</button>${n?'<button type="button" class="chipb" onclick="rSelAll(0)">ล้างที่เลือก</button>':''}`;
 const sx=n?' ('+n+')':'';$('bCsv').textContent='CSV'+sx;$('bXls').textContent='Excel'+sx;$('bPrn').textContent='พิมพ์ / PDF'+sx;
 $('tb').innerHTML='<tr><th class="ck"><input type="checkbox" aria-label="เลือกทั้งหมด" '+(all?'checked':'')+' onclick="rSelAll(this.checked?1:0)"></th><th>บาร์โค้ด</th><th>ชื่อสินค้า</th><th class="n">จำนวน</th><th>หมดอายุ</th><th>สถานะ</th><th>เคลม</th></tr>'+g.map((e,i)=>`<tr class="${RSEL.has(e.k)?'sel':''}" style="--c:${COL[lv(days(e.due))]}" onclick="rTog(${i})"><td class="ck"><input type="checkbox" tabindex="-1" ${RSEL.has(e.k)?'checked':''}></td><td>${esc(e.barcode)}</td><td>${esc(e.item)}</td><td class="n">${e.qty}</td><td>${fd(e.due)}</td><td>${pill(days(e.due))}</td><td>${clPill(e.claim)}</td></tr>`).join('')}
const rTog=i=>{const k=RG[i].k;RSEL.has(k)?RSEL.delete(k):RSEL.add(k);drawRep();drawExtra()};
const rSelAll=on=>{RG.forEach(e=>on?RSEL.add(e.k):RSEL.delete(e.k));drawRep();drawExtra()};
const repRows=()=>{const g=group(+$('f2').value);return RSEL.size?g.filter(e=>RSEL.has(e.k)):g};
const dstr=()=>new Date().toISOString().slice(0,10);
function csv(){const g=repRows();if(!g.length)return toast('ไม่มีรายการให้ส่งออก');
 dl([['บาร์โค้ด','ชื่อสินค้า','จำนวน','วันหมดอายุ','เหลือ(วัน)','สถานะ','สถานะเคลม']].concat(g.map(e=>{const d=days(e.due);return[bcx(e.barcode),e.item,e.qty,fd(e.due),isNaN(d)?'':d,NM()[lv(d)],e.claim||'-']})),'รายงานสต็อก_')}
/* ===== v4: ไฟล์ Excel แบบมีสี (SpreadsheetML: หลายชีต · หัวตารางสี · แถวสลับสี · ป้ายสถานะสี) ===== */
function ssBook(sheets){
 const X=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
  hx=c=>/^#[0-9a-f]{3}$/i.test(c)?'#'+[...c.slice(1)].map(x=>x+x).join(''):c,
  ST={title:['#3730a3','#ffffff',1,17,'Left',0],sub:['#eef0ff','#4b5270',0,10,'Left',0],
   kl:['#e0e7ff','#3730a3',1,11,'Left','#c7cbf5'],kv:['#eef0ff','#1c2240',1,14,'Center','#c7cbf5','#,##0.##'],kvm:['#4f46e5','#ffffff',1,15,'Center','#4338ca','#,##0.##'],
   head:['#4f46e5','#ffffff',1,11,'Center','#4338ca'],
   t0:['#ffffff','#1c2240',0,11,'Left','#dfe3f2'],t1:['#f3f4ff','#1c2240',0,11,'Left','#dfe3f2'],
   n0:['#ffffff','#1c2240',0,11,'Center','#dfe3f2','#,##0.##'],n1:['#f3f4ff','#1c2240',0,11,'Center','#dfe3f2','#,##0.##'],
   g:['#dcfce7','#166534',1,12,'Center','#bbf7d0','#,##0.##'],z:['#e5e7eb','#4b5563',1,12,'Center','#d1d5db','#,##0.##'],r:['#fee2e2','#b91c1c',1,12,'Center','#fecaca','#,##0.##'],
   a:['#fef3c7','#92400e',1,11,'Center','#fde68a','#,##0.##'],foot:['#f2f4fb','#6b7390',0,10,'Left',0]},
  reg={},ids=[],sid=s=>{if(!s)return't0';if(typeof s=='string')return s;const k=s.join('|');if(!reg[k]){reg[k]='d'+ids.length;ids.push([reg[k],s])}return reg[k]},
  sty=(id,a)=>`<Style ss:ID="${id}"><Alignment ss:Horizontal="${a[4]}" ss:Vertical="Center" ss:WrapText="1"/>${a[5]?`<Borders>${['Bottom','Top','Left','Right'].map(p=>`<Border ss:Position="${p}" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="${hx(a[5])}"/>`).join('')}</Borders>`:''}<Font ss:FontName="Tahoma" ss:Size="${a[3]}" ss:Color="${hx(a[1])}"${a[2]?' ss:Bold="1"':''}/><Interior ss:Color="${hx(a[0])}" ss:Pattern="Solid"/>${a[6]?`<NumberFormat ss:Format="${a[6]}"/>`:''}</Style>`;
 const body=sheets.map(sh=>{const rows=sh.rows.map(r=>{const o=Array.isArray(r)?{c:r}:r;
   return `<Row${o.h?` ss:Height="${o.h}"`:''}>`+o.c.map(c=>{const d=(c&&typeof c=='object'&&!Array.isArray(c))?c:{v:c},v=d.v,id=sid(d.s||(typeof v=='number'?'n0':'t0')),m=d.m?` ss:MergeAcross="${d.m}"`:'';
    if(v===''||v==null)return `<Cell ss:StyleID="${id}"${m}/>`;
    return `<Cell ss:StyleID="${id}"${m}><Data ss:Type="${typeof v=='number'&&isFinite(v)?'Number':'String'}">${X(v)}</Data></Cell>`}).join('')+'</Row>'}).join('');
  const fz=sh.freeze?`<FreezePanes/><FrozenNoSplit/><SplitHorizontal>${sh.freeze}</SplitHorizontal><TopRowBottomPane>${sh.freeze}</TopRowBottomPane><ActivePane>2</ActivePane><Panes><Pane><Number>3</Number></Pane><Pane><Number>2</Number></Pane></Panes>`:'';
  return `<Worksheet ss:Name="${X(sh.name).slice(0,31)}"><Table>${sh.cols.map(w=>`<Column ss:Width="${Math.round(w*5.6)}"/>`).join('')}${rows}</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">${fz}</WorksheetOptions></Worksheet>`}).join('');
 const styles=Object.keys(ST).map(k=>sty(k,ST[k])).join('')+ids.map(([id,a])=>sty(id,a)).join('');
 return new Blob(['<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Tahoma" ss:Size="11"/></Style>'+styles+'</Styles>'+body+'</Workbook>'],{type:'application/vnd.ms-excel'})}
function xls(){const g=repRows();if(!g.length)return toast('ไม่มีรายการให้ส่งออก');
 const tot=g.reduce((a,e)=>a+e.qty,0),urg=g.filter(e=>lv(days(e.due))<=1).length,st=$('f2').selectedOptions[0].text,now=new Date(),
  tm=fd(now.getFullYear()+'-'+('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2))+' '+('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);
 const rows=[{h:30,c:[{v:'รายงานสินค้าใกล้หมดอายุ · '+(BRN||'-'),s:'title',m:6}]},{h:20,c:[{v:'สถานะ: '+st+' · ออกรายงานเมื่อ '+tm,s:'sub',m:6}]},
  [{v:'รายการทั้งหมด',s:'kl'},{v:g.length,s:'kvm'}],[{v:'จำนวนรวม (ชิ้น)',s:'kl'},{v:tot,s:'kv'}],[{v:'ด่วน (ภายใน '+TH[0]+' วัน)',s:'kl'},{v:urg,s:urg?'r':'g'}],[''],
  {h:24,c:['บาร์โค้ด','ชื่อสินค้า','จำนวน','วันหมดอายุ','เหลือ (วัน)','สถานะ','สถานะเคลม'].map(v=>({v,s:'head'}))}];
 g.forEach((e,i)=>{const d=days(e.due),l=lv(d),z=i%2,c=[COL[l],TX[l],1,11,'Center','#ffffff'];
  rows.push([{v:String(e.barcode),s:z?'t1':'t0'},{v:e.item||'-',s:z?'t1':'t0'},{v:e.qty,s:z?'n1':'n0'},{v:fd(e.due),s:z?'n1':'n0'},{v:isNaN(d)?'':d,s:c},{v:NM()[l],s:c},{v:e.claim||'-',s:z?'t1':'t0'}])});
 rows.push([''],[{v:'รวม '+g.length+' รายการ · '+tot+' ชิ้น',s:'foot',m:6}]);
 out(ssBook([{name:'รายงานสต็อก',cols:[20,44,11,14,12,20,18],rows,freeze:7}]),'รายงานสต็อก_'+dstr()+'.xls')}
function printRep(){const g=repRows();if(!g.length)return toast('ไม่มีรายการให้พิมพ์');
 if(inApp())toast('ถ้าไม่เด้งหน้าพิมพ์ ให้เปิดลิงก์ด้วย Chrome/Safari',5000);
 const st=$('f2').selectedOptions[0].text+(RSEL.size?' · เลือกเฉพาะ '+g.length+' รายการ':''),tot=g.reduce((a,e)=>a+e.qty,0),now=new Date(),loc='th-TH'+(S.be?'':'-u-ca-gregory'),
  dt=now.toLocaleDateString(loc,{day:'numeric',month:'long',year:'numeric'})+' เวลา '+now.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น.';
 const by=[0,1,2,3,4,5].map(l=>g.filter(e=>lv(days(e.due))==l)),qs=a=>a.reduce((s,e)=>s+e.qty,0),f0=x=>x.toLocaleString('th-TH'),cl=e=>e.claim&&e.claim!='-'?e.claim:'',hasCl=g.some(e=>cl(e));
 const urg=by[0].length+by[1].length,urgQ=qs(by[0])+qs(by[1]),near=g.find(e=>lv(days(e.due))<=1);
 const dd=d=>isNaN(d)?'-':d<0?'เกิน '+(-d)+' วัน':d==0?'วันนี้':d+' วัน';
 const LV=[['#ff3b30','#b3000f'],['#ff3b30','#d70015'],['#ff9500','#b25000'],['#ffcc00','#8a6a00'],['#34c759','#1d7a35'],['#8e8e93','#515154']];
 const kc=(t,c,bg,v,sub)=>`<div class="ak" style="--c:${c};--bg:${bg}"><div class="at"><i></i>${t}</div><b>${v}</b><span>${sub}</span></div>`;
 const wd=hasCl?['38%','12%','17%','18%','15%']:['46%','14%','20%','20%'];
 const sec=l=>!by[l].length?'':`<section class="asec" style="--c:${LV[l][0]};--t:${LV[l][1]}"><div class="ash"><b><i></i>${NM()[l]}</b><span>${by[l].length} รายการ · ${f0(qs(by[l]))} ชิ้น</span></div><table class="atb"><colgroup>${wd.map(w=>`<col style="width:${w}">`).join('')}</colgroup><thead><tr><th>สินค้า</th><th>จำนวน</th><th>วันหมดอายุ</th><th>คงเหลือ</th>${hasCl?'<th>เคลม</th>':''}</tr></thead><tbody>${by[l].map(e=>{const d=days(e.due);return `<tr><td class="an">${esc(e.item||'-')}<small>${esc(e.barcode)}</small></td><td class="aq"><b>${e.qty}</b> ชิ้น</td><td class="ad">${fd(e.due)}</td><td class="ar${d<0?' ov':''}"><i></i>${dd(d)}</td>${hasCl?`<td class="ac">${cl(e)?esc(cl(e)):''}</td>`:''}</tr>`}).join('')}</tbody></table></section>`;
 const sp='<tr><td><i class="sp"></i></td></tr>';
 $('prn').innerHTML=`<table class="pgw"><thead>${sp}</thead><tfoot>${sp}</tfoot><tbody><tr><td><div class="ap"><div class="atop"><span>${dt}</span><span class="abr">สาขา<b>${esc(BRN||'-')}</b></span></div><div class="ahd"><small>รายงานสต็อก</small><h1>รายงานสินค้าใกล้หมดอายุ</h1><p>สถานะ: ${esc(st)} · ${f0(g.length)} รายการ · ${f0(tot)} ชิ้น</p></div><div class="aks">${kc('ทั้งหมด','#0066cc','#e6f1ff',f0(g.length),'รายการ')}${kc('จำนวนรวม','#8944ab','#f3eafb',f0(tot),'ชิ้น')}${kc('หมดอายุ / ด่วน','#d70015','#ffe9e7',f0(urg),'ภายใน '+TH[0]+' วัน')}${kc('ใกล้หมด','#b25000','#fff0dc',f0(by[2].length),'ภายใน '+TH[1]+' วัน')}${kc('ปกติ','#1d7a35','#e5f6ea',f0(by[4].length),'มากกว่า '+TH[2]+' วัน')}</div>${[0,1,2,3,4,5].map(sec).join('')}<div class="aft">สาขา ${esc(BRN||'-')} · รวม ${f0(g.length)} รายการ · ${f0(tot)} ชิ้น</div></div></td></tr></tbody></table>`;
 let ps=document.getElementById('prPg');if(!ps){ps=document.createElement('style');ps.id='prPg';document.head.appendChild(ps)}
 ps.textContent='@page{@bottom-left{content:"สาขา '+String(BRN||'-').replace(/["\\\n\r<>{}]/g,'')+' · รายงานสินค้าใกล้หมดอายุ";font:9.5px Prompt,sans-serif;color:#6b7390}}';
 document.body.classList.add('prnm');setTimeout(()=>window.print(),80)}
window.addEventListener('afterprint',()=>{document.body.classList.remove('prnm');$('prn').innerHTML='';const p=document.getElementById('prPg');if(p)p.textContent=''});

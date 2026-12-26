const DB='waqf_rental_requests_v1';
const form=document.getElementById('requestForm');
const fields=[...form.querySelectorAll('input[name],select[name],textarea[name]')];
let editingId=null, deferredInstall=null;
const $=id=>document.getElementById(id);
function records(){try{return JSON.parse(localStorage.getItem(DB)||'[]')}catch{return []}}
function putRecords(v){localStorage.setItem(DB,JSON.stringify(v));renderArchive()}
function valueOfForm(){const d={};fields.forEach(el=>d[el.name]=el.value);d.neighbors=[...document.querySelectorAll('.neighbor')].map(row=>({name:row.querySelector('[name="neighborName"]').value,status:row.querySelector('[name="neighborStatus"]').value,details:row.querySelector('[name="neighborDetails"]').value}));return d}
function fillForm(d={}){fields.forEach(el=>{el.value=d[el.name]??''});$('neighbors').innerHTML='';(d.neighbors||[]).forEach(addNeighbor);editingId=d.id||null;$('saveBtn').textContent=editingId?'تحديث العملية':'حفظ العملية';}
function makeNo(){const all=records();return 'WQ-'+new Date().getFullYear()+'-'+String(all.length+1).padStart(4,'0')}
function saveCurrent(){const d=valueOfForm();if(!d.fullName?.trim()){alert('يرجى إدخال اسم طالب الاستئجار قبل الحفظ.');return null}if(!d.requestNo)d.requestNo=makeNo();if(!d.gregDate)d.gregDate=new Date().toISOString().slice(0,10);const all=records();const id=editingId||('r'+Date.now());d.id=id;d.createdAt=all.find(x=>x.id===id)?.createdAt||new Date().toISOString();d.updatedAt=new Date().toISOString();const i=all.findIndex(x=>x.id===id);if(i>=0)all[i]=d;else all.unshift(d);putRecords(all);fields.find(x=>x.name==='requestNo').value=d.requestNo;editingId=id;$('saveBtn').textContent='تحديث العملية';return d}
form.addEventListener('submit',e=>{e.preventDefault();const d=saveCurrent();if(d)alert('تم حفظ العملية في الأرشيف على هذا الجهاز.');});
function addNeighbor(v={}){const row=document.createElement('div');row.className='neighbor';row.innerHTML='<input name="neighborName" placeholder="اسم المجاور"><input name="neighborStatus" placeholder="حالة الثبوت"><input name="neighborDetails" placeholder="البيان / ملاحظات"><button type="button" aria-label="حذف">حذف</button>';row.querySelector('[name="neighborName"]').value=v.name||'';row.querySelector('[name="neighborStatus"]').value=v.status||'';row.querySelector('[name="neighborDetails"]').value=v.details||'';row.querySelector('button').onclick=()=>row.remove();$('neighbors').append(row)}
$('addNeighbor').onclick=()=>addNeighbor();
$('newBtn').onclick=()=>{if(confirm('تفريغ الحقول وبدء طلب جديد؟')){form.reset();$('neighbors').innerHTML='';editingId=null;$('saveBtn').textContent='حفظ العملية';form.elements.governorate.value='إب';form.elements.district.value='الظهار';}};
function switchView(view){document.querySelectorAll('.view').forEach(x=>x.classList.add('hidden'));$(view==='entry'?'entryView':'archiveView').classList.remove('hidden');document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.view===view));if(view==='archive')renderArchive()}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderArchive(){const all=records(),q=$('searchInput').value.trim().toLowerCase();$('archiveCount').textContent=all.length+' عملية';const filtered=all.filter(d=>[d.requestNo,d.fullName,d.idNumber,d.site,d.area,d.phone].some(v=>String(v||'').toLowerCase().includes(q)));const root=$('archiveList');root.innerHTML='';if(!filtered.length){root.innerHTML='<div class="empty">لا توجد عمليات مطابقة للبحث.</div>';return}filtered.forEach(d=>{const card=document.createElement('article');card.className='archive-card';card.innerHTML=`<div><h3>${esc(d.fullName||'طلب بدون اسم')}</h3><p>${esc(d.requestNo||'—')} · ${esc(d.site||d.area||'الموضع غير محدد')} · ${esc(d.phone||'')}</p><p>${esc(d.gregDate||'')} · ${esc(d.uzlah||'')}</p></div><div class="card-actions"><button data-act="open">فتح وتعديل</button><button data-act="pdf">تصدير PDF</button><button class="danger" data-act="delete">حذف</button></div>`;card.querySelector('[data-act="open"]').onclick=()=>{fillForm(d);switchView('entry');window.scrollTo({top:0,behavior:'smooth'})};card.querySelector('[data-act="pdf"]').onclick=()=>exportPdf(d);card.querySelector('[data-act="delete"]').onclick=()=>{if(confirm('حذف هذه العملية من الأرشيف؟'))putRecords(records().filter(x=>x.id!==d.id))};root.append(card)})}
$('searchInput').addEventListener('input',renderArchive);$('clearSearch').onclick=()=>{$('searchInput').value='';renderArchive()};
function fmtDate(v){if(!v)return '';const p=v.split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:v}
function hijriDate(){try{return new Intl.DateTimeFormat('ar-YE-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date())}catch{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic',{day:'numeric',month:'long',year:'numeric'}).format(new Date())}}
function overlay(text,style,cls=''){if(!text)return '';return `<div class="field ${cls}" style="${style}">${esc(text)}</div>`}
function header(d){const g=fmtDate(d.gregDate)||fmtDate(new Date().toISOString().slice(0,10));return `<div class="newhead"><div class="headleft"><b>التاريخ</b><span>${esc(hijriDate())} هـ</span><span>الموافق ${esc(g)} م</span></div><img src="${new URL('assets/yemen-emblem.png',location.href).href}" class="eagle"><div class="headright"><b>الجمهورية اليمنية</b><span>رئاسة الجمهورية</span><span>الهيئة العامة للأوقاف</span><span>م/إب – فرع مديرية الظهار</span></div></div>`}
function page1(d){let a='';
const items=[
[d.requestNo,'right:7%;top:15.2%;width:13%;'],[d.transaction,'right:38%;top:15.2%;width:14%;'],[d.benefit,'right:60%;top:15.2%;width:12%;'],
[d.governorate,'right:70%;top:26.5%;width:12%;'],[d.district,'right:48%;top:26.5%;width:12%;'],[d.area,'right:29%;top:26.5%;width:12%;'],[d.site,'right:7%;top:30.4%;width:27%;'],[d.landAddress,'right:42%;top:30.4%;width:35%;'],[d.areaNum,'right:8%;top:35.5%;width:15%;'],[d.areaWords,'right:30%;top:35.5%;width:19%;'],[d.waqfType,'right:53%;top:38.8%;width:18%;'],[d.fullName,'right:8%;top:44.4%;width:83%;'],[d.idNumber,'right:8%;top:49%;width:19%;'],[d.idType,'right:31%;top:49%;width:17%;'],[fmtDate(d.idIssueDate),'right:51%;top:49%;width:13%;'],[d.idIssuePlace,'right:67%;top:49%;width:20%;'],[d.phone,'right:8%;top:53%;width:24%;'],[d.job,'right:37%;top:53%;width:20%;'],[d.currentAddress,'right:8%;top:56%;width:45%;'],[d.lastReceiptNo,'right:8%;top:59%;width:22%;'],[fmtDate(d.lastReceiptDate),'right:34%;top:59%;width:18%;'],[d.notes,'right:8%;top:62.3%;width:80%;']
];items.forEach(([t,s])=>a+=overlay(t,s));return a}
function pageShared(d,n){let a='';if(n===2){a+=overlay(d.fullName,'right:12%;top:29%;width:40%;');a+=overlay(d.site,'right:12%;top:33%;width:23%;');a+=overlay(d.area,'right:43%;top:33%;width:20%;');}
if(n===3){a+=overlay(d.governorate,'right:70%;top:25%;width:12%;');a+=overlay(d.area,'right:44%;top:25%;width:20%;');a+=overlay(d.site,'right:12%;top:25%;width:25%;');}
if(n===4||n===5||n===6||n===7){a+=overlay(d.requestNo,'right:12%;top:16.2%;width:18%;');a+=overlay(d.site,'right:12%;top:25%;width:26%;');a+=overlay(d.fullName,'right:12%;top:28%;width:42%;');}
if(n===7){(d.neighbors||[]).slice(0,8).forEach((v,i)=>{let top=26.2+i*3.0;a+=overlay(v.name,`right:17%;top:${top}%;width:25%;`);a+=overlay(v.status,`right:44%;top:${top}%;width:20%;`);a+=overlay(v.details,`right:66%;top:${top}%;width:26%;`);});}
return a}

function exportPdf(data){
 const d={...data}; if(!d.requestNo)d.requestNo=makeNo(); if(!d.gregDate)d.gregDate=new Date().toISOString().slice(0,10);
 const positions=[
 [d.requestNo,'right:69%;top:10.5%;width:23%;'],[fmtDate(d.gregDate),'left:4%;top:4.5%;width:19%;'],[hijriDate(),'left:4%;top:2.5%;width:19%;'],
 [d.benefit,'right:23%;top:16.2%;width:12%;'],[d.transaction,'right:23%;top:18.7%;width:12%;'],
 [d.governorate,'right:5%;top:31.5%;width:17%;'],[d.district,'right:39%;top:31.5%;width:16%;'],[d.uzlah,'right:72%;top:31.5%;width:16%;'],
 [d.village,'right:5%;top:34.3%;width:17%;'],[d.area,'right:39%;top:34.3%;width:16%;'],[d.site,'right:5%;top:38%;width:65%;'],[d.plotName,'right:72%;top:38%;width:16%;'],
 [d.areaNum,'right:5%;top:41%;width:25%;'],[d.north,'right:72%;top:41.5%;width:12%;'],[d.south,'right:72%;top:44.2%;width:12%;'],[d.east,'right:36%;top:44.2%;width:20%;'],[d.west,'right:36%;top:41.5%;width:20%;'],
 [d.fullName,'right:5%;top:50.2%;width:25%;'],[d.surname,'right:42%;top:50.2%;width:22%;'],[d.idType,'right:73%;top:50.2%;width:18%;'],
 [d.idNumber,'right:5%;top:53.1%;width:22%;'],[fmtDate(d.idIssueDate),'right:42%;top:53.1%;width:22%;'],[d.idIssuePlace,'right:73%;top:53.1%;width:18%;'],
 [d.phone,'right:5%;top:56%;width:22%;'],[d.job,'right:42%;top:56%;width:22%;'],[d.currentAddress,'right:5%;top:59%;width:38%;'],
 [d.notes,'right:5%;top:65%;width:80%;'],[d.lastReceiptNo,'right:5%;top:68%;width:20%;'],[fmtDate(d.lastReceiptDate),'right:42%;top:68%;width:20%;'],[d.documentsCount,'right:73%;top:68%;width:15%;'],
 [d.landAddress,'right:5%;top:73%;width:80%;'],[d.waqfType,'right:5%;top:76%;width:25%;'],[d.beneficiary,'right:42%;top:76%;width:25%;']
 ];
 const overlays=positions.map(([t,s])=>t?`<div class="field" style="${s}">${esc(t)}</div>`:'').join('');
 const checks=[['زراعي',d.benefit==='زراعي','right:27%;top:16.2%;'],['بناء',d.benefit==='بناء','right:42%;top:16.2%;'],['معمورات',d.benefit==='معمورات','right:57%;top:16.2%;'],['تجاري',d.benefit==='تجاري','right:73%;top:16.2%;'],['جديد',d.transaction==='جديد','right:27%;top:18.7%;'],['تجديد',d.transaction==='تجديد','right:42%;top:18.7%;'],['تنازل',d.transaction==='تنازل','right:57%;top:18.7%;']].map(([t,on,s])=>on?`<div class="tick" style="${s}">✓</div>`:'').join('');
 const page=`<section class="page"><img class="bg" src="${new URL('assets/rental-form.png',location.href).href}">${overlays}${checks}</section>`;
 const w=window.open('','_blank'); if(!w){alert('يرجى السماح بفتح النوافذ المنبثقة حتى يتم إنشاء PDF.');return}
 w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(d.requestNo)} - استمارة طلب استئجار</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;font-family:Tahoma,Arial,sans-serif}.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#fff}.bg{position:absolute;inset:0;width:210mm;height:297mm}.field{position:absolute;z-index:2;color:#111;font-size:8pt;line-height:1.15;font-weight:700;text-align:center;white-space:normal;overflow:hidden;max-height:9mm;padding:0 .4mm}.tick{position:absolute;z-index:3;color:#111;font-size:13pt;font-weight:bold}@media screen{body{background:#ddd}.page{margin:8px auto;box-shadow:0 2px 12px #0004}}@media print{.page{margin:0;box-shadow:none}}</style></head><body>${page}<script>window.onload=()=>{const imgs=[...document.images];Promise.all(imgs.map(i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=r;i.onerror=r}))).then(()=>setTimeout(()=>window.print(),400))};<\/script></body></html>`); w.document.close();
}
$('exportBtn').onclick=()=>{const d=saveCurrent();if(d)exportPdf(d)};
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').classList.remove('hidden')});$('installBtn').onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').classList.add('hidden')};
form.elements.gregDate.value=new Date().toISOString().slice(0,10);renderArchive();

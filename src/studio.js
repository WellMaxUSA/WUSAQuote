export const sections=[['customers','Customers'],['agenda','My day'],['insights','Reports'],['inbox','Activity'],['office','Settings']];
export const extraStyles=`
.tabs{display:flex;flex-wrap:wrap;gap:4px}.tab-btn{padding:10px 14px;font-weight:550}.tab-btn.active{background:#e5edf1;border-radius:10px;border-color:transparent}.tab-pane{min-width:0}
.sheet{padding:22px;border:1px solid #dfe5e9;border-radius:16px;background:white;margin:14px 0;overflow-wrap:anywhere;min-width:0}
.sheet h2{margin-bottom:12px}.sheet p{margin:8px 0}.sheet summary{cursor:pointer;font-weight:600;min-height:40px}
.entry{border-top:1px solid #e6eaed;padding:14px 0;display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.entry>div{flex:1 1 175px;min-width:0}.entry small{white-space:pre-line}.entry button{font-size:14px}
.lane.over{outline:2px solid #497d80;outline-offset:-3px}.lane button[draggable=true]{cursor:grab}
.sheet input,.sheet textarea,.sheet select{width:100%;font-size:16px;background:#fcfdfe;color:#21384d;padding:11px;border:1px solid #cdd7de;border-radius:9px}
.sheet textarea{min-height:88px}.sheet label,dialog label{font-size:14px;text-transform:none;letter-spacing:0;color:#415669}
.sheet .grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr))}
.stat{border-left:3px solid #b1c8cc;padding:5px 15px}.stat b{display:block;font-size:23px}
#flash{position:fixed;bottom:15px;left:5%;right:5%;margin:auto;width:fit-content;max-width:90%;z-index:50;padding:12px 20px;background:#1f3b4e;color:white;border-radius:12px}
#trialInfo{padding:10px 14px;font-size:14px;background:#eaf0f3}.help{background:#f1f6f7;border-radius:12px;padding:12px;margin:12px 0}
#lanes{scroll-snap-type:x proximity}.lane button b,.lane button strong{display:block;color:#1b344a;font-size:15px}.lane button strong{margin-top:7px}.lane button small{font-size:12px}.lane .due{color:#985027}.lane{padding:10px;background:#eaf0f3}.lane>b{font-size:14px}.deal .flex{justify-content:flex-start}.deal .flex button{border-color:#dbe4e8;font-size:13px}.deal .flex button:nth-child(4){color:white;background:#2c5368}.deal{grid-template-columns:1.55fr .9fr .95fr 1fr 2.45fr}@media(max-width:850px){.deal{grid-template-columns:1fr 1fr}}.day-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px 0}.day-grid button{padding:6px 0;min-width:0;background:#f2f6f7;border:1px solid #dfe7ea;border-radius:8px;color:#294c61}.day-grid button.selected{border:2px solid #28546a}.day-grid small{font-size:11px}.day-grid b{text-align:center;font-size:12px}.lane{scroll-snap-align:start}.lane small{margin-top:5px}.lane button{background:#fff;box-shadow:0 2px 3px #18324906}
@media(max-width:750px){.tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px}.tab-btn{padding:5px 1px;font-size:13px}.sheet{padding:15px}.entry>div{flex-basis:100%}.deal .flex{display:grid;grid-template-columns:1fr 1fr}.topbar{gap:4px}.brand{overflow-wrap:anywhere}input,select{font-size:16px!important}.lane{min-width:160px}.topbar .btn-ghost{padding:6px 10px}}
`;
export function studio(ctx){
const {$,account,rows,labels,open,day,details,history,edit,draft,esc,money,total,cents,due,fields}=ctx;
const records=account.records||[],byKind=k=>records.filter(r=>r.kind===k),contacts=byKind('customer'),catalog=byKind('service'),tasks=byKind('task');
const prefs=byKind('settings')[0]||{cadence:'2,3,5',validity:'14',floor:'20',terms:'',contact:''};
const admin=account.role==='owner',editable=account.active,active=r=>open(r.status);
const button=(id,label,primary=false)=>'<button type="button" class="'+(primary?'btn':'btn-ghost')+'" id="'+id+'">'+label+'</button>';
const input=(key,title,type='text',extra='')=>'<label>'+title+'<input type="'+type+'" name="'+key+'" '+extra+'></label>';
const area=(key,title)=>'<label>'+title+'<textarea maxlength="1600" name="'+key+'"></textarea></label>';
const options=(items)=>items.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
const select=(key,title,items)=>'<label>'+title+'<select name="'+key+'">'+options(items)+'</select></label>';
const choices=values=>values.map(v=>[v,v]);
const heading=(id,title,sub,content)=>{$('tab-'+id).innerHTML='<h1>'+title+'</h1><small>'+sub+'</small>'+content};
const sheet=(title,body)=>'<div class="sheet"><h2>'+title+'</h2>'+body+'</div>';
const expandable=(title,body)=>'<details class="sheet"><summary>'+title+'</summary>'+body+'</details>';
const form=(kind,body,label)=>'<form id="'+kind+'Form"><div class="grid">'+body+'</div><button class="btn">'+label+'</button> <span role="alert"></span></form>';
const stat=(title,value)=>'<div class="stat"><small>'+title+'</small><b>'+value+'</b></div>';
const sortName=(a,b)=>a.name.localeCompare(b.name);
const flash=document.createElement('div');flash.id='flash';flash.hidden=true;flash.setAttribute('role','status');document.body.append(flash);
let timer;
function notify(msg){flash.textContent=msg;flash.hidden=false;clearTimeout(timer);timer=setTimeout(()=>flash.hidden=true,5500)}
async function request(path,body){
 const res=await fetch('/api/app/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw Error(data.error||({400:'Check the required fields.',403:'Check your session and permissions.',409:'This record changed. Reload first.',429:'Trial limit reached.'}[res.status]||'Unable to save.'));
 return data
}
function reload(id){location.replace('/app?view='+id)}
function entry(target,title,subtitle,actions=[]){
 const row=document.createElement('div');row.className='entry';
 row.innerHTML='<div><b>'+esc(title)+'</b><small>'+esc(subtitle)+'</small></div>';
 for(const [text,fn] of actions){
 const b=document.createElement('button');b.className='btn-ghost';b.type='button';b.textContent=text;
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch(err){notify(err.message)}finally{b.disabled=false}};row.append(b)}
 target.append(row)
}
function bind(kind,view,initial){
 const node=$(kind+'Form');if(!node)return;
 function load(item){
 node.reset();node.dataset.id=item.id||'';node.dataset.version=item.version||0;
 for(const el of node.elements)if(el.name&&item[el.name]!=null)el.value=item[el.name]
 }
 if(initial)load(initial);
 node.onsubmit=async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(node));
 const submit=node.querySelector('button');submit.disabled=true;
 try{
 if(kind==='customer'&&contacts.some(c=>c.id!==node.dataset.id&&match(c,data)))throw Error('A matching customer already exists. Edit the existing record.');
 await request('record',{...data,kind,id:node.dataset.id||undefined,version:+node.dataset.version||0});reload(view)
 }catch(err){node.querySelector('[role=alert]').textContent=err.message;submit.disabled=false}
 };
 return item=>{load(item);const box=node.closest('details');if(box)box.open=true;node.scrollIntoView({block:'center'});node.elements[0].focus()}
}
const digits=s=>String(s||'').replace(/\D/g,'');
const norm=s=>String(s||'').trim().toLowerCase();
function match(a,b){
 if(a.email&&b.email)return norm(a.email)===norm(b.email);
 if(digits(a.phone)&&digits(b.phone))return digits(a.phone)===digits(b.phone);
 return norm(a.name)===norm(b.name)&&!a.email&&!b.email&&!a.phone&&!b.phone
}
const customerFields=input('name','Customer','text','required maxlength="100"')+input('email','Email','email','maxlength="160"')+input('phone','Mobile','tel','maxlength="24"')+input('address','Service address')+input('source','Lead source')+input('tags','Tags')+select('preference','Preferred contact',[['','Unspecified'],...choices(['Email','SMS','Phone','WhatsApp','Do not contact'])])+area('notes','Internal notes');
const importer='<p>One estimate per row. Required headers: Customer, Job, USD. Optional: Email, Phone, Next contact (YYYY-MM-DD), Status, Reason. Up to 100 rows per batch.</p>'+button('sampleCsv','Download sample')+'<input aria-label="CSV file" type="file" id="csvFile" accept=".csv,text/csv"><div id="previewCsv"></div><button hidden class="btn" id="commitImport">Import ready rows</button><p role="status" id="importStatus"></p>';
heading('customers','Customers','Keep service addresses, contact preferences and past estimates together.',
 (editable?expandable('Add or update a customer',form('customer',customerFields,'Save customer')+button('clearCustomer','Clear form'))+expandable('Import estimates from CSV',importer):'')+
 sheet('Directory','<input id="findCustomer" placeholder="Search name, phone, address or tag" aria-label="Find customer"><div id="directory"></div>'));
const loadCustomer=bind('customer','customers');
if(editable)$('clearCustomer').onclick=()=>loadCustomer({});
const picker=document.createElement('label');
picker.innerHTML='Existing customer<select id="customerPick"><option value="">Enter details manually</option>'+options(contacts.sort(sortName).map(c=>[c.id,c.name+' · '+(c.email||c.phone||c.address||'')]))+'</select>';
fields.lead.closest('label').before(picker);
function fillCustomer(c){if(!c)return;$('customerPick').value=c.id;fields.lead.value=c.name;fields.phone.value=c.phone||'';fields.email.value=c.email||''}
$('customerPick').onchange=()=>fillCustomer(contacts.find(c=>c.id===$('customerPick').value));
const customerFor=r=>contacts.find(c=>c.id===details(r).customerId)||contacts.find(c=>match(c,{...details(r),name:r.lead_label}));
const blocked=r=>customerFor(r)?.preference==='Do not contact';
function directory(){
 const q=norm($('findCustomer').value),box=$('directory');box.replaceChildren();
 const customers=[...contacts];
 for(const r of rows){
 const d=details(r),c={name:r.lead_label,email:d.email,phone:d.phone};
 if(!customerFor(r)&&!customers.some(a=>match(a,c)))customers.push(c)
 }
 for(const c of customers.sort(sortName)){
 if(![c.name,c.address,c.tags,c.email,c.phone,c.source].some(t=>norm(t).includes(q)))continue;
 const deals=rows.filter(r=>{const d=details(r);return d.customerId?d.customerId===c.id:match(c,{...d,name:r.lead_label})});
 const actions=editable?[[c.id?'Edit customer':'Save to CRM',()=>loadCustomer(c)],['New estimate',()=>{edit(null);fillCustomer(c)}]]:[];
 const group=document.createElement('div');group.hidden=true;
 if(deals.length)actions.push(['View history',()=>group.hidden=!group.hidden]);
 entry(box,c.name,[c.email,c.phone,c.address,c.tags,c.source,c.preference,c.notes,deals.length+' estimates · '+total(deals)].filter(Boolean).join(' · '),actions);
 for(const r of deals)entry(group,details(r).job||r.lead_label,labels[r.status]+' · '+money(cents(r)),editable?[['Open',()=>edit(r)]]:[]);
 box.append(group)
 }
 if(!box.children.length)box.textContent='No customers match. Add one or import your estimates.'
}
$('findCustomer').oninput=directory;directory();
function download(name,text,type='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function parseCsv(text){
 const result=[];let row=[],value='',quoted=false;
 for(let i=0;i<text.length;i++){
 const c=text[i];
 if(c==='"'){if(quoted&&text[i+1]==='"'){value+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===','||c==='\n'||c==='\r')){row.push(value.trim());value='';if(c!==','){if(row.some(Boolean))result.push(row);row=[]}}
 else value+=c
 }
 if(quoted)throw Error('Unclosed quote in CSV.');
 row.push(value.trim());if(row.some(Boolean))result.push(row);return result
}
if(editable){
 let ready=[];
 $('sampleCsv').onclick=()=>download('wusaquote-sample.csv','Customer,Job,USD,Phone,Email,Next contact,Status\r\n"Lee, Jamie",Interior paint,1200,+12025550100,jamie@example.org,'+day(2)+',pending','text/csv');
 $('csvFile').onchange=async()=>{
 ready=[];$('commitImport').hidden=true;$('previewCsv').replaceChildren();$('importStatus').textContent='';
 try{
 const file=$('csvFile').files[0];if(!file||file.size>500000)throw Error('Select a CSV under 500 KB.');
 const [header,...data]=parseCsv(await file.text());if(!header||!data.length||data.length>100)throw Error('Provide 1 to 100 rows.');
 const h=header.map(norm);if(!['customer','job','usd'].every(k=>h.includes(k)))throw Error('Include Customer, Job and USD headers.');
 const seen=rows.map(r=>({name:r.lead_label,...details(r)}));
 let remaining=account.paid?100:Math.max(0,25-rows.length);
 for(const [index,line] of data.entries()){
 const get=k=>line[h.indexOf(k)]||'',name=get('customer'),job=get('job'),email=get('email'),phone=get('phone').replace(/^'(?=\+)/,''),n=get('usd').replace(/^\$/,'').replaceAll(',',''),value=Math.round(Number(n)*100),next=get('next contact')||day(1),status=norm(get('status'))||'pending',lost_reason=get('reason');
 const candidate={name,job,email,phone,value,next,status,lost_reason};
 const invalid=!name||!job||name.length>100||job.length>100||!/^(\d+)(\.\d{1,2})?$/.test(n)||value>1e11||!Object.hasOwn(labels,status)||status==='lost'&&!lost_reason||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/^\d{4}-\d\d-\d\d$/.test(next)||!Number.isFinite(Date.parse(next))||new Date(next).toISOString().slice(0,10)!==next;
 const duplicate=seen.some(d=>match(d,candidate)&&norm(job)===norm(d.job)&&value===d.value);
 const reason=invalid?'Invalid fields':duplicate?'Duplicate':remaining<1?'Trial limit':'Ready';
 if(reason==='Ready'){remaining--;ready.push({...candidate,key:crypto.randomUUID()});seen.push(candidate)}
 entry($('previewCsv'),'Row '+(index+2)+' · '+name,reason+' · '+job)
 }
 $('commitImport').hidden=!ready.length;$('importStatus').textContent=ready.length+' ready · '+(data.length-ready.length)+' skipped'
 }catch(err){$('importStatus').textContent=err.message}
 };
 $('commitImport').onclick=async()=>{
 $('commitImport').disabled=true;$('csvFile').disabled=true;let done=0;
 try{
 for(const c of ready){
 let person=contacts.find(d=>match(d,c));
 if(!person){const saved=await request('record',{kind:'customer',name:c.name,email:c.email,phone:c.phone,source:'CSV'});person={...c,...saved};contacts.push(person)}
 await request('recovery-log',{...c,lead:c.name,version:0,customerId:person.id,note:'Imported from CSV'});done++;$('importStatus').textContent=done+' saved'
 }
 reload('customers')
 }catch(err){$('importStatus').textContent=done+' saved. '+err.message+' Reload before retrying; completed quotes will be skipped.'}
 }
}

const serviceBody=input('name','Service','text','required maxlength="100"')+input('price','Unit price (USD)','number','required min="0" max="1000000" step=".01"')+area('scope','Reusable scope');
const settingsBody=input('contact','Business contact shown on quotes')+input('cadence','Follow-up gaps in days','text','required placeholder="2,3,5"')+input('validity','Link validity (days)','number','required min="1" max="90"')+input('floor','Minimum gross margin (%)','number','required min="0" max="100" step="0.1"')+area('terms','Default customer terms');
heading('office','Workspace settings',account.business+' · '+account.role,
 sheet('Service catalog',(editable?form('service',serviceBody,'Save service')+button('clearService','New service'):'')+'<div id="services"></div>')+
 (admin&&editable?sheet('Proposal & follow-up rules','<p>New estimates use the first gap. Recording a follow-up schedules the next gap. At the end of the sequence, review the account manually. No automatic messages.</p>'+form('settings',settingsBody,'Save rules'))+
 sheet('Team access','<small>Editors can work with all customers, estimates, tasks and reports. Viewers can read and export. Only owners manage billing, rules and members.</small>'+form('member',input('label','Team member','text','required')+select('role','Access',[['viewer','Viewer'],['editor','Editor']]),'Create access key')+'<div id="memberKey"></div><div id="team"></div>'):'')+
 sheet('License & updates','<p>WUSAQuote 1.1 · '+(account.paid?'Paid access':'Trial through '+new Date(account.expires*1000).toLocaleDateString('en-US'))+'</p><p>Customer directory, pricing tools, team access and activity history. Updates arrive when your administrator deploys a new release.</p>'+button('checkVersion','Check version')+' <span id="version"></span><p>On iPhone, open Safari, tap Share, then Add to Home Screen and Open as Web App. On Android, open Chrome, tap the menu, then Add to Home screen and Install. A connection is required to access customer records.</p>'));
$('checkVersion').onclick=async()=>{try{const data=await (await fetch('/version.json',{cache:'no-store'})).json();$('version').textContent=data.version==='1.1'?'Current version':'Refresh to update to '+data.version}catch{$('version').textContent='Check your connection.'}};
if(account.mailEnabled&&admin){
 const box=document.createElement('section');box.className='sheet';
 box.innerHTML=account.verified?'<h2>Verified sign-in email</h2>'+esc(account.verified):'<h2>Enable email sign-in</h2><input id="verifyEmail" type="email" placeholder="Owner email">'+button('verifySend','Send verification code')+'<input id="verifyCode" placeholder="Code from your inbox">'+button('verifyFinish','Verify email');
 $('tab-office').append(box);
 if(!account.verified){
 $('verifySend').onclick=async()=>{try{await request('verify-address',{email:$('verifyEmail').value});notify('Check your email.')}catch(err){notify(err.message)}};
 $('verifyFinish').onclick=async()=>{try{await request('verify-address',{code:$('verifyCode').value});reload('office')}catch(err){notify(err.message)}}
 }
}
const loadService=bind('service','office');if(editable)$('clearService').onclick=()=>loadService({});
for(const s of catalog.sort(sortName))entry($('services'),s.name,money(Math.round(s.price*100))+' · '+s.scope,editable?[['Edit service',()=>loadService(s)]]:[]);
if(admin&&editable){
 bind('settings','office',prefs);
 $('memberForm').onsubmit=async e=>{e.preventDefault();const node=e.target;node.querySelector('button').disabled=true;try{
 const res=await request('member',Object.fromEntries(new FormData(node)));
 $('memberKey').innerHTML='<p>Save this key now. Share privately with the intended user only.</p><code>'+esc(res.access)+'</code><br><a href="/app?view=office">Saved · Reload team</a>'
 }catch(err){notify(err.message);node.querySelector('button').disabled=false}};
 for(const member of account.members)entry($('team'),member.label,member.role,[['Revoke',async()=>{if(confirm('End all access for '+member.label+'?')){await request('member',{id:member.id,remove:true});reload('office')}}]])
}
const quoteChoices=rows.map(r=>[r.ref,r.lead_label+' · '+(details(r).job||money(cents(r)))]);
const taskBody=input('name','Activity','text','required')+select('ref','Estimate',[['','No estimate'],...quoteChoices])+input('date','Date','date','required')+input('time','Time','time')+select('repeat','Repeat',choices(['Once','Daily','Weekly']))+input('assignee','Assigned to')+select('state','State',choices(['Open','Done']));
heading('agenda','My day','Tasks and next contacts · local dates',
 (editable?expandable('Schedule an activity',form('task',taskBody,'Save activity')):'')+
 sheet('Daily agenda','<div class="flex">'+button('prevDay','← Previous')+button('nowDay','Today')+button('nextDay','Next →')+button('calendarExport','Export calendar')+'</div><input id="agendaDay" type="date" aria-label="Agenda date" value="'+day()+'"><label>Calendar view<select id="calendarView"><option>Week</option><option>Month</option></select></label><div class="day-grid" id="calendarGrid"></div><div id="activities"></div>')+
 sheet('Follow-up priorities','<small>Overdue first, then larger estimates. The suggested action follows the current stage.</small><div id="priority"></div>'));
const loadTask=bind('task','agenda',{date:day()});
function shift(date,n){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function agenda(){
 const date=$('agendaDay').value||day(),target=$('activities');target.replaceChildren();
 const grid=$('calendarGrid');grid.replaceChildren();
 const month=$('calendarView').value==='Month';
 const first=month?date.slice(0,8)+'01':date;
 const start=shift(first,-new Date(first+'T12:00Z').getUTCDay());
 for(const name of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']){const header=document.createElement('b');header.textContent=name;grid.append(header)}
 for(let i=0;i<(month?42:7);i++){
 const cell=shift(start,i),b=document.createElement('button');b.type='button';b.title=cell;b.className=cell===date?'selected':'';
 const n=tasks.filter(t=>t.state==='Open'&&t.date===cell).length+rows.filter(r=>active(r)&&due(r)===cell).length;
 b.innerHTML=Number(cell.slice(-2))+'<small>'+(n?n+' due':'·')+'</small>';
 if(month&&cell.slice(0,7)!==date.slice(0,7))b.style.opacity='.45';
 b.onclick=()=>{$('agendaDay').value=cell;agenda()};grid.append(b)
 }
 for(const t of tasks.filter(t=>t.state==='Open'&&(t.date===date||date===day()&&t.date<date)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))){
 const r=rows.find(r=>r.ref===t.ref);
 entry(target,t.name,[t.date,t.time,t.assignee,r?.lead_label].filter(Boolean).join(' · '),editable?[['Edit task',()=>loadTask(t)],['Complete',async()=>{
 await request('record',{...t,state:'Done'});
 if(t.repeat==='Weekly'||t.repeat==='Daily')await request('record',{...t,id:undefined,version:0,date:shift(t.date,t.repeat==='Weekly'?7:1)});
 reload('agenda')
 }]]:[])
 }
 for(const r of rows.filter(r=>active(r)&&(due(r)===date||date===day()&&due(r)<date)))entry(target,r.lead_label,due(r)+' · '+money(cents(r)),editable?[['Open quote',()=>edit(r)]]:[]);
 if(!target.children.length)target.textContent='No tasks or follow-ups scheduled.'
}
$('calendarView').onchange=agenda;$('agendaDay').onchange=agenda;
for(const [id,n] of [['prevDay',-1],['nowDay',0],['nextDay',1]])$(id).onclick=()=>{$('agendaDay').value=n?shift($('agendaDay').value||day(),n):day();agenda()};
agenda();
const activeRows=rows.filter(active).sort((a,b)=>due(a).localeCompare(due(b))||cents(b)-cents(a));
for(const r of activeRows){
 const reason=blocked(r)?'Do not contact':r.status==='replied'?'Review customer feedback':r.status==='pending'?'Review and send the estimate':'Check for a response';
 entry($('priority'),r.lead_label,due(r)+' · '+money(cents(r))+' · '+reason,editable?[['Review',()=>edit(r)]]:[])
}
$('calendarExport').onclick=()=>{
 const items=[...tasks.filter(t=>t.state==='Open'),...activeRows.map(r=>({name:'Follow up: '+r.lead_label,date:due(r),id:r.ref}))];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const lines=items.map(t=>'BEGIN:VEVENT\r\nUID:'+t.id+'@wusaquote\r\nDTSTAMP:'+stamp+'\r\nDTSTART'+(t.time?':':';VALUE=DATE:')+t.date.replaceAll('-','')+(t.time?'T'+t.time.replace(':','')+'00':'')+'\r\nSUMMARY:'+t.name.replace(/[\r\n;,\\]/g,' ')+'\r\nEND:VEVENT');
 download('follow-ups.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WUSAQuote//EN',...lines,'END:VCALENDAR'].join('\r\n'),'text/calendar')
};
const wins=rows.filter(r=>r.status==='won'),losses=rows.filter(r=>r.status==='lost'),decisionCount=wins.length+losses.length;
const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
const sum=(list,fn)=>list.reduce((v,r)=>v+fn(r),0);
const followed=wins.filter(r=>history(r).some(a=>a.note?.startsWith('Followed up:')));
const lossMap=new Map();for(const r of losses){const reason=details(r).lost_reason||'Unspecified';lossMap.set(reason,[...(lossMap.get(reason)||[]),r])}
heading('insights','Sales report','All time · USD · amounts include tax unless stated otherwise.',
 sheet('Results','<div class="grid">'+[
 ['Estimated',total(rows)],['Open',total(activeRows)],['Won',total(wins)],['Collected · recorded',money(sum(rows,r=>details(r).collected||0))],['Win rate · decided',pct(wins.length,decisionCount)],['Average win',wins.length?money(Math.round(sum(wins,cents)/wins.length)):'—'],['Lost',total(losses)],['Est. profit · wins with costs',money(sum(wins.filter(r=>details(r).cost>0),r=>Math.round(cents(r)/(1+(details(r).tax||0)/10000))-details(r).cost))],['Won after logged contact',total(followed)],['Open and overdue',total(activeRows.filter(r=>due(r)<day()))]
 ].map(v=>stat(...v)).join('')+'</div><p class="help">Win rate uses won and lost estimates only. A win after a logged contact does not prove that the follow-up caused the sale. Collections are entered manually.</p>')+
 sheet('Reasons for losing work','<div id="losses"></div>')+
 sheet('Discount impact','<div id="sim" class="grid">'+input('gross','Price before tax','number','min="0" step=".01" value="2000"')+input('cost','Job cost','number','min="0" step=".01" value="1500"')+input('discount','Discount %','number','min="0" max="100" step=".01" value="10"')+'</div><div class="help" id="impact"></div>'));
for(const [k,v] of lossMap)entry($('losses'),k,v.length+' lost · '+total(v));
if(!losses.length)$('losses').textContent='No losses recorded.';
$('sim').oninput=()=>{
 const [price,cost,discount]=[...$('sim').querySelectorAll('input')].map(i=>i.valueAsNumber);
 const net=price*(1-discount/100),profit=net-cost;
 $('impact').textContent=price>0&&cost>=0&&discount>=0&&discount<=100?'Gross profit: '+money(Math.round((price-cost)*100))+' → '+money(Math.round(profit*100))+' · Margin: '+pct(profit,net)+(price>cost?' · Profit reduction: '+pct(price-net,price-cost):'')+(profit<net*Number(prefs.floor)/100?' · Below your margin floor. Review the scope.':''):'Check your amounts.'
};$('sim').oninput();
const logFields=select('ref','Estimate',quoteChoices)+select('channel','Channel',choices(['Phone','Email','SMS','WhatsApp','In person']))+select('state','Direction',choices(['Received','Sent manually','Call note']))+area('body','Message or notes');
heading('inbox','Communication history','Manual entries and received email copies. Refresh to see new activity. Copies do not prove delivery.',
 (editable&&rows.length?expandable('Record a conversation',form('communication',logFields,'Log conversation')+'<p class="help" id="advice">Enter a customer message for a suggested next step.</p>'):'')+
 sheet('Recent activity','<div id="records"></div>'));
if($('communicationForm')){
 const log=$('communicationForm');
 log.oninput=()=>{const text=log.elements.body.value.toLowerCase();$('advice').textContent=/expensive|price|cost|budget/.test(text)?'Price objection · Compare scope before offering a discount. Review the margin in Reports.':/later|busy|next month|schedule/.test(text)?'Timing objection · Agree on a date and schedule a reminder in My day.':/stop|unsubscribe|do not contact/.test(text)?'Stop outreach. Set the customer preference to Do not contact.':'Clarify what is holding up the decision before proposing a next step.'};
 log.onsubmit=async e=>{e.preventDefault();try{await request('communication',Object.fromEntries(new FormData(log)));reload('inbox')}catch(err){notify(err.message)}}
}
const events=[...account.messages.map(m=>({...m,date:new Date(m.created*1000).toISOString(),text:m.channel+' · '+m.state+' · '+m.body})),...rows.flatMap(r=>history(r).filter(a=>a.note).map(a=>({ref:r.ref,date:a.date,text:a.note})))];
for(const e of events.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,200)){
 const r=rows.find(r=>r.ref===e.ref);
 entry($('records'),(r?.lead_label||'Estimate')+' · '+new Date(e.date).toLocaleString('en-US'),e.text,r&&active(r)&&editable&&!blocked(r)?[['Draft reply',()=>draft(r)]]:[])
}
if(!events.length)$('records').textContent='Your first note or customer response will appear here.';
const view=new URLSearchParams(location.search).get('view');
if(view)for(const tab of document.querySelectorAll('[data-tab]'))if(tab.dataset.tab===view)tab.click();
return {prefs,catalog,blocked,notify,contacts}
}
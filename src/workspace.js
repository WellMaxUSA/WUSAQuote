export const panel=`<section class="tab-pane" id="tab-challenge">
<style>
body{background:#f5f6f7;color:#233349;font:16px/1.5 "Segoe UI Variable","Segoe UI",sans-serif;--gold:#284e65;--muted:#546679;--border:#dce1e6;--inner:#f8f9fa;--text:#243448}
.topbar{background:white;color:#1c3147;border-bottom:1px solid var(--border);padding:16px max(5%,calc(50% - 560px))}
.brand{font-size:21px;letter-spacing:-.8px}.wrap{max-width:1160px;margin:18px auto 60px}
h1,h2,.card h1,.card h2{color:#1b3249!important;line-height:1.2}h1{font-size:34px;margin:6px 0 18px;font-weight:650}
.tabs{gap:4px;border-bottom:1px solid var(--border)}.tab-btn,.tab-btn.active{background:none;color:#52647a;border:0;border-bottom:2px solid transparent;border-radius:0;font-size:15px}.tab-btn.active{border-color:#284e65;color:#183852;font-weight:700}
.btn,.topbar .btn-ghost{background:#284e65;color:white;border:0}.btn:hover{background:#19364a}
.btn-ghost,.btn,button,input,select{min-height:44px;font:inherit;font-weight:550;font-size:15px}
.btn-ghost{color:#284e65;background:white;border:1px solid #d5dce2}
.flex{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}
#metrics{display:grid;grid-template-columns:repeat(3,1fr);margin:10px 0 24px;background:white;border:1px solid var(--border);border-radius:16px}
#metrics div{padding:21px 24px;min-width:0;color:#58697a;font-size:14px}
#metrics strong{display:block;color:#1e3448;font-size:clamp(22px,3vw,34px);letter-spacing:-1px;font-weight:600;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#metrics div:last-child strong{color:#246554}
#tools input{flex:2 1 200px}#tools select{flex:1 1 140px}#tools input,#tools select{margin:0;background:white}
#queue{margin:18px 0;background:white;border-radius:15px;overflow:hidden;border:1px solid var(--border)}
.deal{display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;align-items:center;gap:16px;padding:18px;border-bottom:1px solid #edf0f3;overflow-wrap:anywhere}
.deal:last-child{border:0}.deal b{font-weight:600}.deal small,small,#today{color:#53677b;display:block;font-size:14px}.deal .due{color:#96552e}
.tag{background:#eef3f6;color:#38526b;font-size:13px;border-radius:8px;padding:6px 10px;width:fit-content}.won{background:#e5f2eb;color:#265747}
dialog{margin:auto;padding:26px;border:0;border-radius:18px;width:min(640px,95vw);max-height:92dvh;color:#233349}
dialog::backdrop{background:#10243865}dialog h2{font-size:23px}
dialog input,dialog select,dialog textarea{background:white;font-weight:400;font-size:16px}dialog p{overflow-wrap:anywhere;margin:12px 0}
#history p{border-left:2px solid #d5dee6;padding-left:14px;font-size:14px}
#trialInfo{padding:14px;background:#e8eef3;border-radius:10px;margin-bottom:16px}
#trialInfo a{font-weight:600}a.btn-ghost{display:inline-flex;align-items:center;text-decoration:none}
#notice,#err{color:#943b24}button:disabled{opacity:.55}button:focus-visible,a:focus-visible{outline:3px solid #748caa}
@media(max-width:780px){.deal{grid-template-columns:1fr 1fr;gap:9px}.deal>:nth-child(even){justify-self:end}.deal .flex{grid-column:1/-1;justify-content:flex-start}.deal .flex>*{flex:1}#metrics{grid-template-columns:1fr 1fr}#metrics div{padding:13px}#metrics div:first-child{grid-column:1/-1;border-bottom:1px solid #eee}#metrics div:first-child strong{float:right;font-size:20px}.topbar{padding:12px}.wrap{padding:0 12px}.brand{font-size:18px}.topbar .btn-ghost{font-size:12px}.tabs{gap:0}dialog{padding:16px}#tools input{flex-basis:100%}h1{font-size:28px}.grid{gap:3px}}

.item{display:grid;grid-template-columns:2fr .7fr 1fr 44px;gap:6px;align-items:center}.item input{min-width:0;padding:7px}.item button{padding:0}
#lanes{display:flex;gap:12px;overflow-x:auto;padding:16px 0}.lane{background:#e8eef2;flex:1;min-width:158px;border-radius:12px;padding:12px}.lane button{width:100%;margin-top:8px;overflow-wrap:anywhere;text-align:left}.deal{grid-template-columns:1.6fr 1fr 1fr 1fr 2fr}.deal .flex{gap:4px}.deal .flex button{padding:7px;font-size:14px}
@media(max-width:850px){.deal{grid-template-columns:1fr 1fr}.item{grid-template-columns:1fr 1fr 44px}.item input:first-child{grid-column:1/-1}}
</style>
<div id="trialInfo" hidden></div>
<div class="flex"><div><small id="today"></small><h1>Quote pipeline</h1></div><button id="add" class="btn">＋ New quote</button></div>
<div id="metrics"></div>
<div class="flex" id="tools"><input type="search" id="filter" placeholder="Search customers, jobs or phone" aria-label="Search">
<select id="stage" aria-label="Stage"><option value="">All stages</option><option value="due">Due now</option><option value="open">All open</option></select>
<select id="sort" aria-label="Order"><option>Next contact</option><option>Highest value</option><option>Customer name</option></select></div>
<div id="lanes"></div><div id="queue"></div>
<div class="flex"><button id="download" class="btn-ghost">Export CSV</button><small id="count"></small></div>
<dialog id="edit"><form id="quote">
<div class="flex"><h2 id="editor">New quote</h2><button class="btn-ghost" type="button" data-close>Close</button></div>
<div class="grid">
<label>Customer<input required maxlength="100" name="lead" placeholder="Jamie Lee"></label>
<label>Job or reference<input maxlength="100" name="job" placeholder="Interior painting"></label>
<label>Mobile with country code<input type="tel" maxlength="24" name="phone" pattern="[+0-9 ()\\-]{7,24}" placeholder="+1 555 010 1234"></label>
<label>Email<input type="email" name="email" maxlength="160"></label>
<label>Estimate (USD)<input type="number" step=".01" required min="0" max="1000000000" name="amount"></label>
<label>Stage<select name="status"></select></label>
<label id="schedule">Next contact<input type="date" name="next"></label>
<label id="reason">Reason for loss<select name="lost_reason"><option value="">Choose reason</option><option>Price</option><option>Timing</option><option>No response</option><option>Competitor</option><option>Other</option></select></label></div>
<label>Activity note<input maxlength="300" name="note" placeholder="What changed?"></label>
<button class="btn">Save quote</button> <span id="notice" role="alert"></span><div id="history"></div></form></dialog>
<dialog id="compose"><div class="flex"><h2>Follow up</h2><button class="btn-ghost" data-close>Close</button></div>
<label>Approach<select id="tone"><option>Check in</option><option>Discuss price</option><option>Close the loop</option></select></label>
<textarea id="draft" aria-label="Message" style="min-height:150px"></textarea>
<p>Review before sending. Only contact customers who expect your message.</p>
<div id="copyPanel"></div><div class="flex" id="channels"></div><p id="err"></p>
<button class="btn" id="log">Record contact & set next date</button></dialog></section>`;

export function board(rows,trial,account){
// WusaCRM app.html: shared safe display and cent-based amounts
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function money(cents,cur){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:cur||'USD'}).format((cents||0)/100)}catch(_){return '$'+((cents||0)/100).toFixed(2)}}
const $=id=>document.getElementById(id), f=$('quote'), fields=f.elements;
const labels={pending:'Prepared',sent:'Contacted',replied:'In discussion',won:'Won',lost:'Lost',closed:'Closed'};
const open=s=>['pending','sent','replied'].includes(s);
const day=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
document.body.append($('edit'),$('compose'));
const estimate=enhanceEstimate(account);
const today=day();
let expired=account?!account.active:false,current=null;
const expiredNow=()=>expired;
if(account){
 const info=$('trialInfo');info.hidden=false;
 info.textContent=account.role==='viewer'?'Viewer · Read only':account.paid?'Active account · Server storage':expired?'Read only · Export your quotes below. ':'Server storage · Trial ends '+new Date(account.expires*1000).toLocaleString('en-US')+' · 25 quotes. ';
 if(account.billing){const a=document.createElement('a');a.href='/billing';a.textContent=' Billing & receipts';info.append(a)}
 if(!account.paid&&account.returnState==='pending'){
 info.textContent='Waiting for Stripe confirmation. Do not pay again. ';
 const refresh=document.createElement('a');refresh.href='/app?payment=pending';refresh.textContent='Check access';info.append(refresh)
 }else if(!account.paid&&account.role==="owner"&&expired&&account.offer&&!account.billing){
 if(account.returnState==='cancelled')info.prepend('Checkout canceled. ');
 const checkout=document.createElement('form');
 checkout.method='post';checkout.action='/checkout';checkout.style.marginTop='10px';
 checkout.innerHTML='<button class="btn" type="submit">Subscribe with Stripe · $39/month</button><p style="font-size:14px;line-height:1.55;margin:9px 0 0">Secure payment on <b>checkout.stripe.com</b>. Stripe collects your card details. WUSAQuote never receives your full card number.<br>$39 USD today, then $39 monthly until canceled. Cancel in Billing before renewal. <a href="/legal/terms">Terms</a> · <a href="/legal/privacy">Privacy</a> · <a href="/legal/refund">Refunds</a></p>';
 checkout.onsubmit=()=>{checkout.querySelector('button').disabled=true};
 window.addEventListener('pageshow',()=>{checkout.querySelector('button').disabled=false});
 info.append(checkout)}
 $('add').disabled=expired;
}
for(const [v,t] of Object.entries(labels)){for(const s of [fields.status,$('stage')])s.add(new Option(t,v))}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
$('today').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const active=r=>open(r.status),due=r=>r.next_date||today;
const history=r=>JSON.parse(r.history||'[]');
const details=r=>history(r).at(-1)||{};
const cents=r=>Math.round(r.estimated_value*100);
const total=list=>money(list.reduce((sum,r)=>sum+cents(r),0));
const list=rows.filter(active);
$('metrics').innerHTML=[['Due today or overdue',list.filter(r=>due(r)<=today).length],['Open estimates',total(list)],['Won · quoted value',total(rows.filter(r=>r.status==='won'))]].map(([t,v])=>'<div>'+t+'<strong>'+v+'</strong></div>').join('');
const tools=studio({$,account,rows,labels,open,day,details,history,edit,draft,esc,money,total,cents,due,fields});
const gaps=tools.prefs.cadence.split(',').map(Number);
function toggle(){
 const s=fields.status.value;
 $('reason').hidden=s!=='lost';fields.lost_reason.required=s==='lost';
 $('schedule').hidden=!open(s);fields.next.required=open(s);
}
fields.status.onchange=toggle;
function edit(r,contact=false){
 if(expiredNow())return location.reload();
 current=r;f.reset();$('notice').textContent='';$('history').replaceChildren();
 $('editor').textContent=r?'Update quote':'New quote';
 fields.next.value=day(gaps[0]);
 if(r){
 const d=details(r);
 fields.lead.value=r.lead_label;fields.amount.value=r.estimated_value;
 for(const k of ['job','phone','email','lost_reason'])fields[k].value=d[k]||'';
 fields.status.value=contact?'sent':r.status==='booked'?'closed':r.status;
 $('customerPick').value=d.customerId||'';
 const step=1+history(r).filter(a=>a.note?.startsWith('Followed up:')).length;
 fields.next.value=contact?day(gaps[step]||0):due(r);
 if(contact&&!gaps[step])$('notice').textContent='End of sequence. Select a new date or close the quote.';
 if(contact)fields.note.value='Followed up: '+$('draft').value.split(' Review your estimate:')[0].slice(0,275);
 for(const m of account.messages.filter(m=>m.ref===r.ref&&m.state==='BCC received')){const p=document.createElement('p');p.style.overflowWrap='anywhere';p.textContent=new Date(m.created*1000).toLocaleString()+' · BCC received · '+m.body;$('history').append(p)}
 for(const a of history(r).reverse()){let p=document.createElement('p');p.textContent=[new Date(a.date).toLocaleString(),labels[a.status]||a.status,money(a.value),a.lost_reason,a.note].filter(Boolean).join(' · ');$('history').append(p)}
 }
 const record=r?details(r):{};
 if(record.acceptedUpgrade){
 const base=record.value-record.upgrade.price-Math.round(record.upgrade.price*record.tax/10000);
 record.items=[{description:'Approved scope including tax',qty:1,price:base},{description:record.upgrade.name+' including tax',qty:1,price:record.value-base}];
 record.tax=0;record.discount=0;record.upgrade=null
 }
 estimate.load(record);toggle();$('edit').showModal()
}
$('add').onclick=()=>edit(null);
f.onsubmit=async e=>{
 e.preventDefault();if(expiredNow())return location.reload();
 const b={...estimate.values(),customerId:$('customerPick').value,key:current?.ref||crypto.randomUUID(),version:current?.version||0,lead:fields.lead.value.trim(),value:Math.round(fields.amount.valueAsNumber*100),status:fields.status.value,next:fields.next.value||today,note:fields.note.value,job:fields.job.value.trim(),phone:fields.phone.value,email:fields.email.value,lost_reason:fields.status.value==='lost'?fields.lost_reason.value:''};
 if(!b.lead)return $('notice').textContent='Enter a customer.';
 const button=f.querySelector('.btn');if(button.disabled)return;button.disabled=true;
 try{
 const res=await fetch('/api/app/recovery-log',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
 if(res.status===429){$('notice').textContent='Trial limit reached. Export your quotes.';button.disabled=false;return}
 if(res.ok){location.replace('/app');return}
 $('notice').textContent=res.status===409?'Record changed. Reload before editing.':'Not saved. Check your fields and session.'
 }catch(err){$('notice').textContent=trial?err.message:'Connection interrupted. Reload to verify.'}button.disabled=false};
function draft(r,url=""){
 if(tools.blocked(r))return tools.notify("Customer requested no contact.");
 if(expiredNow())return location.reload();
 const d=details(r),name=r.lead_label.split(/\s+/)[0],job=d.job||'your project';
 $('inClient').value=name;$('inClient').dispatchEvent(new Event('input'));
 const phone=(d.phone||'').replace(/\D/g,'');
 const box=$('channels');$('err').textContent='';
 let address='';
 const panel=$('copyPanel');panel.replaceChildren();
 if(d.email&&account.bcc&&account.verified){
 const enable=document.createElement('button');enable.className='btn-ghost';enable.textContent='Prepare CRM copy';
 const hint=document.createElement('p');hint.style.overflowWrap='anywhere';
 hint.textContent='Send from '+account.verified+'. A one-time BCC saves the subject, addresses and up to 2,000 characters in team history. No attachments or inbox access.';
 panel.append(hint,enable);
 enable.onclick=async()=>{
 if(!confirm('Do you have permission to share this email with your CRM team?'))return;
 enable.disabled=true;
 try{
 const response=await fetch('/api/app/bcc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref:r.ref,version:r.version,consent:true})});
 if(!response.ok)throw Error();
 address=(await response.json()).address;
 hint.textContent='Send from '+account.verified+' to '+d.email+'. Check BCC in your mail app. This address works once within 24 hours. Refresh history after sending.';
 const input=document.createElement('input');input.readOnly=true;input.id='bccAddress';input.value=address;input.setAttribute('aria-label','One-time BCC address');
 const copy=document.createElement('button');copy.className='btn-ghost';copy.textContent='Copy BCC';
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(address);copy.textContent='Copied'}catch{input.select()}};
 enable.replaceWith(input,copy);channels();
 }catch{enable.disabled=false;hint.textContent='Could not prepare a copy. Check the quote and reload.'}
 };
 }else if(d.email)panel.textContent=account.bcc?'CRM copies require a verified owner email in Settings.':'CRM email copies are off. Record contact manually.';
 function channels(){
 box.replaceChildren();const body=encodeURIComponent($('draft').value);
 const link=(title,href)=>{const a=document.createElement('a');a.textContent=title;a.href=href;a.className='btn-ghost';box.append(a)};
 if(phone){link('SMS','sms:+'+phone+'?body='+body);link('WhatsApp','https://wa.me/'+phone+'?text='+body);link('Call','tel:+'+phone)}
 if(d.email)link(address?'Open email with BCC':'Email','mailto:'+encodeURIComponent(d.email).replace('%40','@')+'?subject=Your%20estimate'+(address?'&bcc='+encodeURIComponent(address):'')+'&body='+body);
const copy=document.createElement('button');copy.className='btn-ghost';copy.textContent='Copy message';copy.onclick=async()=>{try{await navigator.clipboard.writeText($('draft').value);copy.textContent='Copied'}catch{$('draft').select();$('err').textContent='Copy the selected message.'}};box.append(copy)}
 $('tone').selectedIndex=0;
 $('tone').onchange=()=>{$('draft').value='Hi '+name+', '+['did you have any questions about the estimate for '+job+'? I can walk you through the details.','would it help to review the scope for '+job+' and separate the essentials from the optional work?','are you still considering '+job+', or should I close the estimate for now? Either is fine.'][$('tone').selectedIndex]+(url?' Review your estimate: '+url:'');channels()};
 $('tone').onchange();if(url){$('draft').value='Hi '+name+', here is your estimate for '+job+'. Please review the details and let me know if you have any questions. '+url;channels()}$('draft').oninput=channels;$('log').onclick=()=>{$('compose').close();edit(r,true)};$('compose').showModal()
}
function draw(){
 const stage=$('stage').value,term=$('filter').value.toLowerCase(),sort=$('sort').selectedIndex;
 const filtered=rows.filter(r=>{
 const d=details(r);
 return (!stage||(stage==='due'?active(r)&&due(r)<=today:stage==='open'?active(r):stage===(r.status==='booked'?'closed':r.status)))&&[r.lead_label,d.job,d.phone,d.email].join(' ').toLowerCase().includes(term)
 }).sort((a,b)=>sort===2?a.lead_label.localeCompare(b.lead_label):sort===1?cents(b)-cents(a):Number(active(b))-Number(active(a))||due(a).localeCompare(due(b)));
 $('lanes').replaceChildren();
 for(const [status,label] of Object.entries(labels)){
 const group=filtered.filter(r=>r.status===status);
 if(!group.length&&(!filtered.length||stage))continue;
 const lane=document.createElement('div');lane.className='lane';lane.innerHTML='<b>'+label+' · '+group.length+'</b><small>'+total(group)+'</small>';
 lane.dataset.stage=status;
 lane.ondragover=e=>{e.preventDefault();lane.classList.add('over')};lane.ondragleave=()=>lane.classList.remove('over');
 lane.ondrop=e=>{e.preventDefault();lane.classList.remove('over');const r=rows.find(x=>x.ref===e.dataTransfer.getData('text/plain'));if(!r||expired||r.status===status)return;
 edit(r);fields.status.value=status;toggle();$('notice').textContent='Review and save the stage change.'};
 for(const r of group){const card=document.createElement('button');card.className='btn-ghost';card.innerHTML='<b>'+esc(r.lead_label)+'</b><small>'+esc(details(r).job||'Estimate')+'</small><strong>'+money(cents(r))+'</strong>'+(active(r)?'<small class="'+(due(r)<=today?'due':'')+'">'+esc(due(r)===today?'Due today':(due(r)<today?'Overdue · ':'Next · ')+due(r))+'</small>':'');card.disabled=expired;card.draggable=!expired;card.ondragstart=e=>e.dataTransfer.setData("text/plain",r.ref);card.onclick=()=>edit(r);lane.append(card)}
 $('lanes').append(lane)
 }
 $('queue').replaceChildren();$('count').textContent=filtered.length+' of '+rows.length+' quotes';
 for(const r of filtered){
 const row=document.createElement('div'),d=details(r);row.className='deal';
 row.innerHTML='<div><b>'+esc(r.lead_label)+'</b><small>'+esc(d.job||r.stage||'Estimate')+'</small></div><b>'+money(cents(r))+'</b><span class="tag '+(r.status==='won'?'won':'')+'">'+esc(labels[r.status]||'Closed')+'</span><small class="'+(active(r)&&due(r)<=today?'due':'')+'">'+esc(active(r)?due(r)===today?'Due today':(due(r)<today?'Overdue · ':'')+due(r):d.lost_reason||'Complete')+'</small>';
 const actions=document.createElement('div');actions.className='flex';row.append(actions);
 function act(title,fn){const b=document.createElement('button');b.textContent=title;b.className='btn-ghost';b.onclick=fn;actions.append(b)}
 if(expired&&account.role==='owner'&&r.shared&&active(r))act('Revoke link',async()=>{
 if(!confirm('Disable this estimate link?'))return;
 const result=await fetch('/api/app/revoke-link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref:r.ref,version:r.shared})});
 if(result.ok)location.reload();else alert('Reload and verify link status.')
 });
 if(!expired){act('Edit & history',()=>edit(r));
 act('Duplicate',()=>{edit(r);current=null;$('editor').textContent='New estimate from copy';fields.status.value='pending';fields.next.value=day(gaps[0]);$('collected').value=0;$('history').replaceChildren();toggle()});if(active(r)){
 act('Draft message',()=>draft(r));
 async function share(revoke){
 if(!revoke&&tools.blocked(r))return tools.notify('Customer requested no contact.');
 if(!confirm(revoke?'Disable the current link?':'Create a private review link? This replaces any previous link. Anyone with it can respond.'))return;
 const res=await fetch('/api/app/share',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref:r.ref,version:r.version,revoke,days:tools.prefs.validity})});
 if(!res.ok)return alert('Reload and verify the current version.');
 if(revoke){r.shared=false;draw();return alert('Link disabled.')}
 const data=await res.json();r.shared=true;draw();draft(r,data.url);
 const link=document.createElement('a');link.textContent='Open estimate';link.href=data.url;link.target='_blank';link.rel='noopener';$('err').append(link)
 }
 act('Share estimate',()=>share(false));if(r.shared)act('Revoke link',()=>share(true))
 }}
 $('queue').append(row)}
 if(!filtered.length)$('queue').innerHTML='<div style="text-align:center;padding:44px 16px"><h2>'+(rows.length?'No matches':'Start with one unanswered estimate')+'</h2><small>'+(rows.length?'Try another stage or search.':'Add a customer, amount and next contact date.')+'</small></div>';
}
$('filter').oninput=draw;$('stage').onchange=draw;$('sort').onchange=draw;draw();
$('download').onclick=()=>{const csv=[['Customer','Job','Phone','Email','USD','Status','Next contact','Reason','History'],...rows.map(r=>{const d=details(r);return [r.lead_label,d.job,d.phone,d.email,r.estimated_value,r.status,active(r)?due(r):'',d.lost_reason,r.history]})].map(line=>line.map(v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');const a=document.createElement('a');a.download='quotes.csv';a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
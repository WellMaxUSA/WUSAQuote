import {billingEvent,billingPage,ready,accepting} from './billing.js';
import {receiveCopy,issueCopy,copyAddress} from './bcc.js';
import {accountMail,mailReady} from './mail.js';
import {officeAction,officeData} from './office.js';
import {mobile} from './mobile.js';
import {sha256Hex as hash,escHtml as esc,parseCookie,verifyStripeWebhook} from './security.js';
import {getRuntimeConfig} from './config.js';
import {renderMemberApp} from './pages_app.js';
import {saveQuote} from './board.js';
import {home} from './storefront.js';
import {renderLegalPage} from './pages_tsl.js';
const secret=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const now=()=>Math.floor(Date.now()/1000);
const amount=c=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const headers={'Cache-Control':'no-store','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"};
const html=(content,status=200,extra={})=>new Response(content,{status,headers:{...headers,'Content-Type':'text/html;charset=utf-8',...extra}});
const json=(data,status=200)=>Response.json(data,{status,headers});
const redirect=(location,cookie)=>new Response(null,{status:303,headers:{...headers,Location:location,...(cookie?{'Set-Cookie':cookie}:{})}});
const page=(title,body)=>`<!doctype html><html lang="en-US"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | WUSAQuote</title><style>*{box-sizing:border-box}body{background:#f4f7f8;color:#21384d;font:16px/1.55 "Segoe UI",sans-serif;margin:auto;width:min(92%,720px);overflow-wrap:anywhere}main,form{padding:clamp(16px,4vw,36px);background:white;border:1px solid #dfe6eb;border-radius:20px;margin:18px auto}form{padding:18px}h1{font-size:34px;letter-spacing:-1.3px;line-height:1.15}a{color:#254d63}button,input,textarea,.link{font:inherit;border:1px solid #cddbe0;padding:12px;border-radius:10px;margin:7px 0}input,textarea{width:100%}button,.link{display:inline-block;background:#264e64;color:white;cursor:pointer;text-decoration:none}small{display:block;color:#526775}code{display:block;padding:14px;background:#eff4f6;user-select:all}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:10px 4px;border-bottom:1px solid #e3eaee}td:last-child,th:last-child{text-align:right}@media print{form,button,.link{display:none}main{border:0}body{width:100%}}</style><main><b>WUSAQuote</b><h1>${title}</h1>${body}</main></html>`;
function login(enabled=false){return page('Your quote workspace',`<form method="post" action="/create"><h2>Start your seven-day trial</h2><label>Business name<input required maxlength="90" name="business" autocomplete="organization"></label><small>Server storage. No card or automatic charge. Save your personal access and recovery keys on the next screen.</small><button>Create workspace</button></form>
<form action="/login" method="post"><label>Access key<input required name="key" type="password" autocomplete="current-password"></label><button>Sign in</button></form>
${enabled?'<form action="/request-access" method="post"><label>Verified account email<input required type="email" name="email"></label><button>Email a sign-in code</button></form>':''}<details><summary>Lost your access key?</summary><form action="/recover" method="post"><label>Recovery key<input required name="key" type="password"></label><button>Replace keys and sign out all devices</button></form></details><p>Keep the recovery key separate. Without either key, account recovery is unavailable.</p>`)}
function extraPrice(d){
 return d.upgrade?d.upgrade.price+Math.round(d.upgrade.price*(d.tax||0)/10000):0
}
function documentPage(row,digest){
const d=JSON.parse(row.history).at(-1),items=d.items||[];
return page('Estimate for '+esc(row.lead_label),`<h2>${esc(row.business)}</h2><small>${esc(d.contact)} · Estimate #${row.id}</small><p>${esc(d.job)} · Revision ${row.shared_version}</p><small>Valid through ${new Date(row.until*1000).toUTCString()}</small>
<table><tr><th>Work</th><th>Qty</th><th>Unit</th><th>Total</th></tr>
${items.length?items.map(i=>`<tr><td>${esc(i.description)}</td><td>${i.qty}</td><td>${amount(i.price)}</td><td>${amount(i.price*i.qty)}</td></tr>`).join(''):'<tr><td colspan="3">Project</td><td>'+amount(d.value)+'</td></tr>'}</table>
<p>Discount · ${(d.discount||0)/100}%</p><p>Tax · ${(d.tax||0)/100}%</p><h2>Total USD · <span id="proposalTotal">${amount(d.value)}</span></h2><p style="white-space:pre-wrap">${esc(d.scope)}</p>
<p style="white-space:pre-wrap">${esc(d.terms)}</p><button onclick="window.print()">Print / Save PDF</button>
${d.upgrade?`<label><input form="decisionForm" type="checkbox" name="extra" value="yes" style="width:auto" onchange="document.getElementById('proposalTotal').textContent=this.checked?'${amount(d.value+extraPrice(d))}':'${amount(d.value)}'"> Add ${esc(d.upgrade.name)} · +${amount(extraPrice(d))} including tax</label>`:''}
<form id="decisionForm" method="post"><label>Your name<input name="name" required maxlength="90"></label><label>Comment or requested changes<textarea maxlength="500" name="message"></textarea></label><small>Submitting records your response and closes this link. No payment is taken.</small>
<button name="decision" value="won">Approve estimate</button> <button name="decision" value="replied">Request changes</button> <button name="decision" value="lost">Decline</button></form>`)
}
export default {email:receiveCopy,async fetch(req,env){
 try{return await route(req,env)}catch(error){if(env.LOCAL)console.error(error.message);return html(page('Request unavailable','Please reload and try again.'),500)}
}};
async function route(req,env){
const url=new URL(req.url),path=url.pathname,post=req.method==='POST',cfg=getRuntimeConfig({...env,PUBLIC_BASE_URL:url.origin});
if(url.hostname==='wellmaxusa.com'){
 if(!['/quote','/quote/'].includes(path))return fetch(req);
 if(req.method!=='GET'&&req.method!=='HEAD')return html('',405);
 return html(home({...cfg,baseUrl:'https://wellmaxusa.com/quote',appOrigin:'https://quote.wellmaxusa.com'}));
}
if(env.STAGE==='sandbox'&&path!=='/api/stripe/webhook'&&(!env.PREVIEW_KEY||req.headers.get('x-preview-key')!==env.PREVIEW_KEY))return html('Private preview',403);
if(url.hostname==='quote.wellmaxusa.com'&&path==='/')return redirect('/trial');
if(env.BILLING_MODE==='live' && env.PUBLIC_BASE_URL!==url.origin)return html(page('Use the official workspace','Open your saved WUSAQuote address.'),421);
const checkoutReady=accepting(env);
cfg.offer=checkoutReady?amount(cfg.coreCents):'';
if(!['GET','POST'].includes(req.method))return html('',405);
if(post&&path!=='/api/stripe/webhook'&&req.headers.get('origin')!==url.origin)return json({},403);
if(Number(req.headers.get('content-length'))>65536)return json({},413);
if(path==='/version.json')return json({version:'1.1'});
const asset=mobile(path);if(asset)return asset;
if(path==='/')return html(env.LOCAL?home(cfg).replace('<main>', '<main><section><form method="post" action="/create" style="padding:18px 0"><input type="hidden" name="business" value="Harbor Paint Co."><button name="demo" value="yes">Explore a sample workspace →</button> <small>Local demo · Six fictional estimates in a separate account. Use sample data only.</small></form></section>'):home(cfg));
if(['/legal/privacy','/legal/terms','/legal/refund'].includes(path))return html(renderLegalPage({cfg,type:path.split('/').pop()}));
if(path==='/robots.txt'||path==='/llms.txt')return new Response(path==='/robots.txt'?'User-agent: *\nDisallow: /app\nDisallow: /p/\nDisallow: /api/\nSitemap: '+url.origin+'/sitemap.xml':'# WUSAQuote\nContractor estimates and customer approvals.\n'+url.origin);
if(path==='/sitemap.xml')return new Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+(url.hostname==='quote.wellmaxusa.com'?'https://wellmaxusa.com/quote':url.origin+'/')+'</loc></url></urlset>',{headers:{'Content-Type':'application/xml'}});
const db=env.DB;
if(!db)return html(page('Setup required','Connect the D1 database.'),503);
const sql=(query,...args)=>db.prepare(query).bind(...args);
const unavailable=()=>html(page('Link unavailable','This estimate was updated, answered, or expired. Ask the business for a current link.'),410);
const cookie=(key,age)=>'wusa='+key+'; Path=/; Max-Age='+age+'; HttpOnly; SameSite=Lax'+(env.LOCAL?'':'; Secure');
const session=await hash(parseCookie(req.headers.get('cookie'),'wusa')||'');
if(path==='/api/stripe/webhook'&&post){
 if(!ready(env))return json({received:false},503);
 const raw=await req.text();if(!await verifyStripeWebhook(raw,req.headers.get('stripe-signature'),env.STRIPE_WEBHOOK_SECRET))return json({},400);
 const event=JSON.parse(raw);
 if(event.livemode!==(env.BILLING_MODE==='live'))return json({received:false},400);
 await billingEvent({env,sql,event,now,db});
 return json({received:true})
}
if(path.startsWith('/p/')){
 const digest=await hash(path.slice(3));
 const r=await sql("SELECT r.*,w.business,p.version AS shared_version,p.expires AS until FROM proposals p JOIN recovery_logs r ON r.order_token=p.owner AND r.ref=p.ref AND p.version<=r.version JOIN workspaces w ON w.id=p.owner WHERE p.digest=? AND p.expires>? AND r.status IN ('pending','sent','replied')",digest,now()).first();
 if(!r)return unavailable();
 const revisions=JSON.parse(r.history).slice(r.shared_version-1);
 const terms=entry=>JSON.stringify([entry.customer,entry.job,entry.scope,entry.items,entry.tax,entry.discount,entry.terms,entry.contact,entry.upgrade,entry.value]);
 if(!revisions.length||revisions.some(entry=>entry.customer!==r.lead_label||!['pending','sent'].includes(entry.status)&&entry!==revisions[0]||terms(entry)!==terms(revisions[0])))return unavailable();
 if(!post)return html(documentPage(r,digest));
 const form=await req.formData(),status=form.get('decision'),name=String(form.get('name')||'').trim().slice(0,90),comment=String(form.get('message')||'').trim().slice(0,500);
 if(!['won','lost','replied'].includes(status)||!name||status==='replied'&&!comment)return html(page('Check your response','Enter your name and describe any requested changes. <button onclick="history.back()">Back</button>'),400);
 const d=JSON.parse(r.history).at(-1),date=new Date().toISOString();
 const extra=status==='won'&&d.upgrade&&form.get('extra')==='yes'?extraPrice(d):0;
 const entry={...d,date,status,value:d.value+extra,acceptedUpgrade:extra?d.upgrade.name:null,next:date.slice(0,10),lost_reason:status==='lost'?'Customer declined':'',note:'Customer response — '+name+' · '+({won:'Approved',replied:'Changes requested',lost:'Declined'})[status]+' · '+comment+(extra?' · Added '+d.upgrade.name+' '+amount(extra):'')};
 const result=await sql("UPDATE recovery_logs SET status=?,next_date=?,estimated_value=?,version=version+1,history=json_insert(history,'$[#]',json(?)) WHERE order_token=? AND ref=? AND version=? AND EXISTS(SELECT 1 FROM proposals WHERE digest=? AND expires>?)",status,entry.next,entry.value/100,JSON.stringify(entry),r.order_token,r.ref,r.version,digest,now()).run();
 return result.meta.changes?html(page('Response received','<p>'+esc(r.business)+' · Estimate #'+r.id+'</p><p>'+esc(entry.note)+'</p><h2>'+amount(entry.value)+'</h2><small>'+esc(date)+'</small><button onclick="window.print()">Print / Save PDF</button>')):unavailable()
}
if(post&&['/create','/login','/recover'].includes(path)){
 const bucket=await hash((req.headers.get('cf-connecting-ip')||'local')+':'+Math.floor(now()/900));
 const count=await sql('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits',bucket,now()+900).first();
 if(count.hits>20)return html(page('Try again later','Please wait 15 minutes.'),429);
 const data=await req.formData(),access=secret(),recovery=secret(),key=await hash(String(data.get('key')||'').trim());
 let owner=crypto.randomUUID();
 if(path==='/create'){
 const business=String(data.get('business')||'').trim().slice(0,90);
 if(!business)return html(login(),400);
 await sql('INSERT INTO workspaces(id,business,access_hash,recovery_hash,expires) VALUES(?,?,?,?,?)',owner,business,await hash(access),await hash(recovery),now()+604800).run()
 if(env.LOCAL&&env.seed&&data.get('demo')==='yes')await env.seed(db,owner);
 }else{
 const row=await sql('SELECT id FROM workspaces WHERE '+(path==='/login'?'access_hash':'recovery_hash')+'=?',key).first();
 if(!row&&path==='/login'){
 const member=await sql('SELECT id FROM members WHERE access_hash=?',key).first();
 if(member){const sid=secret();await sql('INSERT INTO member_sessions VALUES(?,?,?)',await hash(sid),member.id,now()+604800).run();return redirect('/app',cookie(sid,604800))}
 }
 if(!row)return html(page('Invalid key','<a href="/trial">Try again</a>'),403);
 owner=row.id;
 if(path==='/recover'){
 const updated=await sql('UPDATE workspaces SET access_hash=?,recovery_hash=? WHERE id=? AND recovery_hash=?',await hash(access),await hash(recovery),owner,key).run();
 if(!updated.meta.changes)return html(login(),403);
 await sql('DELETE FROM sessions WHERE owner=?',owner).run();await sql('DELETE FROM member_sessions WHERE member IN (SELECT id FROM members WHERE owner=?)',owner).run()
 }}
 const id=secret();
 await db.batch([sql('DELETE FROM sessions WHERE expires<?',now()),sql('DELETE FROM limits WHERE expires<?',now()),sql('INSERT INTO sessions VALUES(?,?,?)',await hash(id),owner,now()+604800)]);
 const set=cookie(id,604800);
 if(path==='/login'||env.LOCAL&&data.get('demo')==='yes')return redirect('/app',set);
 return html(page('Save your keys now',`<p>Save both in your password manager. They are shown only once. Anyone with these keys can access your business records.</p><b>Access key</b><code id="access">${access}</code><b>Recovery key</b><code id="recovery">${recovery}</code><a class="link" href="/app">I saved both keys · Open workspace</a>`),200,{'Set-Cookie':set})
}
if(path==='/logout'&&post){await sql('DELETE FROM member_sessions WHERE digest=?',session).run();await sql('DELETE FROM sessions WHERE digest=?',session).run();return redirect('/trial',cookie('',0))}
let user=await sql('SELECT w.id,w.business,w.expires,w.paid FROM sessions s JOIN workspaces w ON w.id=s.owner WHERE s.digest=? AND s.expires>?',session,now()).first();
if(user)user.role='owner';
else user=await sql('SELECT w.id,w.business,w.expires,w.paid,m.role FROM member_sessions s JOIN members m ON m.id=s.member JOIN workspaces w ON w.id=m.owner WHERE s.digest=? AND s.expires>?',session,now()).first();
const billing=user?await sql('SELECT subscription,paid_until FROM billing WHERE owner=?',user.id).first():null;
if(billing?.subscription)user.paid=Number(billing.paid_until>now());
if(['/request-access','/redeem','/api/app/verify-address'].includes(path)){
 const result=await accountMail({sql,env,user,path,post,req,json,html,page,secret,now,cookie,redirect});
 return result||json({error:'Email service disabled or unavailable.'},403)
}
if(!user){
  if(path==='/app'||path==='/checkout'||path.startsWith('/billing')){
    return html(page('Sign back in','<p>Your records are saved. Use your existing workspace key to continue. If you already paid, check Billing before trying again.</p><form action="/login" method="post"><label>Access key<input required name="key" type="password" autocomplete="current-password"></label><button>Sign in</button></form><a href="/trial">Recover access or create a workspace</a>'),401)
  }
  return post?json({},403):html(login(mailReady(env)));
}
if(path==='/trial'||path==='/trial/')return redirect('/app');
const active=!!user.paid||user.expires>now();
if(path==='/checkout'||path==='/billing'||path.startsWith('/billing/'))return billingPage({env,user,sql,path,post,url,html,page,redirect,now});
if(path==='/app'){
 const rows=(await sql('SELECT id,ref,version,lead_label,status,next_date,estimated_value,history,(SELECT p.version FROM proposals p WHERE p.owner=recovery_logs.order_token AND p.ref=recovery_logs.ref AND p.expires>?) AS shared FROM recovery_logs WHERE order_token=? ORDER BY id DESC',now(),user.id).all()).results;
 return html(renderMemberApp({cfg,order:{trade:'painting',business_name:user.business,country:'US',order_token:''},recoveryLogs:rows,account:{billing:user.role==='owner'&&!!billing?.subscription,offer:cfg.offer,returnState:url.searchParams.get('payment')==='pending'?'pending':url.searchParams.get('payment')==='cancelled'?'cancelled':'',bcc:Boolean(copyAddress(env)),mailEnabled:mailReady(env),verified:user.role==="owner"?(await sql("SELECT address FROM verified_emails WHERE owner=?",user.id).first())?.address||"": "",...await officeData(sql,user),active:active&&user.role!=='viewer',paid:user.paid,expires:user.expires}}))
}
if(post&&path==='/api/app/revoke-link'&&user.role==='owner'){
 const {ref,version}=await req.json();
 await sql('DELETE FROM proposals WHERE owner=? AND ref=? AND version=?',user.id,ref,version).run();
 return json({ok:true})
}
if(!active||user.role==="viewer")return json({error:'Trial ended'},403);
if(post&&path.startsWith('/api/app/')){
 const b=await req.json();
 const action=await officeAction({sql,user,b,json,secret,path});if(action)return action;
 if(path==='/api/app/recovery-log'){
 if(b.customerId&&!(await sql("SELECT id FROM office_records WHERE owner=? AND kind='customer' AND id=?",user.id,b.customerId).first()))return json({},400);
 delete b.prior;
 if(!user.paid&&!b.version&&(await sql('SELECT count(*) AS n FROM recovery_logs WHERE order_token=?',user.id).first()).n>=25)return json({error:'Trial limit reached'},429);
 const status=await saveQuote(db,user.id,b);return json({ok:status===200},status)
 }
 if(path==='/api/app/bcc')return issueCopy({env,sql,user,b,json,secret});
 if(path==='/api/app/share'){
 const r=await sql("SELECT version FROM recovery_logs WHERE order_token=? AND ref=? AND version=? AND status IN ('pending','sent','replied')",user.id,b.ref,b.version).first();
 if(!r)return json({},409);
 if(b.revoke){await sql('DELETE FROM proposals WHERE owner=? AND ref=?',user.id,b.ref).run();return json({ok:true})}
 const id=secret();
 await sql('INSERT OR REPLACE INTO proposals VALUES(?,?,?,?,?)',await hash(id),user.id,b.ref,b.version,now()+86400*Math.max(1,Math.min(90,Math.trunc(+b.days||14)))).run();
 return json({url:url.origin+'/p/'+id})
 }}
return html(page('Page not found','<a href="/app">Workspace</a>'),404)
}

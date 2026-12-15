import {sha256Hex as hash} from './security.js';
const valid=email=>typeof email==='string'&&email.length<=160&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);
export function mailReady(env){
 return Boolean(env.EMAIL?.send&&valid(env.MAIL_FROM)&&Number.isSafeInteger(+env.MAIL_DAILY_CAP)&&+env.MAIL_DAILY_CAP>0)
}
// Match the WUSAMail sender contract without sharing its tenant database.
async function send(env,sql,key,to,subject,text){
 const day=Math.floor(Date.now()/86400000);
 for(const [scope,max] of [[key,5],['all',+env.MAIL_DAILY_CAP]]){
 const row=await sql('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<? RETURNING hits','mail:'+day+':'+scope,(day+1)*86400,max).first();
 if(!row)return false
 }
 try{await env.EMAIL.send({from:env.MAIL_FROM,to:[to],subject,text});return true}catch{return false}
}
export async function accountMail({sql,env,user,path,post,req,json,html,page,secret,now,cookie,redirect}){
 if(!mailReady(env)||!post)return null;
 if(path==='/request-access'){
 const data=await req.formData(),email=String(data.get('email')||'').trim().toLowerCase();
 const found=valid(email)&&await sql('SELECT owner FROM verified_emails WHERE address=?',email).first();
 if(found)await challenge(found.owner,email,'login');
 return html(page('Check your email','<form method="post" action="/redeem"><p>If the address is verified and delivery is available, a single-use code will arrive. It expires in 15 minutes.</p><input name="code" required placeholder="One-time code"><button>Open workspace</button></form><a href="/trial">Use an access key</a>'))
 }
 if(path==='/redeem'){
 const digest=await hash(String((await req.formData()).get('code')||'').trim());
 const row=await sql("DELETE FROM email_codes WHERE digest=? AND purpose='login' AND expires>? RETURNING owner,address",digest,now()).first();
 if(!row||!await sql('SELECT owner FROM verified_emails WHERE owner=? AND address=?',row.owner,row.address).first())return html(page('Code expired or invalid','<a href="/trial">Request another code</a>'),403);
 const id=secret();
 await sql('INSERT INTO sessions VALUES(?,?,?)',await hash(id),row.owner,now()+604800).run();
 return redirect('/app',cookie(id,604800))
 }
 if(!user||user.role!=='owner')return null;
 async function challenge(owner,email,purpose){
 const code=secret().slice(0,32),digest=await hash(code);
 await sql('DELETE FROM email_codes WHERE expires<=?',now()).run();
 await sql('INSERT INTO email_codes VALUES(?,?,?,?,?)',digest,owner,email,purpose,now()+900).run();
 const ok=await send(env,sql,'access:'+owner,email,'WUSAQuote account code','Your WUSAQuote '+(purpose==='login'?'sign-in':'verification')+' code is '+code+'. It expires in 15 minutes. Never share it. Ignore this email if you did not request it.');
 if(!ok)await sql('DELETE FROM email_codes WHERE digest=?',digest).run();
 return ok
 }
 if(path==='/api/app/verify-address'){
 const b=await req.json(),email=String(b.email||'').trim().toLowerCase();
 if(b.code){
 const row=await sql("DELETE FROM email_codes WHERE digest=? AND purpose='verify' AND owner=? AND expires>? RETURNING address",await hash(String(b.code).trim()),user.id,now()).first();
 if(!row)return json({error:'Invalid or expired code.'},400);
 const saved=await sql('INSERT OR IGNORE INTO verified_emails VALUES(?,?)',user.id,row.address).run();
 return saved.meta.changes?json({verified:true}):json({error:'Address or account already linked.'},409)
 }
 if(!valid(email))return json({error:'Enter a valid address.'},400);
 return await challenge(user.id,email,'verify')?json({ok:true}):json({error:'Delivery unavailable or daily limit reached.'},429)
 }
 return null
}

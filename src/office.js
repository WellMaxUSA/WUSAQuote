import {sha256Hex} from './security.js';
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
const email=s=>!s||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export async function officeData(sql,user){
 const records=(await sql("SELECT kind,id,data,version FROM office_records WHERE owner=?",user.id).all()).results.map(r=>({...JSON.parse(r.data),kind:r.kind,id:r.id,version:r.version}));
 const members=user.role==='owner'?(await sql('SELECT id,label,role FROM members WHERE owner=?',user.id).all()).results:[];
 const messages=(await sql('SELECT ref,channel,body,state,created FROM communications WHERE owner=? ORDER BY created DESC LIMIT 200',user.id).all()).results;
 return {records,members,messages,role:user.role,business:user.business}
}
export async function officeAction({sql,user,b,json,secret,path}){
 const owner=user.id,admin=user.role==='owner';
 if(path==='/api/app/member'){
 if(!admin)return json({},403);
 if(b.remove&&validId(b.id)){
 await sql('DELETE FROM member_sessions WHERE member IN (SELECT id FROM members WHERE id=? AND owner=?)',b.id,owner).run();
 await sql('DELETE FROM members WHERE id=? AND owner=?',b.id,owner).run();return json({ok:true})}
 if(!['editor','viewer'].includes(b.role)||!String(b.label||'').trim())return json({},400);
 const access=secret();
 await sql('INSERT INTO members VALUES(?,?,?,?,?)',crypto.randomUUID(),owner,String(b.label).trim().slice(0,80),b.role,await sha256Hex(access)).run();
 return json({access})
 }
 if(path==='/api/app/communication'){
 if(!['Phone','Email','SMS','WhatsApp','In person'].includes(b.channel)||!String(b.body||'').trim()||!['Received','Sent manually','Call note'].includes(b.state))return json({},400);
 const result=await sql('INSERT INTO communications(id,owner,ref,channel,body,state) SELECT ?,order_token,ref,?,?,? FROM recovery_logs WHERE order_token=? AND ref=?',crypto.randomUUID(),b.channel,String(b.body).slice(0,2000),b.state,owner,b.ref).run();
 return json({ok:!!result.meta.changes},result.meta.changes?200:404)
 }
 if(path!=='/api/app/record')return null;
 const fields={customer:['name','email','phone','address','tags','source','notes','preference'],service:['name','price','scope'],settings:['contact','terms','cadence','validity','floor','website'],task:['name','date','time','ref','state','repeat','assignee']};
 const kind=b.kind;if(!Object.hasOwn(fields,kind))return json({},400);
 if(kind==='settings'&&!admin)return json({},403);
 const id=kind==='settings'?'profile':b.id||crypto.randomUUID();
 if(kind!=='settings'&&!validId(id))return json({},400);
 const d={};for(const k of fields[kind])d[k]=String(b[k]??'').trim().slice(0,['terms','notes','scope'].includes(k)?1600:180);
 if(kind==='settings'){
 if(!/^\d{1,2}(,\s*\d{1,2}){0,6}$/.test(d.cadence)||d.cadence.split(',').some(n=>+n<1)||!/^\d{1,2}$/.test(d.validity)||+d.validity<1||!(+d.floor>=0&&+d.floor<=100))return json({},400)
 }else if(!d.name||!email(d.email))return json({},400);
 if(kind==='service'&&(!d.price||!Number.isFinite(+d.price)||+d.price<0||+d.price>1000000))return json({},400);
 if(kind==='task'&&(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!['Open','Done'].includes(d.state)))return json({},400);
 const data=JSON.stringify(d);
 const res=b.version?await sql('UPDATE office_records SET version=version+1,data=? WHERE owner=? AND kind=? AND id=? AND version=?',data,owner,kind,id,b.version).run():
 await sql('INSERT OR IGNORE INTO office_records(owner,kind,id,data) VALUES(?,?,?,?)',owner,kind,id,data).run();
 return res.meta.changes?json({id,version:(b.version||0)+1}):json({error:'Record changed. Reload before editing.'},409)
}
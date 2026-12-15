export async function saveQuote(db,token,b){
 const label=String(b.lead||'').trim(), value=b.value, next=b.next, status=b.status;
 if(!label||label.length>120||!Number.isSafeInteger(value)||value<0||value>1e11||
 !['pending','sent','replied','won','lost','closed'].includes(status)||
 !/^[a-f0-9-]{36}$/.test(b.key)||!Number.isSafeInteger(b.version)||b.version<0||
 !/^\d{4}-\d\d-\d\d$/.test(next)||!Number.isFinite(Date.parse(next))||new Date(next).toISOString().slice(0,10)!==next)return 400;
 if(status==="lost"&&!b.lost_reason)return 400;
 const items=b.items||[],tax=b.tax??0;
 if(!Array.isArray(items)||items.length>40||!Number.isInteger(tax)||tax<0||tax>10000||items.some(i=>!i||typeof i.description!=='string'||!i.description.trim()||i.description.length>100||!Number.isInteger(i.qty)||i.qty<1||i.qty>10000||!Number.isInteger(i.price)||i.price<0||i.price>100000000))return 400;
 const subtotal=items.reduce((sum,i)=>sum+i.qty*i.price,0);
 const discount=b.discount??0,cost=b.cost??0,collected=b.collected??0;
 if(![discount,cost,collected].every(n=>Number.isSafeInteger(n)&&n>=0)||discount>10000||cost>1e11||collected>value||(!items.length&&discount))return 400;
 const net=subtotal-Math.round(subtotal*discount/10000);
 if(items.length&&value!==net+Math.round(net*tax/10000))return 400;
 const upgrade=b.upgrade?{name:String(b.upgrade.name||'').trim().slice(0,100),price:b.upgrade.price}:null;
 if(upgrade&&(!upgrade.name||!Number.isInteger(upgrade.price)||upgrade.price<0||upgrade.price>100000000))return 400;
 const entry=JSON.stringify({upgrade,customer:label,customerId:String(b.customerId||"").slice(0,36),terms:String(b.terms||"").slice(0,1600),contact:String(b.contact||"").slice(0,180),discount,cost,collected,items,tax,scope:String(b.scope||'').slice(0,1600),job:String(b.job||"").slice(0,100),phone:String(b.phone||"").slice(0,24),email:String(b.email||"").slice(0,160),lost_reason:status==="lost"?String(b.lost_reason).slice(0,80):"",date:new Date().toISOString(),status,value,next,note:String(b.note||'').slice(0,300)});
 const prior=Array.isArray(b.prior)?b.prior:[];
 if(prior.length>250||JSON.stringify(prior).length>200000||prior.some(a=>!a||!Number.isSafeInteger(a.value)||!Number.isFinite(Date.parse(a.date))||typeof a.status!=="string"||["note","lost_reason"].some(k=>a[k]!=null&&typeof a[k]!=="string")))return 400;
 const r=b.version===0?
 await db.prepare("INSERT OR IGNORE INTO recovery_logs(order_token,lead_label,estimated_value,status,next_date,ref,history,trade,stage) VALUES(?,?,?,?,?,?,json(?),'general','Quote')").bind(token,label,value/100,status,next,b.key,JSON.stringify([...prior,JSON.parse(entry)])).run():
 await db.prepare("UPDATE recovery_logs SET lead_label=?,estimated_value=?,status=?,next_date=?,version=version+1,history=json_insert(history,'$[#]',json(?)) WHERE order_token=? AND ref=? AND version=?").bind(label,value/100,status,next,entry,token,b.key,b.version).run();
 return r.meta.changes?200:409;
}

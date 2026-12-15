

export function ready(env) {
  const live=env.BILLING_MODE==='live';
  if(!live && env.BILLING_MODE!=='test') return false;
  if(live && (env.LOCAL || !/^https:\/\/[a-z0-9.-]+$/.test(env.PUBLIC_BASE_URL||''))) return false;
  return Boolean(env.STRIPE_SECRET_KEY?.startsWith(live?'sk_live_':'sk_test_') &&
    env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_') && Number(env.PRICE_CORE_CENTS)===3900);
}
export const accepting = env => ready(env) && env.PAUSE_SALES !== 'yes';
const date = seconds => new Date(seconds*1000).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
export function threeMonths(seconds) {
  const d = new Date(seconds*1000), day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth()+3,1);
  d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));
  return d.getTime()/1000;
}
async function stripe(env,path,body,key) {
  if(!ready(env)) throw Error('Billing unavailable');
  const send=env.LOCAL===true ? env.testCheckout : fetch;
  const headers={Authorization:'Bearer '+env.STRIPE_SECRET_KEY,'Stripe-Version':path==='invoices/create_preview'?'2025-06-30.basil':'2024-06-20'};
  if(key) headers['Idempotency-Key']=key;
  const response=await send('https://api.stripe.com/v1/'+path,{headers,method:body?'POST':'GET',body:body?new URLSearchParams(body):undefined});
  const result=await response.json();
  if(!response.ok) throw Object.assign(Error('Check billing status'),{status:response.status});
  return result;
}
const step=(sql,owner,name)=>sql('INSERT OR IGNORE INTO billing_steps(owner,step) VALUES(?,?)',owner,name).run();
const styles=`<style>body{width:min(92%,970px);color:#163747;background:#f7f9fa}main{border:0;box-shadow:0 6px 30px #173a4810}main>b{color:#246554}h1{font-size:clamp(28px,5vw,39px)}h2{font-size:21px;margin:0 0 16px}.split{display:grid;grid-template-columns:1fr 1fr;gap:26px}.card,aside{border:1px solid #dfe7ea;border-radius:16px;padding:22px}aside{background:#f2f7f5}form{background:none;border:0;padding:0;margin:12px 0}button{background:#18634f;font-weight:600;width:100%;border:0}button:hover{background:#104c3c}.quiet{background:white;border:1px solid #bccfc9;color:#204e42}.quiet:hover{background:#e2eee8}p{color:#496273}small{font-size:14px}footer{margin-top:24px}th{text-align:left}td:last-child{font-weight:600}tr:last-child{font-weight:700}strong{color:#16624f}button:disabled{opacity:.55}@media(max-width:680px){.split{display:flex;flex-direction:column;gap:12px}.card,aside{padding:16px}h2{margin-bottom:8px}main{padding:16px}}</style>`;
const footer='<footer><small>USD · <a href="/legal/terms">Terms</a> · <a href="/legal/privacy">Privacy</a> · <a href="/legal/refund">Refunds</a></small></footer>';
const form=(action,label,quiet=false)=>'<form method="post" action="'+action+'" onsubmit="this.querySelector(\'button\').disabled=true"><button class="'+(quiet?'quiet':'')+'">'+label+'</button></form>';
const back='<a href="/app">Back to workspace</a>';
const order=(lines)=>'<table>'+lines.map(([k,v])=>'<tr><td>'+k+'</td><td>'+v+'</td></tr>').join('')+'</table>';
export async function billingEvent({env,sql,event,now,db}) {
  if(!ready(env)||event.livemode!==(env.BILLING_MODE==='live')) return;
  const o=event.data.object;
  if(event.type==='checkout.session.expired'&&o.mode==='subscription'){
    await sql("UPDATE billing SET state='expired' WHERE owner=? AND attempt=? AND subscription IS NULL",o.client_reference_id,o.metadata?.attempt||'').run();
    return;
  }
  if(event.type==='charge.refunded'||event.type==='charge.dispute.created'){
    if(event.type==='charge.refunded'&&!o.refunded)return;
    const charge=o.charge||o.id;
    await db.batch([sql('INSERT OR IGNORE INTO reversals VALUES(?)',charge),
      sql("UPDATE billing SET state='review',paid_until=0,offer='closed' WHERE owner IN (SELECT owner FROM billing_receipts WHERE charge=?)",charge)]);
    return;
  }
  if(!['checkout.session.completed','invoice.paid','invoice.payment_failed','customer.subscription.updated','customer.subscription.deleted'].includes(event.type))return;
  const id=event.type.startsWith('customer.subscription.')?o.id:o.subscription||o.parent?.subscription_details?.subscription;
  if(!/^sub_[a-zA-Z0-9]+$/.test(id))return;
  const sub=await stripe(env,'subscriptions/'+id+'?expand[]=latest_invoice');
  const m=sub.metadata;
  if(m?.product!=='wusaquote'||!m.owner||!m.attempt)return;
  const b=await sql('SELECT * FROM billing WHERE owner=? AND attempt=?',m.owner,m.attempt).first();
  if(!b||b.state==='review'||(b.subscription&&b.subscription!==id))return;
  if(['canceled','unpaid','incomplete_expired'].includes(sub.status)){
    await sql("UPDATE billing SET state='ended',paid_until=0,offer='closed' WHERE owner=? AND subscription=?",b.owner,id).run();
    return;
  }
  if(!['active','trialing'].includes(sub.status)||b.state==='ended')return;
  const inv=sub.latest_invoice,price=sub.items.data[0]?.price;
  if(sub.items.data.length!==1||price?.unit_amount!==3900||price.currency!=='usd'||price.recurring?.interval!=='month'||price.recurring.interval_count!==1)return;
  if(!inv?.paid||inv.status!=='paid'||inv.currency!=='usd'||!inv.charge||inv.customer!==sub.customer||inv.subscription!==id)return;
  const initial=inv.billing_reason==='subscription_create';
  const extension=inv.amount_paid===5000&&inv.billing_reason==='subscription_update'&&sub.trial_end===b.extension_end&&['pending','extended'].includes(b.offer);
  if(!extension&&(!['subscription_create','subscription_cycle'].includes(inv.billing_reason)||inv.amount_paid!==3900))return;
  const until=extension?b.extension_end:sub.current_period_end;
  if(!until||until<=now()||(!extension&&sub.status==='trialing'))return;
  const offer=initial&&env.EXTENSION_PRICE_ID?.startsWith('price_')?'available':'closed';
  await db.batch([
    sql('INSERT OR IGNORE INTO billing_receipts VALUES(?,?,?,?,?,?)',inv.id,b.owner,inv.charge,inv.amount_paid,inv.created,until),
    sql(`UPDATE billing SET subscription=?,customer=?,paid_until=max(paid_until,?),state=?,
      offer=CASE WHEN ? THEN 'extended' WHEN offer='hidden' THEN ? ELSE offer END,
      deadline=CASE WHEN deadline=0 THEN ? ELSE deadline END,extension_end=CASE WHEN extension_end=0 THEN ? ELSE extension_end END
      WHERE owner=? AND state NOT IN ('review','ended') AND (subscription IS NULL OR subscription=?)
      AND NOT EXISTS(SELECT 1 FROM reversals WHERE payment=?)`,
      id,sub.customer,until,sub.cancel_at_period_end?'canceling':'active',extension?1:0,offer,sub.start_date+1800,threeMonths(sub.start_date),b.owner,id,inv.charge)
  ]);
  if(await sql('SELECT payment FROM reversals WHERE payment=?',inv.charge).first()){
    await sql("UPDATE billing SET state='review',subscription=?,customer=?,offer='closed',paid_until=0 WHERE owner=?",id,sub.customer,b.owner).run();
    return;
  }
  if(initial)await step(sql,b.owner,'paid');
  if(extension)await step(sql,b.owner,'extended');
}

export async function billingPage({env,user,sql,path,post,url,html,page,redirect,now}) {
  const view=(title,body,status=200)=>html(page(title,styles+body+footer),status);
  if(user.role!=='owner')return view('Owner access required',back,403);
  if(!ready(env))return view('Account access','Purchases are unavailable. '+back);
  const owner=user.id;
  const get=()=>sql('SELECT * FROM billing WHERE owner=?',owner).first();
  let b=await get();
  if(path==='/checkout'){
    if(!post)return redirect('/app');
    if(!accepting(env))return view('New subscriptions paused',back,503);
    if(b?.subscription)return redirect('/billing');
    if(user.paid||user.expires>now())return view('Your workspace is active','Checkout opens after the seven-day trial. '+back);
    await sql('INSERT OR IGNORE INTO billing(owner,attempt) VALUES(?,?)',owner,crypto.randomUUID()).run();
    b=await get();
    await step(sql,owner,'checkout_clicked');
    const started=b.started||now();
    if(!b.started){
      const lock=await sql('UPDATE billing SET started=? WHERE owner=? AND started=0',started,owner).run();
      if(!lock.meta.changes)return redirect('/app');
    }
    if(now()-started>=1800){
      const old=await sql("UPDATE billing SET state='new',started=0,attempt=? WHERE owner=? AND attempt=? AND subscription IS NULL AND state='expired'",crypto.randomUUID(),owner,b.attempt).run();
      return old.meta.changes?redirect('/app'):view('Checking your checkout','Wait for the previous checkout to close before trying again. '+back);
    }
    const data={mode:'subscription','metadata[attempt]':b.attempt,client_reference_id:owner,'payment_method_types[0]':'card',
      'subscription_data[metadata][owner]':owner,'subscription_data[metadata][product]':'wusaquote','subscription_data[metadata][attempt]':b.attempt,
      'line_items[0][price_data][currency]':'usd','line_items[0][price_data][product_data][name]':'WUSAQuote Monthly',
      'line_items[0][price_data][unit_amount]':'3900','line_items[0][price_data][recurring][interval]':'month','line_items[0][quantity]':'1',
      expires_at:started+1860,success_url:url.origin+'/billing/offer',cancel_url:url.origin+'/app?payment=cancelled'};
    let session;
    try {
      session=await stripe(env,'checkout/sessions',data,'checkout-'+b.attempt);
    } catch(error) {
      // Only a definitive rejection can release this attempt. Ambiguous results keep the same key.
      if([400,401,403].includes(error.status)&&!b.started){
        await sql('UPDATE billing SET started=0,attempt=? WHERE owner=? AND attempt=? AND subscription IS NULL',crypto.randomUUID(),owner,b.attempt).run();
      }
      return view('Checkout unavailable','<p>Check your billing status before trying again.</p>'+back,502);
    }
    if(!session.id||session.status!=='open'||session.livemode!==(env.BILLING_MODE==='live')||session.mode!=='subscription'||session.currency!=='usd'||session.amount_total!==3900)return view('Checkout unavailable',back,502);
    if(!session.url?.startsWith('https://checkout.stripe.com/'))return view('Checkout unavailable',back,502);
    await step(sql,owner,'session_created');
    return redirect(session.url);
  }
  if(!b?.subscription)return view('Confirming payment','<p>Wait for payment confirmation before trying again.</p><a class="link" href="/billing/offer">Check status</a> '+back+'<script>if(!location.search)setTimeout(()=>location.replace("/billing/offer?check=1"),2500)</script>');
  if(path==='/billing/portal'&&post){
    const portal=await stripe(env,'billing_portal/sessions',{customer:b.customer,return_url:url.origin+'/billing'});
    return portal.url?.startsWith('https://billing.stripe.com/')?redirect(portal.url):view('Portal unavailable',back,502);
  }
  const eligible=accepting(env)&&env.EXTENSION_PRICE_ID?.startsWith('price_')&&b.offer==='available'&&b.deadline>now()&&b.state==='active'&&b.paid_until>now();
  if(eligible&&path==='/billing/offer'&&!post){
    await step(sql,owner,'offer_viewed');
    return view('Your subscription is active',`<div class="split"><div class="card"><strong>ONE-TIME UPGRADE OFFER</strong><h2>Add two months for $50</h2>
    <p>Get your first three months for <b>$89 total</b> instead of $117. Save $28.</p>
    <small>Only available here until ${new Date(b.deadline*1000).toUTCString()}. Declining closes this offer.</small></div>
    <aside><h2>Payment summary</h2>${order([['Three months','$89.00'],['Already paid','−$39.00'],['Additional charge today','$50.00']])}
    <p>If you accept, Stripe will charge your saved card an additional $50. You will see two charges, $39 and $50. Your next $39 monthly payment is due ${date(b.extension_end)} (UTC), unless you cancel.</p>
    ${form('/billing/accept','Pay $50 with Stripe · Add 2 months')}${form('/billing/skip','No thanks, keep $39/month',true)}</aside></div>`);
  }
  if(eligible&&post&&path==='/billing/skip'){
    await sql("UPDATE billing SET offer='declined' WHERE owner=? AND offer='available'",owner).run();
    return redirect('/billing');
  }
  if(eligible&&post&&path==='/billing/accept'){
    const sub=await stripe(env,'subscriptions/'+b.subscription);
    const price=await stripe(env,'prices/'+env.EXTENSION_PRICE_ID);
    if(price.unit_amount!==5000||price.currency!=='usd'||price.type!=='one_time'||!price.active||sub.cancel_at_period_end||sub.status!=='active'||sub.customer!==b.customer||sub.current_period_end!==b.paid_until)return view('Offer unavailable',back,409);
    const preview=await stripe(env,'invoices/create_preview',{subscription:b.subscription,
      'subscription_details[trial_end]':b.extension_end,'subscription_details[proration_behavior]':'none',
      'invoice_items[0][pricing][price]':price.id});
    if(preview.amount_due!==5000||preview.total!==5000||preview.currency!=='usd')return view('No upgrade charge','The amount could not be verified. Your monthly plan is unchanged. '+back,409);
    const locked=await sql("UPDATE billing SET offer='pending',accepted=? WHERE owner=? AND offer='available' AND deadline>? AND state='active'",now(),owner,now()).run();
    if(!locked.meta.changes)return redirect('/billing');
    try{
      await stripe(env,'subscriptions/'+b.subscription,{trial_end:b.extension_end,proration_behavior:'none',payment_behavior:'error_if_incomplete',
        'add_invoice_items[0][price]':price.id,'add_invoice_items[0][quantity]':'1'},'extend-'+b.attempt);
    }catch(error){
      if(error.status===402)await sql("UPDATE billing SET offer='failed' WHERE owner=? AND offer='pending'",owner).run();
    }
    return redirect('/billing');
  }
  if(path!=='/billing')return redirect('/billing');
  const invoices=(await sql('SELECT * FROM billing_receipts WHERE owner=? ORDER BY created DESC LIMIT 20',owner).all()).results;
  const note=b.offer==='pending'?'Extension awaiting confirmation. Do not retry.':b.offer==='failed'?'The upgrade failed. Your monthly plan is unchanged.':b.offer==='extended'?'Two extra months confirmed.':'';
  return view('Billing & receipts',`<div class="split"><div class="card"><h2>WUSAQuote · $39/month</h2>
    <p>${b.state==='review'?'Payment under review':b.paid_until<=now()?'Access ended':(b.state==='canceling'?'Access ends ':'Paid through ')+date(b.paid_until)+' (UTC)'}</p>
    <strong>${note}</strong>${eligible?'<p><a href="/billing/offer">Review your one-time offer</a></p>':''}
    ${form('/billing/portal','Manage card, invoices & cancellation')}${back}</div>
    <aside><h2>Payment history</h2>${order(invoices.map(i=>[date(i.created)+(i.cents===5000?' · Extension':' · Monthly'),'$'+(i.cents/100).toFixed(2)]))}
    <small>Original charges in USD. Open Stripe to review receipts and refunds.</small></aside></div>`);
}

export function enhanceEstimate(account){
const $=id=>document.getElementById(id),f=$('quote'),amount=f.elements.amount;
const prefs=account.records.find(r=>r.kind==='settings')||{};
const services=account.records.filter(r=>r.kind==='service');
const section=document.createElement('section');
section.innerHTML=`<h2>Scope & pricing</h2><label>Customer-facing scope<textarea id="scope" maxlength="1600" placeholder="Work included, exclusions and schedule"></textarea></label>
<label>Service catalog<select id="servicePick"><option value="">Add a saved service</option></select></label><div id="items"></div><label>Optional upgrade<select id="upgrade"><option value="">No optional service</option></select></label><small>One extra unit at catalog price, plus applicable tax. Item discounts apply to the base scope only.</small><button type="button" class="btn-ghost" id="line">+ Add item</button>
<div class="grid"><label>Item discount (%)<input type="number" step=".01" min="0" max="100" id="discount" value="0"></label><label>Tax (%)<input type="number" step=".01" min="0" max="100" id="tax" value="0"></label></div><strong id="sum"></strong><label>Terms on estimate<textarea id="terms" maxlength="1600"></textarea></label><div class="grid"><label>Internal job cost ($)<input id="jobCost" type="number" min="0" step=".01" value="0"></label><label>Collected ($)<input id="collected" type="number" min="0" step=".01" value="0"></label></div><small id="margin"></small>`;
f.insertBefore(section,f.elements.note.parentElement);
function values(){
 const items=[...$('items').children].map(row=>({description:row.children[0].value.trim(),qty:Number(row.children[1].value),price:Math.round(Number(row.children[2].value)*100)}));
 const tax=Math.round(Number($('tax').value)*100);
 const subtotal=items.reduce((s,i)=>s+i.price*i.qty,0);
 const discount=items.length?Math.round(Number($('discount').value)*100):0;
 const net=items.length?subtotal-Math.round(subtotal*discount/10000):Math.round(Number(amount.value)*100);
 const cost=Math.round(Number($('jobCost').value)*100),collected=Math.round(Number($('collected').value)*100);
 const total=net+(items.length?Math.round(net*tax/10000):0);
 $('discount').disabled=!items.length;$('collected').max=total/100;
 const margin=net?(net-cost)/net*100:0;
 $('margin').textContent=cost?'Estimated gross profit: '+((net-cost)/100).toLocaleString('en-US',{style:'currency',currency:'USD'})+' · '+margin.toFixed(1)+'%'+(margin<Number(prefs.floor||20)?' · Below margin floor':''):'Enter a cost to check your margin.';
 amount.readOnly=!!items.length;
 if(items.length)amount.value=(total/100).toFixed(2);
 $('tax').disabled=!items.length;
 $('sum').textContent=items.length?'Total including tax · $'+amount.value:'Enter a flat amount above or add items.';
 const extra=services.find(s=>s.id===$('upgrade').value);
 const upgrade=extra?{name:extra.name,price:Math.round(extra.price*100)}:null;
 return {upgrade,discount,cost,collected,terms:$('terms').value,contact:prefs.contact||'',items,tax:items.length?tax:0,scope:$('scope').value}
}
function line(item={}){
 const row=document.createElement('div');row.className='item';
 row.innerHTML='<input aria-label="Description" required maxlength="100" placeholder="Work or material"><input type="number" aria-label="Quantity" required min="1" max="10000" placeholder="Qty"><input type="number" aria-label="Unit price" required min="0" max="1000000" step=".01" placeholder="Unit $"><button type="button" class="btn-ghost" aria-label="Remove item">×</button>';
 row.children[0].value=item.description||'';row.children[1].value=item.qty||1;row.children[2].value=item.price==null?'':item.price/100;
 row.lastChild.onclick=()=>{row.remove();values()};$('items').append(row);values()
}
for(const service of services)$('upgrade').add(new Option(service.name+' · USD '+service.price,service.id));
for(const service of services)$('servicePick').add(new Option(service.name,service.id));
$('servicePick').onchange=()=>{const item=services.find(s=>s.id===$('servicePick').value);if(!item)return;
 line({description:item.name,price:Math.round(item.price*100)});if(item.scope)$('scope').value=[$('scope').value,item.scope].filter(Boolean).join('\n');$('servicePick').value=''};
amount.oninput=values;
$('line').onclick=()=>line();section.oninput=values;
return {values,load(d){
 if(d.upgrade){let item=services.find(s=>s.name===d.upgrade.name&&Math.round(s.price*100)===d.upgrade.price);
 if(!item){item={...d.upgrade,id:crypto.randomUUID(),price:d.upgrade.price/100};services.push(item);$('upgrade').add(new Option(item.name,item.id))}
 $('upgrade').value=item.id
 }else $('upgrade').value='';
 $('discount').value=(d.discount||0)/100;$('terms').value=d.terms??prefs.terms??'';$('jobCost').value=(d.cost||0)/100;$('collected').value=(d.collected||0)/100;$('items').replaceChildren();$('scope').value=d.scope||'';$('tax').value=(d.tax||0)/100;for(const i of d.items||[])line(i);values()}}
}
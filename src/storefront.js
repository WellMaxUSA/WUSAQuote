import {escHtml} from "./security.js";
export function home(cfg,waiting=false){
const base=escHtml(cfg.baseUrl),mail=escHtml(cfg.supportEmail);
const app=cfg.appOrigin||'',trial=app+'/trial',canonical=app?base:base+'/';
return `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WUSAQuote | Estimate follow-up software for contractors</title>
<meta name="description" content="Keep track of open estimates, write a personal follow-up and see which jobs you win. Try WUSAQuote for seven days without a card.">
<link rel="canonical" href="${canonical}"><meta property="og:title" content="WUSAQuote • Follow up on open estimates"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:description" content="A daily follow-up list for independent contractors. Try it for seven days without a card.">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"SoftwareApplication",name:"WUSAQuote",url:cfg.baseUrl,operatingSystem:"Web browser",applicationCategory:"BusinessApplication",description:"A manual estimate follow-up tracker for contractors.",publisher:{"@type":"Organization",name:cfg.legalName}})}</script>
<style>
*{box-sizing:border-box}body{margin:0;color:#1b3347;background:#f9faf9;font:17px/1.58 "Segoe UI Variable","Segoe UI",sans-serif}a{color:inherit;text-underline-offset:4px}header,section,footer{width:min(1140px,90%);margin:auto}header,footer,.line,nav{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
header{padding:24px 0;border-bottom:1px solid #dfe5e7}nav{font-size:15px}nav a{text-decoration:none}a:hover{text-decoration:underline}
.brand{font-size:24px;font-weight:700;letter-spacing:-1px;text-decoration:none}.brand i{font-style:normal;color:#476679;font-weight:450}
.hero,.split{display:grid;grid-template-columns:1fr 1fr;gap:7%;align-items:center;padding:80px 0}
h1,h2,h3,p{margin:0 0 20px}h1,h2{letter-spacing:-.05em;line-height:1.04;font-weight:650}h1{font-size:clamp(44px,5.25vw,76px)}h2{font-size:clamp(32px,3vw,48px)}
p{color:#4f6270}small{display:block;color:#546877;font-size:14px;margin:12px 0}.eyebrow{letter-spacing:2px;font-size:12px;font-weight:700;text-transform:uppercase;color:#446f67;margin-bottom:20px}
.cta,button{display:inline-block;border:0;background:#23475b;color:white;padding:15px 23px;text-decoration:none;border-radius:10px;font:600 16px "Segoe UI",sans-serif;cursor:pointer}
.preview{background:linear-gradient(140deg,#dce8e7,#e9e9e2);border-radius:26px;padding:8% 7%;position:relative}
.paper{background:white;border:1px solid #dae2e5;border-radius:17px;padding:26px;box-shadow:0 16px 40px #1932440d}.preview .paper{box-shadow:0 18px 30px #233a5015}.line{padding:14px 0;border-bottom:1px solid #e6eaec;gap:5px;font-size:15px}.line small{margin:0}.amount{font-size:36px;font-weight:620;letter-spacing:-1.6px}.sample{background:#f1f5f7;border-radius:12px;padding:15px;margin-top:18px;font-size:15px}.sample button{padding:0;background:none;color:#284f69;margin-top:10px;text-decoration:underline}
.split,.faq,footer{border-top:1px solid #dae2e5}.faq{padding:50px 0}details{border-bottom:1px solid #dae2e5;padding:16px 0}summary{cursor:pointer;font-weight:600}details p{margin:12px 0 0}footer{font-size:14px;padding:25px 0}
input{display:block;width:100%;margin:4px 0 16px;font:inherit;padding:10px 12px;border:1px solid #c8d3d9;border-radius:9px;color:inherit}label{font-size:15px}output{display:block;font-size:26px;font-weight:600;margin:12px 0}
@media(max-width:820px){.hero,.split{grid-template-columns:1fr;gap:28px;padding:42px 0}header,nav{gap:12px}header nav a:first-child{display:none}.paper{padding:17px}.preview{padding:5%}.brand{font-size:21px}nav{font-size:14px}.line{font-size:14px}}
</style></head><body>
<header><a class="brand" href="${canonical}">WUSA<i>Quote</i></a><nav><a href="#calculator">Calculator</a><a href="#questions">FAQ</a><a href="${trial}">Sign in / Trial ↗</a></nav></header>
${waiting?`<section class="faq"><h1>Keep your work.</h1><p>Purchases aren’t open yet. Export your CSV from the trial to keep a copy. No charge has been made.</p><a class="cta" href="mailto:${mail}?subject=WUSAQuote%20access">Ask about access</a></section>`:''}
<main><section class="hero"><div><div class="eyebrow">Estimate follow-up for contractors</div>
<h1>Know who to call after the quote.</h1>
<p>Build an itemized estimate. Send a private link for approval. See who requested changes and which jobs need a follow-up today.</p>
<a class="cta" href="${trial}">Start my 7-day trial →</a><p>7 days free. No card required. Planned subscription: $39/month. ${cfg.offer?'Subscribe after your trial.':'Checkout is currently closed.'}</p>
<small>No credit card. No automatic charge. Up to 25 quotes.</small>
<a href="#calculator">Check the value of my open estimates ↓</a></div>
<div class="preview"><div class="paper"><div class="line"><b>Today’s follow-ups</b><small>Example</small></div>
<small>Open estimates</small><div class="amount">$4,850</div>
<div class="line"><span>Jamie Lee<small>Interior painting</small></span><b>$2,900</b></div>
<div class="line"><span>Morgan Davis<small>Deck staining</small></span><b>$1,950</b></div>
<div class="sample"><div id="sample">Hi Jamie, did you have any questions about the interior painting estimate?</div><button id="switch">Preview Morgan’s message →</button></div></div></div></section>
<section class="split" id="calculator"><div><div class="eyebrow">Free estimate calculator</div><h2>How much work is still waiting for an answer?</h2><p>Use your last 30 days of estimates. We’ll show the value of quotes you haven’t followed up on. These are potential jobs, not earned revenue.</p><small>Your numbers stay in this tab.</small></div>
<form class="paper" id="calc"><label>Estimates sent<input name="sent" type="number" min="0" max="100000" required value="15"></label><label>Average estimate (USD)<input name="average" type="number" min="0" step="0.01" max="1000000000" required value="1200"></label>
<label>Still unanswered<input name="silent" type="number" min="0" required value="6"></label><label>Of those, already followed up<input name="contacted" type="number" min="0" required value="2"></label>
<output id="result" aria-live="polite"></output><a class="cta" href="${trial}">Organize my estimates →</a></form></section>
<section class="faq" id="questions"><h2>Before you start</h2>
<details open><summary>How do I follow up without sounding pushy?</summary><p>Start with a specific question about the job. WUSAQuote provides editable check-ins, price discussions and closing messages. Review and send each one yourself.</p></details>
<details><summary>Where are my trial records saved?</summary><p>Your records are saved on the server and linked to your workspace. Store your access and recovery keys separately.</p></details>
<details><summary>What happens after seven days?</summary><p>Editing ends. Existing estimate links remain open until answered, revoked or expired. You can still sign in to export your records. Your trial ends without a charge. If you subscribe, you pay $39 USD each month until you cancel. Manage renewal in Billing.</p></details>
<details><summary>Can I use this on a job site?</summary><p>Yes. Add a quote from your phone, choose a follow-up date and open a draft in your messaging app. Your mobile provider’s messaging rates may apply.</p></details></section>
</main><footer>WUSAQuote · WellMaxUSA LLC<nav><a href="${app}/legal/privacy">Privacy</a><a href="${app}/legal/terms">Terms</a><a href="${app}/legal/refund">Refunds</a><a href="mailto:${mail}">Contact</a></nav></footer>
<script>
const byId=id=>document.getElementById(id),form=byId('calc'),initial=byId('sample').textContent;
byId('switch').onclick=()=>{const first=byId('sample').textContent===initial;byId('sample').textContent=first?'Hi Morgan, would you like to go over the deck staining estimate together?':initial;byId('switch').textContent='Preview '+(first?'Jamie':'Morgan')+'’s message →'};
form.onsubmit=e=>e.preventDefault();
form.oninput=()=>{const {sent,average,silent,contacted}=form.elements;silent.max=sent.value;contacted.max=silent.value;
const n=silent.valueAsNumber-contacted.valueAsNumber;
byId('result').textContent=form.checkValidity()?n+' pending · '+(n*average.valueAsNumber).toLocaleString('en-US',{style:'currency',currency:'USD'}):'Check counts and amounts.'};form.oninput();
</script></body></html>`}

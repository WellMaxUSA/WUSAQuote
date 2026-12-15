import {sections,extraStyles,studio} from './studio.js';
import {enhanceEstimate} from "./estimate.js";
import {board,panel} from "./workspace.js";
import {look} from "./look.js";
/**
 * WUSAQuote™ Interactive Recovery Console (/app) + Real-Time Telemetry Control Plane (/admin).
 * Styled strictly in the WUSA | AGENCY dark commercial theme.
 */

import { TRADES } from "./config.js";
import { escHtml } from "./security.js";
import { buildScriptsPayload, TRADE_NOUNS } from "./templates_data.js";

const APP_CSS = `
  :root { --bg:#171717; --topbar:#1b1b1b; --card:#1f1f1f; --inner:#141414; --border:#2c2c2c; --gold:#c9a23f; --gold-hover:#d8b556; --text:#efefef; --muted:#8a8a8a; --ok:#38b26f; --warn:#e06c4b; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { background:var(--bg); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,sans-serif; line-height:1.5; }
  .topbar { background:var(--topbar); border-bottom:1px solid var(--border); padding:13px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
  .brand { font-weight:800; font-size:16px; letter-spacing:.04em; }
  .wrap { max-width:1120px; margin:24px auto 60px; padding:0 18px; }
  .tabs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
  .tab-btn { background:var(--card); border:1px solid var(--border); color:var(--muted); padding:9px 15px; border-radius:7px; cursor:pointer; font-weight:700; font-size:13px; }
  .tab-btn.active { background:var(--gold); color:#111; border-color:var(--gold); }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:16px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:20px; margin-bottom:18px; }
  .inner { background:var(--inner); border:1px solid var(--border); border-radius:8px; padding:14px; margin-top:10px; }
  h1 { font-size:22px; color:#fff; margin-bottom:4px; }
  h2 { font-size:17px; color:var(--gold); margin-bottom:10px; }
  label { display:block; font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; margin-bottom:5px; }
  input, select, textarea { width:100%; background:var(--inner); border:1px solid var(--border); color:var(--text); padding:10px 12px; border-radius:6px; font-size:14px; }
  textarea { min-height:110px; font-family:inherit; resize:vertical; }
  .btn { background:var(--gold); color:#111; font-weight:800; border:none; padding:10px 16px; border-radius:6px; cursor:pointer; font-size:13px; }
  .btn:hover { background:var(--gold-hover); }
  .btn-ghost { background:var(--inner); color:var(--text); border:1px solid var(--border); padding:8px 13px; border-radius:6px; cursor:pointer; font-size:12px; font-weight:700; text-decoration:none; }
  .pill-ok { display:inline-block; background:rgba(56,178,111,0.14); color:var(--ok); border:1px solid rgba(56,178,111,0.4); padding:3px 9px; border-radius:4px; font-size:11px; font-weight:700; }
  .pill-warn { display:inline-block; background:rgba(224,108,75,0.14); color:var(--warn); border:1px solid rgba(224,108,75,0.4); padding:3px 9px; border-radius:4px; font-size:11px; font-weight:700; }
  table { width:100%; border-collapse:collapse; font-size:13px; margin-top:10px; }
  th, td { border-bottom:1px solid var(--border); padding:9px 8px; text-align:left; }
  th { color:var(--gold); font-size:11px; text-transform:uppercase; }
`;

export function renderMemberApp({ cfg, order, recoveryLogs, trial=false,account=null }) {
  const payload = buildScriptsPayload();
  if(!order.has_bump) delete payload.bumpPack;
  if(!order.has_oto1 && !order.has_downsell) delete payload.oto1Automation;
  if(payload.oto1Automation && !order.has_oto1)delete payload.oto1Automation.aiVoicePrompt;
  delete payload.dialects.UK;
  const scriptsJson=JSON.stringify(payload);
  const nounsJson = JSON.stringify(TRADE_NOUNS);
  const tradeOpts = TRADES.map(
    (t) => `<option value="${escHtml(t.id)}" ${order.trade === t.id ? "selected" : ""}>${escHtml(t.label)}</option>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#203f53"><title>WUSAQuote™ Console — ${escHtml(order.business_name || "Member Workspace")}</title>
  <style>${APP_CSS}${look}</style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      WUSAQuote
      <span style="color:#555;margin:0 6px;">|</span>
      <span style="font-size:12px;color:var(--muted);">${escHtml(order.business_name || order.email)}</span>
    </div>
    <div style="display:flex;gap:8px;align-items:center;">
      <form action="/logout" method="post"><button class="btn-ghost">Sign out</button></form><a class="btn-ghost" href="mailto:${escHtml(cfg.supportEmail)}?subject=WUSAQuote%20Support">Support</a>
    </div>
  </header>

  <main class="wrap">
    <div class="tabs">
      <button class="tab-btn active" data-tab="challenge">Pipeline</button>${sections.map(([key,title])=>'<button class="tab-btn" data-tab="'+key+'">'+title+'</button>').join("")}<button class="tab-btn" data-tab="generator">Messages</button>
      ${order.has_bump?'<button class="tab-btn" data-tab="bump">Reviews</button>':""}
      ${order.has_oto1||order.has_downsell?'<button class="tab-btn" data-tab="oto">Automation guides</button>':""}
    </div>

    <!-- TAB 1: SCRIPT GENERATOR + A2P CHECKER -->
    ${panel}<style>${extraStyles}</style>${sections.map(([key])=>'<section class="tab-pane" style="display:none" id="tab-'+key+'"></section>').join("")}<section id="tab-generator" class="tab-pane" style="display:none">
      <div class="card">
        <h1>Message library</h1>
        <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">Review details and contact preferences before sending.</p>
        <div class="grid">
          <div><label>Your Name</label><input id="inOwner" placeholder="Your name" /></div>
          <div><label>Business Name</label><input id="inShop" value="${escHtml(order.business_name || "")}" /></div>
          <div><label>Client First Name</label><input id="inClient" placeholder="First name" /></div>
          <div><label>Trade</label><select id="inTrade">${tradeOpts}</select></div>
          <input type="hidden" id="inRegion" value="US_CA">
          <div><label>Day Hint (Shared Leads)</label><input id="inDay" placeholder="This week" /></div>
        </div>
      </div>

      <div id="scriptsContainer" class="grid"></div>
    </section>

    <!-- TAB 3: Review tools -->
    <section id="tab-bump" class="tab-pane" style="display:none;">
      ${
        order.has_bump
          ? `<div class="card">
              <h2>5-Star Google Review &amp; Neighbor-Referral Velocity Pack</h2>
              <label>Paste Your Google Review Link</label>
              <input id="inReviewLink" placeholder="https://g.page/r/YOUR-SHOP-ID/review" value="https://g.page/r/your-shop/review" />
              <div id="bumpScripts" class="grid" style="margin-top:14px;"></div>
              <div class="inner" style="margin-top:16px;">
                <h3>Printable Counter / Truck Review Card Preview</h3>
                <p style="font-size:13px;color:var(--muted);margin-bottom:10px;">Print or screenshot this clean card for technicians' tablets or invoices.</p>
                <div style="background:#fff;color:#111;padding:18px;border-radius:8px;max-width:340px;">
                  <div style="font-weight:800;font-size:16px;" id="cardShopTitle">${escHtml(order.business_name || "Your Shop")}</div>
                  <div style="font-size:13px;margin:6px 0;">Happy with today's work? A 20-second 5-star review helps local neighbors find us!</div>
                  <div style="font-size:12px;color:#444;word-break:break-all;" id="cardReviewUrl">https://g.page/r/your-shop/review</div>
                </div>
              </div>
            </div>`
          : `<div class="card"><h2>5-Star Google Review Pack (Optional Add-On)</h2><p style="font-size:14px;color:var(--muted);margin-bottom:14px;">This add-on wasn't included in your initial order. Unlock our post-job review &amp; neighbor-referral scripts anytime.</p><a class="btn" href="mailto:${escHtml(cfg.supportEmail)}">Contact support for review scripts</a></div>`
      }
    </section>

    <!-- TAB 4: OTO 1 / DOWNSELL -->
    <section id="tab-oto" class="tab-pane" style="display:none;">
      ${
        order.has_oto1 || order.has_downsell
          ? `<div class="card">
              <h2>Hands-Free Automation Blueprints ${order.has_oto1 ? "(Full + AI Voice Edition)" : "(Core Flow Edition)"}</h2>
              <div class="inner"><h3>1. Make / Zapier / GHL Missed-Call Workflow Spec</h3><pre id="bpJson" style="white-space:pre-wrap;font-size:12px;color:#cfcfcf;margin-top:8px;"></pre></div>
              <div class="inner"><h3>2. Carrier A2P 10DLC &amp; PECR Compliance Checklist</h3><ul id="a2pList" style="padding-left:18px;font-size:13px;color:#ddd;margin-top:8px;"></ul></div>
              ${order.has_oto1 ? `<div class="inner"><h3>3. After-Hours AI Voice Receptionist Prompt</h3><textarea id="aiVoiceBox" readonly style="margin-top:8px;"></textarea></div>` : ""}
            </div>`
          : `<div class="card"><h2>Hands-Free Automation Blueprints</h2><p style="font-size:14px;color:var(--muted);margin-bottom:14px;">Ready to automate missed-call text-backs without manual copying?</p><a class="btn" href="/oto?token=${encodeURIComponent(order.order_token)}">Unlock Automation Blueprints</a></div>`
      }
    </section>
  </main>

  <script>
    (function () {
      var DATA = ${scriptsJson};
      var NOUNS = ${nounsJson};
      var SPAM = ["free","act now","limited time","100%","guaranteed","urgent","cash","winner","click here","bit.ly","tinyurl","discount","cheap"];
      

      // Tabs
      document.querySelectorAll(".tab-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          document.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.remove("active"); });
          document.querySelectorAll(".tab-pane").forEach(function (p) { p.style.display = "none"; });
          btn.classList.add("active");
          document.getElementById("tab-" + btn.dataset.tab).style.display = "block";
        });
      });

      function fill(tpl) {
        var trade = document.getElementById("inTrade").value;
        var reg = document.getElementById("inRegion").value;
        var noun = NOUNS[trade] || NOUNS.general;
        var qTerm = reg === "UK" ? noun.uk : noun.us;
        return tpl
          .replace(/\\{\\{CLIENT\\}\\}/g, document.getElementById("inClient").value || "there")
          .replace(/\\{\\{OWNER\\}\\}/g, document.getElementById("inOwner").value || "Owner")
          .replace(/\\{\\{SHOP\\}\\}/g, document.getElementById("inShop").value || "Our Team")
          .replace(/\\{\\{DAY_HINT\\}\\}/g, document.getElementById("inDay").value || "this week")
          .replace(/\\{\\{QUOTE_TERM\\}\\}/g, qTerm)
          .replace(/\\{\\{JOB_TERM\\}\\}/g, noun.job)
          .replace(/\\{\\{TRADE\\}\\}/g, trade)
          .replace(/\\{\\{REGION\\}\\}/g, reg === "UK" ? "British" : "North American")
          .replace(/\\{\\{REVIEW_LINK\\}\\}/g, (document.getElementById("inReviewLink") || {}).value || "");
      }

      function renderScripts() {
        var reg = document.getElementById("inRegion").value;
        var stages = DATA.dialects[reg].cadences;
        var box = document.getElementById("scriptsContainer");
        box.innerHTML = "";
        Object.keys(stages).forEach(function (k) {
          var s = stages[k];
          var txt = fill(s.text);
          var hits = SPAM.filter(function (w) { return txt.toLowerCase().indexOf(w) !== -1; });
          var card = document.createElement("div");
          card.className = "card";
          card.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<h2>' + s.title + '</h2><span class="' + (hits.length ? "pill-warn" : "pill-ok") + '">' +
            (hits.length ? "Spam Risk: " + hits.join(", ") : "Review before sending") + '</span></div>' +
            '<textarea readonly>' + txt.replaceAll('&','&amp;').replaceAll('<','&lt;') + '</textarea>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">' +
            '<span style="font-size:12px;color:var(--muted);">' + s.channel + '</span>' +
            '<button class="btn copy-btn">Copy Message</button></div>';
          card.querySelector(".copy-btn").addEventListener("click", async function (e) {
            if(!document.getElementById("inOwner").value.trim()||!document.getElementById("inShop").value.trim()){e.target.textContent="Enter name & business first";return}
            try{await navigator.clipboard.writeText(card.querySelector("textarea").value)}catch{e.target.textContent="Select and copy manually";return}
            e.target.textContent = "Copied ✓";
            setTimeout(function () { e.target.textContent = "Copy Message"; }, 1400);
          });
          box.appendChild(card);
        });

        var bumpBox = document.getElementById("bumpScripts");
        if (bumpBox) {
          bumpBox.innerHTML = "";
          DATA.bumpPack.scripts.forEach(function (s) {
            var txt = fill(s.text);
            var div = document.createElement("div");
            div.className = "inner";
            div.innerHTML = '<h3>' + s.label + '</h3><textarea readonly style="margin-top:8px;">' + txt.replaceAll('&','&amp;').replaceAll('<','&lt;') + '</textarea><button class="btn" style="margin-top:8px;">Copy</button>';
            div.querySelector("button").addEventListener("click", async function (e) {
              if(!document.getElementById("inOwner").value.trim()||!document.getElementById("inShop").value.trim()){e.target.textContent="Enter name & business first";return}
              try{await navigator.clipboard.writeText(div.querySelector("textarea").value)}catch{e.target.textContent="Select and copy manually";return}
              e.target.textContent = "Copied ✓";
            });
            bumpBox.appendChild(div);
          });
          var rl = document.getElementById("inReviewLink");
          if (rl) document.getElementById("cardReviewUrl").textContent = rl.value;
        }

        var bpEl = document.getElementById("bpJson");
        if (bpEl) bpEl.textContent = JSON.stringify(DATA.oto1Automation.makeWebhookBlueprint, null, 2);
        var a2pEl = document.getElementById("a2pList");
        if (a2pEl && !a2pEl.children.length) {
          DATA.oto1Automation.a2pChecklist.forEach(function (item) {
            var li = document.createElement("li");
            li.textContent = item;
            a2pEl.appendChild(li);
          });
        }
        var aiBox = document.getElementById("aiVoiceBox");
        if (aiBox) aiBox.value = fill(DATA.oto1Automation.aiVoicePrompt);
      }

      ["inOwner","inShop","inClient","inTrade","inRegion","inDay","inReviewLink"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("input", renderScripts);
        if (el) el.addEventListener("change", renderScripts);
      });
      renderScripts();

      if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
      const studio=${studio.toString()};
      const enhanceEstimate=${enhanceEstimate.toString()};
      (${board.toString()})(${JSON.stringify(recoveryLogs).replaceAll("<","\\u003c")},${trial},${JSON.stringify(account).replaceAll("<","\\u003c")});
    })();
  </script>
</body>
</html>`;
}

export function renderAdminDashboard({ stats, recentOrders }) {
  const byType = (stats.events || [])
    .map((e) => `<tr><td>${escHtml(e.event_type)}</td><td>${escHtml(e.country)}</td><td><strong>${e.cnt}</strong></td></tr>`)
    .join("");
  const ordersHtml = (recentOrders || [])
    .map(
      (o) =>
        `<tr><td>${escHtml(o.created_at)}</td><td>${escHtml(o.email)}</td><td>${escHtml(o.country)}</td><td>$${(Number(o.amount_total_cents || 0) / 100).toFixed(2)}</td><td>${o.has_bump ? "Bump✓ " : ""}${o.has_oto1 ? "OTO1✓ " : ""}${o.has_downsell ? "DS✓" : ""}</td><td><span class="${o.status === "paid" ? "pill-ok" : "pill-warn"}">${escHtml(o.status)}</span></td></tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WUSA | AGENCY — CONTROL PLANE</title><style>${APP_CSS}</style></head>
<body>
  <header class="topbar">
    <div class="brand"><span style="color:#fff">WUSA</span> <span style="color:var(--gold)">AGENCY</span></div>
    <div style="font-size:12px;color:var(--muted);letter-spacing:.08em;font-weight:700;">CONTROL PLANE · REAL-TIME TSL TELEMETRY</div>
  </header>
  <main class="wrap">
    <div class="grid">
      <div class="card"><h2>24h TSL Pageviews</h2><div style="font-size:30px;font-weight:850;color:#fff;">${stats.pageviews24h || 0}</div></div>
      <div class="card"><h2>Consent Opt-Ins (Logged)</h2><div style="font-size:30px;font-weight:850;color:var(--gold);">${stats.consentsTotal || 0}</div></div>
      <div class="card"><h2>Gross Paid Revenue</h2><div style="font-size:30px;font-weight:850;color:var(--ok);">$${((stats.revenueCents || 0) / 100).toFixed(2)}</div></div>
    </div>
    <div class="card">
      <h2>Real-Time Funnel Events (Last 7 Days, Cookieless + Consent Split)</h2>
      <table><thead><tr><th>Event</th><th>Country</th><th>Count</th></tr></thead><tbody>${byType || '<tr><td colspan="3">No events yet.</td></tr>'}</tbody></table>
    </div>
    <div class="card">
      <h2>Recent Stripe Orders</h2>
      <table><thead><tr><th>Time</th><th>Email</th><th>Country</th><th>Total</th><th>Add-Ons</th><th>Status</th></tr></thead><tbody>${ordersHtml || '<tr><td colspan="6">No orders yet.</td></tr>'}</tbody></table>
    </div>
  </main>
</body></html>`;
}

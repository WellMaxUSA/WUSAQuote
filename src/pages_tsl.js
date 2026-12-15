import { escHtml } from "./security.js";
const BASE_STYLES = `body{background:#f6f8fa;color:#20384b;font:17px/1.6 "Segoe UI",sans-serif;margin:auto;width:min(90%,800px)}.topbar-inner{display:flex;justify-content:space-between;margin:30px 0}.card{padding:5%;background:white;border:1px solid #dfe6ee;border-radius:20px}a{color:#264c64;overflow-wrap:anywhere}h1{line-height:1.2}.brand{font-weight:bold;text-decoration:none}`;
export function renderLegalPage({ cfg, type }) {
  const titles = {
    privacy: "Privacy & Cookie Policy (US, Canada & UK)",
    terms: "Terms of Service & Acceptable Messaging Use",
    refund: "30-Day Guarantee & Refund Policy"
  };
  const bodyMap = {
    privacy: `
      <p><strong>${escHtml(cfg.legalName)}</strong> operates <strong>WUSAQuote™</strong> (${escHtml(cfg.baseUrl)}). Contact: <a href="mailto:${escHtml(cfg.supportEmail)}">${escHtml(cfg.supportEmail)}</a>.</p>
      <h3>1. Data We Collect</h3>
      <p>We collect checkout details (name, business name, email) strictly to provision product access, issue receipts, process taxes, and prevent fraud. Payment card numbers are processed directly by Stripe and never stored on our servers.</p>
      <h3>2. Telemetry &amp; UK/EEA GDPR / PECR Consent</h3>
      <p>Trial and paid accounts store your estimates, contact details, activity history and customer responses on the server. Anyone with a valid proposal link can read and respond to that proposal. Email us to request deletion. When you opt into a CRM copy, your team can view the sender, recipient, subject and a plain-text excerpt. We process the message to extract these fields and do not save attachments. Opening a messaging link shares the selected draft with your messaging app.</p>
      <h3>3. Text Messaging Data</h3>
      <p>Mobile opt-in data and messaging records are never sold or shared with third parties for marketing purposes.</p>`,
    terms: `
      <p>By purchasing or accessing WUSAQuote™ from <strong>${escHtml(cfg.legalName)}</strong>, you agree to these Terms.</p>
      <h3>1. License &amp; Acceptable Use (TCPA / CASL / PECR)</h3>
      <p>You receive a non-transferable business license for your company. You agree to send follow-up SMS, email, or WhatsApp messages <strong>only</strong> to prospects or customers with whom you have an active inquiry, existing business relationship, or valid opt-in consent under US TCPA/10DLC, Canadian CASL, and UK PECR/GDPR.</p>
      <h3>2. No Financial Guarantee</h3>
      <p>Templates, calculators, and scripts are business productivity aids. Results depend on your market, pricing, and execution. Not legal advice.</p>
      <h3>3. Trial access</h3><p>Editing ends after seven days. Shared proposals can still receive a response until they expire or are revoked. You can export your estimates. The trial ends without a charge. If you subscribe, your plan automatically renews at $39 USD per month until canceled. Manage your subscription in Billing before the renewal date.</p>`,
    refund: `
      <p><strong>${escHtml(cfg.legalName)}</strong> backs WUSAQuote™ with a straightforward <strong>30-Day 100% Money-Back Guarantee</strong>.</p>
      <p>If you are unsatisfied for any reason within 30 days of purchase, email <a href="mailto:${escHtml(cfg.supportEmail)}">${escHtml(cfg.supportEmail)}</a> from your order email. Refunds are issued promptly back to your original payment method, and digital access is deactivated automatically.</p>`
  };

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(titles[type] || "Legal")} — ${escHtml(cfg.legalName)}</title>
<style>${BASE_STYLES}</style></head>
<body>
  <header class="topbar"><div class="topbar-inner">
    <a href="/" class="brand">WUSAQuote</a>
    <a href="/" class="badge-top">Back to Home</a>
  </div></header>
  <main class="wrap"><div class="card"><h1>${escHtml(titles[type] || "Legal Notice")}</h1>${bodyMap[type] || ""}</div></main>
</body></html>`;
}

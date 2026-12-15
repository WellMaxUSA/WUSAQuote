import PostalMime from 'postal-mime';
import {sha256Hex as hash} from './security.js';

export function copyAddress(env) {
  const value = String(env.BCC_ADDRESS || '').trim().toLowerCase();
  return /^[a-z0-9_-]{1,14}@[a-z0-9.-]+\.[a-z]{2,}$/.test(value) ? value : '';
}

export async function issueCopy({env,sql,user,b,json,secret}) {
  const base = copyAddress(env);
  if (!base || user.role !== 'owner' || b.consent !== true) return json({},403);
  const row = await sql("SELECT r.history FROM recovery_logs r JOIN verified_emails v ON v.owner=r.order_token WHERE r.order_token=? AND r.ref=? AND r.version=? AND r.status IN ('pending','sent','replied')",user.id,b.ref,b.version).first();
  if (!row) return json({},409);
  const d = JSON.parse(row.history).at(-1);
  const recipient = String(d.email || '').trim().toLowerCase();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient)) return json({},400);
  if (d.customerId) {
    const customer = await sql("SELECT data FROM office_records WHERE owner=? AND kind='customer' AND id=?",user.id,d.customerId).first();
    if (!customer || JSON.parse(customer.data).preference === 'Do not contact') return json({},403);
  }
  const token = secret().slice(0,48);
  await sql('DELETE FROM bcc_tokens WHERE expires<=unixepoch()').run();
  const saved = await sql('INSERT INTO bcc_tokens SELECT ?,?,?,?,unixepoch()+86400 WHERE (SELECT count(*) FROM bcc_tokens WHERE owner=?)<100',await hash(token),user.id,b.ref,recipient,user.id).run();
  return saved.meta.changes ? json({address:base.replace('@','+'+token+'@')}) : json({},429);
}

export async function receiveCopy(message,env) {
  const reject = () => message.setReject('Invalid or expired quote copy');
  const match = message.to.toLowerCase().match(/^([^+]+)\+([a-f0-9]{48})(@[^@]+)$/);
  if (!match || match[1]+match[3] !== copyAddress(env) || message.rawSize > 5242880) return reject();
  const digest = await hash(match[2]);
  const query = (s,...params) => env.DB.prepare(s).bind(...params);
  const row = await query('SELECT t.*,v.address FROM bcc_tokens t JOIN verified_emails v ON v.owner=t.owner WHERE t.digest=? AND t.expires>unixepoch()',digest).first();
  if (!row || message.from.toLowerCase() !== row.address) return reject();
  let mail;
  try {
    mail = await new PostalMime({maxNestingDepth:12,maxHeadersSize:65536}).parse(message.raw);
  } catch { return reject(); }
  if (mail.from?.address?.toLowerCase() !== row.address || mail.to?.length !== 1 ||
      mail.to[0].address?.toLowerCase() !== row.recipient || mail.cc?.length ||
      mail.headers.filter(h=>h.key==='from').length !== 1) return reject();
  const body = [row.address+' → '+row.recipient,mail.subject,mail.text || '[No plain text]']
    .filter(Boolean).join('\n').replace(/\/p\/[a-f0-9]{64}/gi,'/p/[private]').replaceAll(match[2],'[private]').slice(0,2000);
  await env.DB.batch([
    query("INSERT OR IGNORE INTO communications(id,owner,ref,channel,body,state) SELECT ?,owner,ref,'Email',?,'BCC received' FROM bcc_tokens WHERE digest=? AND expires>unixepoch()",digest,body,digest),
    query('DELETE FROM bcc_tokens WHERE digest=?',digest)
  ]);
}

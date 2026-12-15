/**
 * Cryptographic helpers (HMAC-SHA256 Stripe webhook verification, signed cookies,
 * SHA-256 PII hashing) and A2P 10DLC / carrier spam scanner.
 */

const enc = new TextEncoder();

export async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(String(value || "")));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function timingSafeEqual(a, b) {
  const bytesA = enc.encode(String(a || ""));
  const bytesB = enc.encode(String(b || ""));
  const len = Math.max(bytesA.length, bytesB.length);
  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < len; i++) {
    diff |= (bytesA[i] || 0) ^ (bytesB[i] || 0);
  }
  return diff === 0 && bytesA.length > 0;
}

async function hmacSha256Hex(secret, payload) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Verifies Stripe-Signature header (`t=...,v1=...`) with 5-minute replay tolerance.
 */
export async function verifyStripeWebhook(rawBody, sigHeader, secret) {
  if (!rawBody || !sigHeader || !secret) return false;
  const parts = Object.fromEntries(
    sigHeader.split(",").map((kv) => {
      const idx = kv.indexOf("=");
      return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : ["", ""];
    })
  );
  const timestamp = Number(parts.t || 0);
  const v1 = parts.v1 || "";
  if (!timestamp || !v1) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 300) return false;

  const expected = await hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
  return timingSafeEqual(expected, v1);
}

/**
 * Creates a stateless signed session token for authenticated console access.
 */
export async function signOrderSession(orderToken, secret) {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  const payload = `${orderToken}.${exp}`;
  const sig = await hmacSha256Hex(secret, payload);
  return `${payload}.${sig}`;
}

export async function verifyOrderSession(tokenStr, secret) {
  if (!tokenStr || !secret) return null;
  const parts = String(tokenStr).split(".");
  if (parts.length !== 3) return null;
  const [orderToken, expStr, sig] = parts;
  if (Number(expStr) < Math.floor(Date.now() / 1000)) return null;
  const expected = await hmacSha256Hex(secret, `${orderToken}.${expStr}`);
  return timingSafeEqual(expected, sig) ? orderToken : null;
}

export function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return "";
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0 && part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return "";
}

export function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Flags US/CA A2P 10DLC & carrier spam trigger words inside SMS drafts.
 */
export const SPAM_TRIGGERS = [
  "free", "act now", "limited time", "100%", "guaranteed", "urgent",
  "cash", "winner", "click here", "bit.ly", "tinyurl", "discount", "cheap"
];

export function detectSpamTriggers(text) {
  const lower = String(text || "").toLowerCase();
  return SPAM_TRIGGERS.filter((w) => lower.includes(w));
}

CREATE TABLE IF NOT EXISTS telemetry_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,           
  path TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'UNKNOWN',
  region TEXT DEFAULT '',
  utm_source TEXT DEFAULT '',
  utm_campaign TEXT DEFAULT '',
  utm_term TEXT DEFAULT '',
  device_type TEXT DEFAULT 'desktop',
  consent_granted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_telemetry_created ON telemetry_events(created_at);
CREATE INDEX IF NOT EXISTS idx_telemetry_type ON telemetry_events(event_type, country);

CREATE TABLE IF NOT EXISTS consent_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_hash TEXT NOT NULL,
  country TEXT NOT NULL,
  ad_storage TEXT NOT NULL,
  analytics_storage TEXT NOT NULL,
  gpc_signal INTEGER NOT NULL DEFAULT 0,
  user_agent_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_token TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  business_name TEXT DEFAULT '',
  trade TEXT DEFAULT 'general',
  country TEXT NOT NULL DEFAULT 'US',
  currency TEXT NOT NULL DEFAULT 'usd',
  stripe_customer_id TEXT NOT NULL,
  stripe_payment_method_id TEXT DEFAULT '',
  core_pi_id TEXT NOT NULL UNIQUE,
  oto_pi_id TEXT DEFAULT '',
  amount_total_cents INTEGER NOT NULL,
  has_core INTEGER NOT NULL DEFAULT 1,
  has_bump INTEGER NOT NULL DEFAULT 0,
  has_oto1 INTEGER NOT NULL DEFAULT 0,
  has_downsell INTEGER NOT NULL DEFAULT 0,
  uk_waiver_accepted INTEGER NOT NULL DEFAULT 0,
  uk_waiver_timestamp TEXT DEFAULT '',
  client_ip_hash TEXT NOT NULL,
  user_agent TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'paid', 
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(stripe_customer_id);

CREATE TABLE IF NOT EXISTS recovery_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_token TEXT NOT NULL,
  next_date TEXT, ref TEXT, version INTEGER NOT NULL DEFAULT 1, history TEXT NOT NULL DEFAULT '[]',
  lead_label TEXT NOT NULL,
  trade TEXT NOT NULL,
  stage TEXT NOT NULL,
  estimated_value REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'sent', 
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_recovery_order ON recovery_logs(order_token);

CREATE UNIQUE INDEX IF NOT EXISTS recovery_ref ON recovery_logs(order_token,ref);

CREATE TABLE IF NOT EXISTS workspaces (
 id TEXT PRIMARY KEY, business TEXT NOT NULL, access_hash TEXT NOT NULL UNIQUE,
 recovery_hash TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL, paid INTEGER NOT NULL DEFAULT 0,
 payment TEXT UNIQUE, created_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE TABLE IF NOT EXISTS sessions (
 digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES workspaces(id), expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS session_owner ON sessions(owner);
CREATE TABLE IF NOT EXISTS proposals (
 digest TEXT PRIMARY KEY, owner TEXT NOT NULL, ref TEXT NOT NULL,
 version INTEGER NOT NULL, expires INTEGER NOT NULL, UNIQUE(owner,ref)
);
CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS reversals(payment TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS office_records(
 owner TEXT NOT NULL REFERENCES workspaces(id), kind TEXT NOT NULL, id TEXT NOT NULL,
 version INTEGER NOT NULL DEFAULT 1, data TEXT NOT NULL,
 PRIMARY KEY(owner,kind,id)
);
CREATE TABLE IF NOT EXISTS members(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES workspaces(id), label TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('editor','viewer')), access_hash TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS member_sessions(
 digest TEXT PRIMARY KEY, member TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS member_owner ON members(owner);
CREATE TABLE IF NOT EXISTS communications(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES workspaces(id), ref TEXT NOT NULL,
 channel TEXT NOT NULL, body TEXT NOT NULL, state TEXT NOT NULL, created INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS verified_emails(owner TEXT PRIMARY KEY REFERENCES workspaces(id),address TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS email_codes(digest TEXT PRIMARY KEY,owner TEXT NOT NULL,address TEXT NOT NULL,purpose TEXT NOT NULL,expires INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS bcc_tokens(
 digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES workspaces(id), ref TEXT NOT NULL,
 recipient TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bcc_expiry ON bcc_tokens(expires);

CREATE TABLE IF NOT EXISTS billing (
 owner TEXT PRIMARY KEY REFERENCES workspaces(id), attempt TEXT UNIQUE NOT NULL, started INTEGER DEFAULT 0,
 customer TEXT, subscription TEXT UNIQUE, state TEXT DEFAULT 'new', paid_until INTEGER DEFAULT 0,
 offer TEXT DEFAULT 'hidden', deadline INTEGER DEFAULT 0, extension_end INTEGER DEFAULT 0, accepted INTEGER
);
CREATE TABLE IF NOT EXISTS billing_receipts (
 invoice TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES workspaces(id), charge TEXT UNIQUE,
 cents INTEGER NOT NULL, created INTEGER NOT NULL, through INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS billing_steps (
 owner TEXT NOT NULL REFERENCES workspaces(id), step TEXT NOT NULL, created INTEGER DEFAULT(unixepoch()), PRIMARY KEY(owner,step)
);

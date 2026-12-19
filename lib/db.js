// Database layer: Neon/Vercel Postgres when DATABASE_URL (or POSTGRES_URL) exists; otherwise an embedded
// Postgres (PGlite) so the site still runs locally. Tables are created automatically on first use.
const URL_ENV = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || "";
const g = globalThis;

async function connect() {
  const url = URL_ENV();
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    const run = typeof sql.query === "function" ? (t, p) => sql.query(t, p) : (t, p) => sql(t, p);
    return { kind: "postgres", q: async (t, p = []) => await run(t, p) };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.VERCEL ? "memory://" : "./.data/pg";
  if (!process.env.VERCEL) (await import("node:fs")).mkdirSync("./.data", { recursive: true });
  const db = new PGlite(dir);
  await db.waitReady;
  return { kind: process.env.VERCEL ? "memory" : "local", q: async (t, p = []) => (await db.query(t, p)).rows };
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL DEFAULT '', phone TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'candidate', pw_hash TEXT DEFAULT '', sector TEXT DEFAULT '', org TEXT DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE, code TEXT DEFAULT '', ref_code TEXT UNIQUE, referred_by TEXT DEFAULT '',
  oauth TEXT DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS products (
  sku TEXT PRIMARY KEY, name TEXT NOT NULL, descr TEXT DEFAULT '', price_aed NUMERIC NOT NULL, kind TEXT NOT NULL DEFAULT 'service',
  intake TEXT DEFAULT 'none', active BOOLEAN NOT NULL DEFAULT TRUE, sort INT DEFAULT 100, meta JSONB DEFAULT '{}');
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY, user_id INT, email TEXT NOT NULL, name TEXT DEFAULT '', phone TEXT DEFAULT '', sku TEXT NOT NULL,
  title TEXT DEFAULT '', amount_aed NUMERIC NOT NULL DEFAULT 0, discount_aed NUMERIC NOT NULL DEFAULT 0, currency TEXT DEFAULT 'AED',
  status TEXT NOT NULL DEFAULT 'pending', provider TEXT DEFAULT '', provider_ref TEXT DEFAULT '', coupon TEXT DEFAULT '',
  ref_code TEXT DEFAULT '', intake JSONB DEFAULT '{}', work_status TEXT DEFAULT 'new', notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), paid_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS files (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, mime TEXT DEFAULT 'application/octet-stream', size INT DEFAULT 0, data BYTEA NOT NULL,
  owner_id INT, order_id INT, kind TEXT DEFAULT 'upload', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY, kind TEXT DEFAULT 'lead', name TEXT DEFAULT '', email TEXT DEFAULT '', phone TEXT DEFAULT '',
  data JSONB DEFAULT '{}', status TEXT DEFAULT 'new', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY, percent NUMERIC NOT NULL, active BOOLEAN DEFAULT TRUE, uses INT DEFAULT 0, max_uses INT DEFAULT 0,
  expires_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS jobs (
  id SERIAL PRIMARY KEY, employer_id INT, title TEXT NOT NULL, descr TEXT DEFAULT '', company TEXT DEFAULT '', sector TEXT DEFAULT '',
  type TEXT DEFAULT '', city TEXT DEFAULT '', state TEXT DEFAULT '', salary TEXT DEFAULT '', currency TEXT DEFAULT 'AED', period TEXT DEFAULT '',
  apply_mode TEXT DEFAULT 'internal', apply_target TEXT DEFAULT '', questions JSONB DEFAULT '[]', skills TEXT DEFAULT '',
  deadline DATE, featured BOOLEAN DEFAULT FALSE, status TEXT DEFAULT 'pending', views INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), expires_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS applications (
  id SERIAL PRIMARY KEY, job_id INT NOT NULL, user_id INT, name TEXT, email TEXT, phone TEXT, answers JSONB DEFAULT '{}',
  file_id INT, status TEXT DEFAULT 'new', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS hr_contacts (
  id SERIAL PRIMARY KEY, person TEXT, title TEXT, level TEXT, company TEXT, city TEXT, country TEXT, email TEXT, phone TEXT);
CREATE TABLE IF NOT EXISTS entitlements (
  id SERIAL PRIMARY KEY, user_id INT NOT NULL, kind TEXT NOT NULL, qty INT NOT NULL DEFAULT 1, order_id INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS hr_opened (user_id INT NOT NULL, contact_id INT NOT NULL, PRIMARY KEY (user_id, contact_id));
CREATE TABLE IF NOT EXISTS campaigns (
  id SERIAL PRIMARY KEY, user_id INT, order_id INT, data JSONB DEFAULT '{}', status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS campaign_logs (
  id SERIAL PRIMARY KEY, campaign_id INT NOT NULL, company TEXT, title TEXT, method TEXT, status TEXT DEFAULT 'sent',
  at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS referrals (
  id SERIAL PRIMARY KEY, ref_code TEXT NOT NULL, order_id INT UNIQUE, referred_email TEXT, amount_aed NUMERIC DEFAULT 0,
  commission_aed NUMERIC DEFAULT 0, status TEXT DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS reward_claims (
  id SERIAL PRIMARY KEY, user_id INT, choice TEXT, coupon TEXT DEFAULT '', status TEXT DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY, name TEXT, role TEXT, body TEXT, active BOOLEAN DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS typing_certs (
  code TEXT PRIMARY KEY, name TEXT, wpm INT, acc INT, grade TEXT, level TEXT, lang TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS templates (
  id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, tier TEXT DEFAULT 'free', grp TEXT DEFAULT 'clean',
  sku TEXT, file_id INT, config JSONB DEFAULT '{}', active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS autopilot (
  user_id INT PRIMARY KEY, active BOOLEAN DEFAULT FALSE, keywords TEXT DEFAULT '', categories TEXT DEFAULT '', cities TEXT DEFAULT '', types TEXT DEFAULT '',
  exclude TEXT DEFAULT '', cover TEXT DEFAULT '', answer TEXT DEFAULT '', cv_file INT, daily_limit INT DEFAULT 10, notify BOOLEAN DEFAULT TRUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_run TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS autopilot_matches (
  id SERIAL PRIMARY KEY, user_id INT NOT NULL, job_id INT NOT NULL, status TEXT DEFAULT 'applied', note TEXT DEFAULT '', at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(user_id, job_id));
ALTER TABLE applications ADD COLUMN IF NOT EXISTS auto BOOLEAN DEFAULT FALSE;
CREATE TABLE IF NOT EXISTS audit (id SERIAL PRIMARY KEY, who TEXT, what TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now());
ALTER TABLE users ADD COLUMN IF NOT EXISTS meta JSONB DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_group INT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS source TEXT DEFAULT '';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS ext_id TEXT DEFAULT '';
CREATE TABLE IF NOT EXISTS categories (id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS locations (id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, country TEXT DEFAULT '', sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS course_categories (id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS courses (id SERIAL PRIMARY KEY, title TEXT NOT NULL, provider TEXT DEFAULT '', category TEXT DEFAULT '', price TEXT DEFAULT '', url TEXT DEFAULT '', descr TEXT DEFAULT '', image TEXT DEFAULT '', active BOOLEAN DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS posts (id SERIAL PRIMARY KEY, type TEXT NOT NULL DEFAULT 'blog', title TEXT NOT NULL, slug TEXT NOT NULL, excerpt TEXT DEFAULT '', body TEXT DEFAULT '', image TEXT DEFAULT '', tags TEXT DEFAULT '', author TEXT DEFAULT '', status TEXT DEFAULT 'published', meta_title TEXT DEFAULT '', meta_desc TEXT DEFAULT '', views INT DEFAULT 0, published_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(type, slug));
CREATE TABLE IF NOT EXISTS slides (id SERIAL PRIMARY KEY, title TEXT NOT NULL, subtitle TEXT DEFAULT '', cta_label TEXT DEFAULT '', cta_url TEXT DEFAULT '', image TEXT DEFAULT '', tone TEXT DEFAULT 'blue', sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS banners (id SERIAL PRIMARY KEY, name TEXT NOT NULL, position TEXT NOT NULL DEFAULT 'topbar', text TEXT DEFAULT '', image TEXT DEFAULT '', url TEXT DEFAULT '', code TEXT DEFAULT '', sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS faqs (id SERIAL PRIMARY KEY, question TEXT NOT NULL, answer TEXT NOT NULL DEFAULT '', grp TEXT DEFAULT 'أسئلة إضافية', sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS cms_pages (id SERIAL PRIMARY KEY, parent_id INT, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, body TEXT DEFAULT '', meta_title TEXT DEFAULT '', meta_desc TEXT DEFAULT '', in_menu BOOLEAN DEFAULT FALSE, in_footer BOOLEAN DEFAULT FALSE, active BOOLEAN DEFAULT TRUE, is_default BOOLEAN DEFAULT FALSE, sort INT DEFAULT 100, updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
ALTER TABLE cms_pages ADD COLUMN IF NOT EXISTS builtin BOOLEAN DEFAULT FALSE;
ALTER TABLE cms_pages ADD COLUMN IF NOT EXISTS lead TEXT DEFAULT '';
ALTER TABLE cms_pages ADD COLUMN IF NOT EXISTS ext TEXT DEFAULT '';
CREATE TABLE IF NOT EXISTS texts (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS reviews (id SERIAL PRIMARY KEY, company TEXT NOT NULL, rating INT DEFAULT 5, title TEXT DEFAULT '', body TEXT DEFAULT '', author TEXT DEFAULT '', status TEXT DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS job_alerts (id SERIAL PRIMARY KEY, email TEXT NOT NULL, keyword TEXT DEFAULT '', category TEXT DEFAULT '', city TEXT DEFAULT '', active BOOLEAN DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS fields (id SERIAL PRIMARY KEY, scope TEXT NOT NULL DEFAULT 'candidate', label TEXT NOT NULL, kind TEXT DEFAULT 'text', options TEXT DEFAULT '', required BOOLEAN DEFAULT FALSE, sort INT DEFAULT 100, active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS subscribers (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT DEFAULT '', active BOOLEAN DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS newsletters (id SERIAL PRIMARY KEY, subject TEXT NOT NULL, body TEXT NOT NULL, sent INT DEFAULT 0, sent_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS groups (id SERIAL PRIMARY KEY, name TEXT UNIQUE NOT NULL, perms JSONB DEFAULT '[]');
CREATE TABLE IF NOT EXISTS visits (id BIGSERIAL PRIMARY KEY, path TEXT, ref TEXT DEFAULT '', device TEXT DEFAULT '', country TEXT DEFAULT '', sid TEXT DEFAULT '', at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS logins (id BIGSERIAL PRIMARY KEY, email TEXT, ok BOOLEAN DEFAULT TRUE, role TEXT DEFAULT '', ip TEXT DEFAULT '', ua TEXT DEFAULT '', at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS searches (id BIGSERIAL PRIMARY KEY, q TEXT NOT NULL, results INT DEFAULT 0, at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS feeds (id SERIAL PRIMARY KEY, name TEXT NOT NULL, url TEXT NOT NULL, category TEXT DEFAULT '', company TEXT DEFAULT '', city TEXT DEFAULT '', active BOOLEAN DEFAULT TRUE, last_run TIMESTAMPTZ, last_count INT DEFAULT 0, last_error TEXT DEFAULT '');
CREATE INDEX IF NOT EXISTS visits_at ON visits(at);
`;

export async function db() {
  if (!g.__cvdb) {
    g.__cvdb = (async () => {
      const c = await connect();
      for (const stmt of SCHEMA.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await c.q(stmt);
      try { const { seed } = await import("./seed"); await seed(c.q); } catch (e) { console.error("seed failed", e); }
      return c;
    })();
    g.__cvdb.catch(() => { g.__cvdb = null; });
  }
  return g.__cvdb;
}
export async function q(text, params = []) { return (await db()).q(text, params); }
export async function one(text, params = []) { return (await q(text, params))[0] || null; }
export async function dbKind() { return (await db()).kind; }

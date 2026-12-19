# مستودع السير الذاتية — Arabic platform (Next.js 14 + Postgres)

A complete site: marketing pages, accounts, checkout (Stripe / Tap / manual), jobs board with applications, paid HR-contacts search,
resume templates (Word), typing/IQ/health/fit tools, affiliate commissions, coupons and an admin panel.

## Deploy on Vercel (no manual database work)
1. Push this folder to a GitHub repo, import it in Vercel, Deploy.
2. In the Vercel project: **Storage → Create → Neon (Postgres)** → connect to the project. Vercel adds `DATABASE_URL` for you. Redeploy once.
   Tables are created automatically on first visit. (Without it the site runs on a temporary in-memory DB.)
3. Open `https://YOUR-SITE/admin/login`, create the first admin (the page closes itself after that).
   Optional: set `ADMIN_EMAIL` in Vercel so only that email can claim the admin account.
4. Admin → **الإعدادات والدفع**: paste your Stripe (or Tap) secret key, Resend key, social-login keys. Works immediately.
5. Optional env: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP`, `LEAD_WEBHOOK_URL`, `AUTH_SECRET` (otherwise generated and stored in the DB).

## Local
`npm install && npm run dev` — uses an embedded Postgres in `.data/` when `DATABASE_URL` is empty.

---

## v9 — CMS-style admin panel (English, LTR)

Open `/admin` (first visit creates the admin account). The public site stays Arabic/RTL.

| Section | What it manages |
|---|---|
| Home | Dashboard, Messages (contact leads), Login Report, Change Password |
| Jobs | Job Listings (approve/reject), Applications, Categories, Locations, Courses, Course Categories, Job Alerts, Jobs by Keyword, Job Feeds |
| Users | Jobseekers, Employers, custom registration fields, Company Reviews (moderated), Uploaded Files |
| Website | Pages (tree + right-click menu + rich editor), Logo & Colors, News, Blog, Home Slider, Banners, Texts & Titles |
| Settings | General, E-mail, Social login, Integrations (Google Analytics / AdSense / custom code), GDPR |
| Payments | Stripe / Tap / manual keys (pasted in admin, stored AES-256-GCM encrypted), Orders, Credits, Invoices, Invoice Settings |
| Extensions | FAQ, Newsletter (needs a Resend key), Tags |
| Statistics | Reports, Visit Analytics (cookie-less, no IP stored) |
| Admin Users | Groups with per-section permissions, Administrators |

### Extra deploy notes
- **Database:** add Neon from Vercel → Storage; tables and seed data are created automatically.
- **Job feeds:** `vercel.json` runs `/api/cron/feeds` daily. Optionally set `CRON_SECRET` in Vercel env vars.
- **Newsletter / job alerts / activation e-mails** need a Resend key (Settings → E-mail).
- **GDPR:** cookie banner loads GA/AdSense only after consent; users can export/delete their data from their account page.
- **Permissions:** an admin with no group has full access; with a group, only the ticked sections are reachable (enforced server-side).
- The panel is English by design; the public site is Arabic only (no Language Versions module).

## AutoPilot (auto-apply) & 90 Signature templates

**AutoPilot** — candidates open *Account → AutoPilot*, set keywords / sectors / cities / job type, upload a CV, write a cover message (`{job}`, `{company}`, `{name}` are filled in) and switch it on. The engine then applies automatically:
- the moment a matching job goes live (admin approval, auto-approve or feed import), and
- once a day via cron (`/api/cron/autopilot`, 04:30 UTC, in `vercel.json`),
respecting each user's daily limit. Employers receive the normal application e-mail; the candidate gets a summary e-mail (needs Resend).
- Jobs that send applicants to an **external website** cannot be submitted by us. They appear in the candidate's log as "apply manually" with the link.
- Access: admins, anyone who bought an AutoPilot plan, or everyone when you switch on **Admin → Extensions → AutoPilot → Free access**.

**Signature templates** — 90 premium Word templates (9 layouts × 10 colour palettes) are seeded automatically and unlocked by the single product `template-signature` (180 AED by default; change its price under Products). Admins download any template free.

## Pages tree — every page editable
On first visit, *Admin → Website → Pages* imports all built-in pages (services, About, Privacy, Terms…) into the editable tree. Right-click a page for: Edit the page, Page Settings, Edit the HTML code, Set as Default Page, Deactivate, Set Custom Extension (e.g. `/about.html`), and Delete / Reset to default (built-in pages return to their original design). Dynamic parts (pricing cards, plans, templates gallery, HR search) are kept as blocks: `<div data-block="plans"></div>`. Functional pages (shop, jobs, tools) are edited via Texts & Titles.

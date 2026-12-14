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

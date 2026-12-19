import { pages, legal } from "@/lib/pages";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://thecvwarehouse.com";
  const fixed = ["", "/pricing", "/faq", "/contact", "/find-jobs", "/post-job-free", "/courses", "/blog", "/news", "/sign-in", "/register", "/gratuity-calculator-uae-GCC", "/typing-test-online", "/iq-test-free", "/organization-health-check", "/organizational-fit-index"];
  const [cms, posts, jobs] = await Promise.all([q("SELECT slug, updated_at FROM cms_pages WHERE active").catch(() => []), q("SELECT type, slug, published_at FROM posts WHERE status='published'").catch(() => []), q("SELECT id, created_at FROM jobs WHERE status='live' ORDER BY id DESC LIMIT 500").catch(() => [])]);
  const all = [
    ...[...fixed, ...Object.keys(pages).map((s) => "/" + s), ...Object.keys(legal).map((s) => "/" + s)].map((p) => ({ url: base + p, lastModified: new Date() })),
    ...cms.map((c) => ({ url: `${base}/${c.slug}`, lastModified: new Date(c.updated_at) })),
    ...posts.map((p) => ({ url: `${base}/${p.type}/${encodeURIComponent(p.slug)}`, lastModified: new Date(p.published_at) })),
    ...jobs.map((j) => ({ url: `${base}/jobs/${j.id}`, lastModified: new Date(j.created_at) })),
  ];
  const seen = new Set(); return all.filter((x) => !seen.has(x.url) && seen.add(x.url));
}

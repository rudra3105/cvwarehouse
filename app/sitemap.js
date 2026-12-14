import { pages, legal } from "@/lib/pages";
export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://thecvwarehouse.com";
  const fixed = ["", "/pricing", "/faq", "/contact", "/find-jobs", "/post-job-free", "/sign-in", "/register", "/gratuity-calculator-uae-GCC", "/typing-test-online", "/iq-test-free", "/organization-health-check", "/organizational-fit-index"];
  const paths = [...fixed, ...Object.keys(pages).map((s) => "/" + s), ...Object.keys(legal).map((s) => "/" + s)];
  return paths.map((p) => ({ url: base + p, lastModified: new Date() }));
}

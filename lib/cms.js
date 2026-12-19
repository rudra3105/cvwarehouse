// Declarative registry for the generic admin CRUD screens (/admin/m/<module>).
// field: {n:name, l:label, t:type(text|textarea|html|number|select|bool|date|image|url|email|color), req, d:default, opts, help, full}
const bool = (l = "Active", d = true) => ({ n: "active", l, t: "bool", d });
const sort = { n: "sort", l: "Sort order", t: "number", d: 100, help: "Lower numbers appear first" };
const post = (type) => ({
  table: "posts", where: "type", whereVal: type, order: "published_at DESC, id DESC", search: ["title", "tags"], paths: [`/${type}`, "/"],
  cols: [["image", "", "image"], ["title", "Title", "title"], ["status", "Status", "status"], ["tags", "Tags"], ["views", "Views", "num"], ["published_at", "Published", "date"]],
  fields: [{ n: "title", l: "Title", t: "text", req: 1, full: 1 }, { n: "slug", l: "URL slug", t: "text", help: "Leave empty to generate from the title" }, { n: "status", l: "Status", t: "select", opts: ["published", "draft"], d: "published" },
    { n: "excerpt", l: "Short summary", t: "textarea", full: 1 }, { n: "body", l: "Content", t: "html", full: 1 }, { n: "image", l: "Cover image", t: "image" }, { n: "tags", l: "Tags", t: "text", help: "Comma separated" },
    { n: "author", l: "Author", t: "text" }, { n: "published_at", l: "Publish date", t: "date" }, { n: "meta_title", l: "SEO title", t: "text" }, { n: "meta_desc", l: "SEO description", t: "textarea" }],
});
const cfield = (scope) => ({
  table: "fields", where: "scope", whereVal: scope, order: "sort, id", search: ["label"], paths: ["/register"],
  cols: [["label", "Label", "title"], ["kind", "Type"], ["required", "Required", "bool"], ["active", "Active", "bool"], ["sort", "Order", "num"]],
  fields: [{ n: "label", l: "Field label (Arabic, shown on sign-up)", t: "text", req: 1, full: 1 }, { n: "kind", l: "Type", t: "select", opts: ["text", "textarea", "select", "number", "date", "url"], d: "text" }, { n: "options", l: "Choices (for “select”, one per line)", t: "textarea" }, { n: "required", l: "Required", t: "bool", d: false }, bool(), sort],
});
export const MODS = {
  categories: { title: "Job Categories", sub: "Sectors shown on the job board filters, the post-a-job form and sign-up.", table: "categories", order: "sort, name", search: ["name"], paths: ["/find-jobs", "/post-job-free", "/register"],
    cols: [["name", "Name", "title"], ["sort", "Order", "num"], ["active", "Active", "bool"]], fields: [{ n: "name", l: "Name", t: "text", req: 1 }, sort, bool()] },
  locations: { title: "Locations", sub: "Cities offered in the job form and filters.", table: "locations", order: "sort, name", search: ["name", "country"], paths: ["/find-jobs", "/post-job-free"],
    cols: [["name", "City", "title"], ["country", "Country"], ["sort", "Order", "num"], ["active", "Active", "bool"]], fields: [{ n: "name", l: "City", t: "text", req: 1 }, { n: "country", l: "Country", t: "text" }, sort, bool()] },
  course_categories: { title: "Course Categories", table: "course_categories", order: "sort, name", search: ["name"], paths: ["/courses"],
    cols: [["name", "Name", "title"], ["sort", "Order", "num"], ["active", "Active", "bool"]], fields: [{ n: "name", l: "Name", t: "text", req: 1 }, sort, bool()] },
  courses: { title: "Courses", sub: "Training courses listed publicly at /courses (links go to the provider).", table: "courses", order: "id DESC", search: ["title", "provider"], paths: ["/courses"],
    cols: [["image", "", "image"], ["title", "Course", "title"], ["provider", "Provider"], ["category", "Category"], ["price", "Price"], ["active", "Active", "bool"]],
    fields: [{ n: "title", l: "Title", t: "text", req: 1, full: 1 }, { n: "provider", l: "Provider", t: "text" }, { n: "category", l: "Category", t: "select", opts: "SELECT name FROM course_categories WHERE active ORDER BY sort,name" }, { n: "price", l: "Price (text)", t: "text" }, { n: "url", l: "Course link", t: "url" }, { n: "descr", l: "Description", t: "textarea", full: 1 }, { n: "image", l: "Image", t: "image" }, bool()] },
  job_alerts: { title: "Job Alerts", sub: "Visitors who subscribed to e-mail alerts on the job board. New approved jobs that match are e-mailed automatically (needs Resend).", table: "job_alerts", order: "id DESC", search: ["email", "keyword"], noNew: true, noEdit: true,
    cols: [["email", "E-mail", "title"], ["keyword", "Keyword"], ["category", "Category"], ["city", "City"], ["active", "Active", "bool"], ["created_at", "Created", "date"]], fields: [] },
  feeds: { title: "Job Feeds", sub: "Import jobs automatically from an RSS/XML feed (daily via cron, or press “Import now”). Imported jobs link out to the original.", table: "feeds", order: "id DESC", search: ["name", "url"], paths: ["/find-jobs"], rowAction: "feed",
    cols: [["name", "Feed", "title"], ["category", "Category"], ["last_run", "Last run", "date"], ["last_count", "New jobs", "num"], ["last_error", "Error"], ["active", "Active", "bool"]],
    fields: [{ n: "name", l: "Name", t: "text", req: 1 }, { n: "url", l: "Feed URL (RSS 2.0)", t: "url", req: 1, full: 1 }, { n: "category", l: "Default category", t: "select", opts: "SELECT name FROM categories WHERE active ORDER BY sort,name" }, { n: "company", l: "Default company name", t: "text", help: "Used when the feed has no company" }, { n: "city", l: "Default city", t: "text" }, bool()] },
  jobseeker_fields: { title: "Jobseeker Fields", sub: "Extra questions asked on the jobseeker sign-up form. Answers are stored on the user profile.", ...cfield("candidate") },
  employer_fields: { title: "Employer Fields", sub: "Extra questions asked on the employer sign-up form.", ...cfield("employer") },
  reviews: { title: "Company Reviews", sub: "Reviews submitted from job pages. Only approved reviews are public.", table: "reviews", order: "(status='pending') DESC, id DESC", search: ["company", "title", "author"], paths: [], noNew: false,
    cols: [["company", "Company", "title"], ["rating", "Rating", "stars"], ["title", "Review"], ["author", "Author"], ["status", "Status", "status"], ["created_at", "Date", "date"]],
    fields: [{ n: "company", l: "Company", t: "text", req: 1 }, { n: "rating", l: "Rating", t: "select", opts: ["5", "4", "3", "2", "1"], d: "5" }, { n: "title", l: "Headline", t: "text", full: 1 }, { n: "body", l: "Review", t: "textarea", full: 1 }, { n: "author", l: "Author", t: "text" }, { n: "status", l: "Status", t: "select", opts: ["pending", "approved", "rejected"], d: "approved" }] },
  news: { title: "News", sub: "Short announcements published at /news.", ...post("news") },
  blog: { title: "Blog", sub: "Articles published at /blog (with tags and SEO fields).", ...post("blog") },
  slides: { title: "Home Slider", sub: "Promotional slides shown in a carousel under the home page hero.", table: "slides", order: "sort, id", search: ["title"], paths: ["/"],
    cols: [["image", "", "image"], ["title", "Title", "title"], ["cta_label", "Button"], ["sort", "Order", "num"], ["active", "Active", "bool"]],
    fields: [{ n: "title", l: "Title", t: "text", req: 1, full: 1 }, { n: "subtitle", l: "Sub-title", t: "textarea", full: 1 }, { n: "cta_label", l: "Button text", t: "text" }, { n: "cta_url", l: "Button link", t: "text" }, { n: "image", l: "Background image (optional)", t: "image" }, { n: "tone", l: "Colour", t: "select", opts: ["blue", "green", "dark"], d: "blue" }, sort, bool()] },
  banners: { title: "Banners", sub: "Announcement bar, ads and promo blocks. Paste AdSense/ad code in “Embed code” if needed.", table: "banners", order: "position, sort, id", search: ["name"], paths: ["/", "/find-jobs"],
    cols: [["name", "Name", "title"], ["position", "Position", "badge"], ["text", "Text"], ["active", "Active", "bool"]],
    fields: [{ n: "name", l: "Internal name", t: "text", req: 1 }, { n: "position", l: "Position", t: "select", opts: [["topbar", "Top announcement bar (all pages)"], ["jobs_top", "Job board — above results"], ["jobs_side", "Job board — below filters"], ["job_page", "Job page — under description"], ["footer", "Above footer (all pages)"]], d: "topbar" },
      { n: "text", l: "Text", t: "text", full: 1 }, { n: "url", l: "Link", t: "text" }, { n: "image", l: "Image", t: "image" }, { n: "code", l: "Embed code (HTML/JS, optional)", t: "textarea", full: 1, help: "Replaces text/image. Use for AdSense units or partner widgets." }, sort, bool()] },
  faqs: { title: "FAQ Manager", sub: "Extra questions appended to the public FAQ page.", table: "faqs", order: "grp, sort, id", search: ["question", "answer"], paths: ["/faq"],
    cols: [["question", "Question", "title"], ["grp", "Group"], ["sort", "Order", "num"], ["active", "Active", "bool"]],
    fields: [{ n: "question", l: "Question", t: "text", req: 1, full: 1 }, { n: "answer", l: "Answer", t: "textarea", full: 1, req: 1 }, { n: "grp", l: "Group", t: "text", d: "أسئلة إضافية" }, sort, bool()] },
  subscribers: { title: "Newsletter Subscribers", table: "subscribers", order: "id DESC", search: ["email", "name"],
    cols: [["email", "E-mail", "title"], ["name", "Name"], ["active", "Subscribed", "bool"], ["created_at", "Joined", "date"]], fields: [{ n: "email", l: "E-mail", t: "email", req: 1 }, { n: "name", l: "Name", t: "text" }, bool("Subscribed")] },
};
export const cmsMod = (k) => MODS[k] || null;
export const slugify = (s) => String(s || "").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "post-" + Date.now().toString(36);

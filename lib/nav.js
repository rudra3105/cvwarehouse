// Admin navigation: sections (permission groups) → items. Used by the sidebar, permission checks and the groups matrix.
export const NAV = [
  { id: "home", label: "Home", icon: "home", items: [["/admin", "Dashboard"], ["/admin/messages", "Messages"], ["/admin/logins", "Login Report"], ["/admin/password", "Change Password"]] },
  { id: "jobs", label: "Jobs", icon: "briefcase", items: [["/admin/jobs", "Job Listings"], ["/admin/applications", "Applications"], ["/admin/m/categories", "Job Categories"], ["/admin/m/locations", "Locations"], ["/admin/m/courses", "Courses"], ["/admin/m/course_categories", "Course Categories"], ["/admin/m/job_alerts", "Job Alerts"], ["/admin/keywords", "Jobs by Keyword"], ["/admin/m/feeds", "Job Feeds"]] },
  { id: "users", label: "Users", icon: "users", items: [["/admin/users?role=employer", "Employers"], ["/admin/users?role=candidate", "Jobseekers"], ["/admin/m/jobseeker_fields", "Jobseeker Fields"], ["/admin/m/employer_fields", "Employer Fields"], ["/admin/m/reviews", "Company Reviews"], ["/admin/files", "Uploaded Files"]] },
  { id: "website", label: "Website", icon: "globe", items: [["/admin/pages", "Pages"], ["/admin/appearance", "Logo & Colors"], ["/admin/m/news", "News"], ["/admin/m/blog", "Blog"], ["/admin/m/slides", "Home Slider"], ["/admin/m/banners", "Banners"], ["/admin/texts", "Texts & Titles"], ["/admin/testimonials", "Testimonials"]] },
  { id: "settings", label: "Settings", icon: "sliders", items: [["/admin/settings", "Configuration Options"], ["/admin/integrations", "AdSense & Analytics"], ["/admin/gdpr", "GDPR"], ["/admin/code", "Custom Code"]] },
  { id: "payments", label: "Payments", icon: "card", items: [["/admin/payment-settings", "Payment Gateways"], ["/admin/orders?status=pending", "Approve Payments"], ["/admin/orders?status=paid", "Payments Archive"], ["/admin/orders", "All Orders"], ["/admin/products", "Packages"], ["/admin/coupons", "Coupons"], ["/admin/credits", "Credits"], ["/admin/campaigns", "Subscriptions"], ["/admin/invoices", "Invoices"], ["/admin/invoice-settings", "Invoice Settings"]] },
  { id: "extensions", label: "Extensions", icon: "box", items: [["/admin/m/faqs", "FAQ Manager"], ["/admin/newsletter", "Newsletter"], ["/admin/m/subscribers", "Subscribers"], ["/admin/tags", "Tags"], ["/admin/templates", "Resume Templates"], ["/admin/hr", "HR Contacts"], ["/admin/autopilot", "AutoPilot"]] },
  { id: "statistics", label: "Statistics", icon: "chart", items: [["/admin/reports", "Reports"], ["/admin/affiliates", "Referrals"], ["/admin/visits", "Visit Analytics"]] },
  { id: "admins", label: "Admin Users", icon: "shield", items: [["/admin/groups", "User Groups & Permissions"], ["/admin/admins", "Administrators"]] },
];
const clean = (h) => h.split("?")[0];
export function sectionFor(path) {
  let best = null, len = -1;
  for (const s of NAV) for (const [h] of s.items) { const c = clean(h); if ((path === c || path.startsWith(c + "/")) && c.length > len) { best = s.id; len = c.length; } }
  if (!best && /^\/admin\/m\//.test(path)) return "jobs";
  return best || "home";
}

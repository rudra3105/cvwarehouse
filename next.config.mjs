/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: { serverComponentsExternalPackages: ["@electric-sql/pglite", "docx"], serverActions: { bodySizeLimit: "5mb" } },
  async redirects() {
    return [
      { source: "/services/autopilot", destination: "/autopilot-job-search-service", permanent: true },
      { source: "/services/cv-distribution", destination: "/cv-distribution-service", permanent: true },
      { source: "/services/resume-writing", destination: "/human-ats-resume-writing-service", permanent: true },
      { source: "/services/linkedin", destination: "/linkedin-authority-builder-personal-branding", permanent: true },
      { source: "/tools/gratuity", destination: "/gratuity-calculator-uae-GCC", permanent: true },
    ];
  },
};
export default nextConfig;

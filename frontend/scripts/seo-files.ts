// Writes public/robots.txt, public/sitemap.xml and public/_redirects from the route table.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PAGES, SITE_URL, canonicalUrl } from "../src/seo/site";

const pub = join(process.cwd(), "public");
mkdirSync(pub, { recursive: true });
const today = new Date().toISOString().slice(0, 10);

const urls = PAGES.filter((p) => p.indexable).map((p) =>
  `  <url>\n    <loc>${canonicalUrl(p.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`).join("\n");
writeFileSync(join(pub, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);

writeFileSync(join(pub, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /app/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Dashboard routes are client-side: serve the dashboard shell for anything under /app/.
// There is deliberately NO catch-all, so unknown URLs get the real 404.html with a 404 status.
writeFileSync(join(pub, "_redirects"), `/app/*  /app/index.html  200\n`);
console.log(`SEO files written for ${SITE_URL}`);

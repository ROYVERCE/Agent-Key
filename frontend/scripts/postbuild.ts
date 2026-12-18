// After `vite build`: write one prerendered HTML file per route (correct <title>, description, canonical,
// social tags and JSON-LD for crawlers that do not run JavaScript) plus a real 404.html.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { APP_PAGE, NOT_FOUND_PAGE, OG_IMAGE, OG_IMAGE_ALT, PAGES, SITE_NAME, SITE_URL, canonicalUrl, type PageMeta } from "../src/seo/site";
import { FAQS } from "../src/site/faq";

const dist = join(process.cwd(), "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function jsonLd(p: PageMeta): string[] {
  const out: unknown[] = [];
  if (p.path === "/") {
    out.push({ "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon-512.png` });
    out.push({ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL });
  }
  if (p.path === "/faq") {
    out.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  }
  return out.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`);
}

function head(p: PageMeta, withCanonical: boolean): string {
  const url = canonicalUrl(p.path);
  return [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<meta name="robots" content="${p.indexable ? "index,follow" : "noindex,nofollow"}" />`,
    withCanonical ? `<link rel="canonical" href="${url}" />` : "",
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    withCanonical ? `<meta property="og:url" content="${url}" />` : "",
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(p.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    ...jsonLd(p),
  ].filter(Boolean).join("\n    ");
}

function fallback(p: PageMeta): string {
  const nav = PAGES.map((x) => `<a href="${x.path}">${esc(x.h1)}</a>`).join(" · ");
  return `<main style="max-width:44rem;margin:0 auto;padding:4rem 1.5rem;font-family:system-ui,sans-serif;color:#EAF0FF"><h1>${esc(p.h1)}</h1><p style="color:#9FB0DB">${esc(p.description)}</p><nav aria-label="Site">${nav}</nav></main>`;
}

function render(p: PageMeta, withCanonical = true) {
  return template.replace("<!--SEO-->", head(p, withCanonical)).replace("<!--FALLBACK-->", fallback(p));
}
function write(path: string, html: string) {
  const dir = path === "/" ? dist : join(dist, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

for (const p of PAGES) write(p.path, render(p));
write(APP_PAGE.path, render(APP_PAGE));
writeFileSync(join(dist, "404.html"), render(NOT_FOUND_PAGE, false));
console.log(`Prerendered ${PAGES.length + 1} pages and 404.html`);

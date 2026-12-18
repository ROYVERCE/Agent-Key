// Post-build site audit. Run: npm run check -w frontend  (add --external to also ping external URLs)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { APP_PAGE, PAGES, SITE_URL, canonicalUrl } from "../src/seo/site";

const root = process.cwd(), dist = join(root, "dist"), src = join(root, "src");
const failures: string[] = []; let passed = 0;
const ok = (cond: boolean, msg: string) => { if (cond) passed++; else failures.push(msg); };
const read = (p: string) => readFileSync(p, "utf8");
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

// 1. Required files
for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml", "favicon.svg", "favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "og-image.png", "site.webmanifest", "_headers", "_redirects"])
  ok(existsSync(join(dist, f)), `missing dist/${f}`);

// 2. Per-page metadata
const titles = new Set<string>(), descs = new Set<string>();
for (const p of [...PAGES, APP_PAGE]) {
  const file = join(dist, p.path === "/" ? "" : p.path, "index.html");
  if (!existsSync(file)) { failures.push(`missing prerendered page for ${p.path}`); continue; }
  const h = read(file);
  const title = /<title>([^<]*)<\/title>/.exec(h)?.[1] ?? "";
  const desc = /<meta name="description" content="([^"]*)"/.exec(h)?.[1] ?? "";
  ok(title.length >= 20 && title.length <= 65, `${p.path}: title length ${title.length} (want 20-65)`);
  ok(desc.length >= 70 && desc.length <= 160, `${p.path}: description length ${desc.length} (want 70-160)`);
  ok(!titles.has(title) && !descs.has(desc), `${p.path}: title/description duplicates another page`);
  titles.add(title); descs.add(desc);
  ok((h.match(/<h1[ >]/g) ?? []).length === 1, `${p.path}: expected exactly one <h1> in prerendered HTML`);
  ok(/<html lang="en"/.test(h), `${p.path}: missing html lang`);
  ok(h.includes(`<link rel="canonical" href="${canonicalUrl(p.path)}" />`), `${p.path}: wrong or missing canonical`);
  ok(/og:image:alt/.test(h) && /twitter:image:alt/.test(h), `${p.path}: missing social image alt`);
  ok(/name="viewport"/.test(h) && /rel="icon"/.test(h), `${p.path}: missing viewport or favicon link`);
  ok(h.includes(p.indexable ? 'content="index,follow"' : 'content="noindex,nofollow"'), `${p.path}: wrong robots meta`);
}
const nf = existsSync(join(dist, "404.html")) ? read(join(dist, "404.html")) : "";
ok(nf.includes("noindex") && !nf.includes('rel="canonical"'), "404.html must be noindex and have no canonical");
ok(!existsSync(join(dist, "_redirects")) || !/^\/\*\s/m.test(read(join(dist, "_redirects"))), "_redirects has a catch-all that would hide real 404s");

// 3. robots + sitemap
const robots = existsSync(join(dist, "robots.txt")) ? read(join(dist, "robots.txt")) : "";
ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`) && robots.includes("Disallow: /app/"), "robots.txt must reference the sitemap and disallow /app/");
const sm = existsSync(join(dist, "sitemap.xml")) ? read(join(dist, "sitemap.xml")) : "";
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(JSON.stringify(locs) === JSON.stringify(PAGES.filter((p) => p.indexable).map((p) => canonicalUrl(p.path))), "sitemap.xml does not match the indexable route list");
ok(!locs.some((l) => l.includes("/app")), "sitemap.xml must not list /app");
ok(!SITE_URL.includes("agentkey.example") || !process.env.CI_STRICT_SITE_URL, "VITE_SITE_URL is still the placeholder");

// 4. Source audits
const files = walk(src).filter((f) => f.endsWith(".tsx"));
const known = new Set(PAGES.map((p) => p.path));
const appRoutes = new Set(["/app"]);
for (const m of read(join(src, "AppRoutes.tsx")).matchAll(/path="([^"*]+)"/g)) appRoutes.add(`/app/${m[1]}`);
const pageFileFor = (path: string) => { const base = PAGES.find((p) => p.path === path); if (!base) return null;
  const name = path === "/" ? "Landing" : path.slice(1).split("-").map((s) => s[0].toUpperCase() + s.slice(1)).join(""); return join(src, "site/pages", `${name}.tsx`); };

const linkRe = /(?:\bto=|\bhref=|\bto:\s*)(?:"([^"]+)"|\{`([^`]+)`\})/g;
let links = 0;
for (const f of files) {
  const text = read(f), rel = relative(root, f);
  for (const m of text.matchAll(linkRe)) {
    const raw = m[1] ?? m[2]; if (!raw.startsWith("/") || raw.startsWith("//")) continue; links++;
    const [pathAndQuery, hash] = raw.split("#"); let path = pathAndQuery.split("?")[0];
    if (path.includes("${")) { path = path.slice(0, path.indexOf("${")); ok([...appRoutes].some((r) => r.startsWith(path.replace(/\/$/, ""))) || path === "/app/agents/", `${rel}: dynamic link ${raw} matches no route`); continue; }
    path = path.replace(/\/$/, "") || "/";
    const exists = known.has(path) || appRoutes.has(path) || /^\/app\/agents\/[^/]+$/.test(path) || ["/favicon.svg", "/og-image.png"].includes(path);
    ok(exists, `${rel}: broken internal link ${raw}`);
    if (hash && pageFileFor(path)) ok(read(pageFileFor(path)!).includes(`id="${hash}"`), `${rel}: link ${raw} points to a missing #${hash} anchor`);
  }
  for (const m of text.matchAll(/<img\b[^>]*>/g)) ok(/\balt=/.test(m[0]), `${rel}: <img> without alt`);
  for (const m of text.matchAll(/<svg\b[^>]*role="img"[^>]*>/g)) ok(/aria-label=/.test(m[0]), `${rel}: svg role="img" without aria-label`);
  for (const m of text.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) ok(/rel="[^"]*noopener|rel="[^"]*noreferrer/.test(m[0]), `${rel}: target=_blank without rel=noopener`);
  for (const m of text.matchAll(/<input\b(?![^>]*type="checkbox")[^>]*>/g)) if (!/tabIndex=\{-1\}/.test(m[0])) ok(/\bid=/.test(m[0]) || /aria-label/.test(m[0]) || /inputCls/.test(m[0]), `${rel}: <input> without id/aria-label (needs a label)`); // inputCls is only used inside <Field>, which wraps the control in a <label>
}
const pageFiles = files.filter((f) => f.includes("site/pages"));
for (const f of pageFiles) ok((read(f).match(/<h1[ >]/g) ?? []).length <= 1, `${relative(root, f)}: more than one <h1>`);
// No emoji characters anywhere in source (icons only)
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2705}\u{274C}]/u;
for (const f of files) ok(!emoji.test(read(f)), `${relative(root, f)}: contains an emoji (use an icon)`);

// 5. External links (listed always; pinged only with --external)
const externals = new Set<string>();
for (const f of files) for (const m of read(f).matchAll(/https?:\/\/[^\s"'`)}<]+/g)) if (!/w3\.org|schema\.org|example\.com|agentkey\.example|localhost|YOUR-|\$\{/.test(m[0])) externals.add(m[0].replace(/[.,]$/, ""));
if (process.argv.includes("--external")) {
  for (const u of externals) { try { const r = await fetch(u, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000) }); ok(r.status < 400, `external link ${u} returned ${r.status}`); } catch { failures.push(`external link ${u} unreachable`); } }
}

console.log(`Checked ${PAGES.length + 1} pages, ${links} internal links, ${files.length} source files. External links found: ${externals.size}${process.argv.includes("--external") ? "" : " (run with --external to ping them)"}.`);
if (failures.length) { console.error(`\n${failures.length} problem(s):\n - ${failures.join("\n - ")}\n(${passed} checks passed)`); process.exit(1); }
console.log(`All ${passed} checks passed.`);

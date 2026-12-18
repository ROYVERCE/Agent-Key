import { useEffect } from "react";
import { canonicalUrl, OG_IMAGE, OG_IMAGE_ALT, SITE_NAME, type PageMeta } from "../seo/site";

function upsert(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) { el = create(); document.head.appendChild(el); }
  el.setAttribute(attr, value);
}
const meta = (key: "name" | "property", name: string, content: string) =>
  upsert(`meta[${key}="${name}"]`, () => { const m = document.createElement("meta"); m.setAttribute(key, name); return m; }, "content", content);

/** Keeps title, description, canonical, robots and social tags correct on client-side navigation. */
export function useSeo(page: PageMeta) {
  useEffect(() => {
    document.title = page.title;
    meta("name", "description", page.description);
    meta("name", "robots", page.indexable ? "index,follow" : "noindex,nofollow");
    const url = canonicalUrl(page.path);
    upsert('link[rel="canonical"]', () => { const l = document.createElement("link"); l.rel = "canonical"; return l; }, "href", url);
    meta("property", "og:type", "website");
    meta("property", "og:site_name", SITE_NAME);
    meta("property", "og:title", page.title);
    meta("property", "og:description", page.description);
    meta("property", "og:url", url);
    meta("property", "og:image", OG_IMAGE);
    meta("property", "og:image:alt", OG_IMAGE_ALT);
    meta("name", "twitter:card", "summary_large_image");
    meta("name", "twitter:title", page.title);
    meta("name", "twitter:description", page.description);
    meta("name", "twitter:image", OG_IMAGE);
    meta("name", "twitter:image:alt", OG_IMAGE_ALT);
  }, [page]);
}

// Single source for site identity and per-page metadata. Used by the browser (useSeo) AND by
// build scripts (sitemap, robots, prerendered HTML, link checker). Must stay free of React/DOM imports.
const viteEnv = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {});
const procEnv = ((globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {});
const pick = (k: string) => viteEnv[k] || procEnv[k];

/**
 * Your live website address, used for canonical URLs, sitemap.xml and social cards.
 * Locally it falls back to http://localhost:5173. On Vercel set VITE_SITE_URL to your real address
 * (for example https://your-project.vercel.app) in Project Settings → Environment Variables.
 */
export const SITE_URL = (pick("VITE_SITE_URL") || "http://localhost:5173").replace(/\/$/, "");
export const CONTACT_EMAIL = pick("VITE_CONTACT_EMAIL") || "classicroykizzy@gmail.com";
export const WHATSAPP_NUMBER = "+255614303771";
export const WHATSAPP_DISPLAY = "+255 614 303 771";
export const WHATSAPP_LINK = "https://wa.me/255614303771";
export const SITE_NAME = "AGENTKEY";
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT = "AGENTKEY: one owner account controlling an AI agent that a product can verify";

export interface PageMeta {
  path: string;
  title: string;          // aim for 30-60 characters
  description: string;    // aim for 70-160 characters
  h1: string;
  indexable: boolean;
  priority: number;
  changefreq: "weekly" | "monthly" | "yearly";
}

export const PAGES: PageMeta[] = [
  { path: "/", title: "AGENTKEY | Identity and permissions for AI agents",
    description: "One sign-in controls every AI agent. Grant permissions that expire, and let health, fintech, support and e-commerce products check them with one API call.",
    h1: "Know which AI agent is acting, and exactly what it may do", indexable: true, priority: 1, changefreq: "weekly" },
  { path: "/how-it-works", title: "How AGENTKEY works | Register, authorize, verify",
    description: "Create an account, register an agent, and issue a permission that expires. A product can ask AGENTKEY if that agent may act before it does.",
    h1: "How AGENTKEY works", indexable: true, priority: 0.9, changefreq: "monthly" },
  { path: "/pricing", title: "Pricing | AGENTKEY AI agent permissions",
    description: "Start free with 2 agents and 1,000 checks a month. Paid plans start at $10 a month, about half of ChatGPT Plus, with priority support.",
    h1: "Simple pricing that starts free", indexable: true, priority: 0.8, changefreq: "monthly" },
  { path: "/roadmap", title: "Product roadmap | AGENTKEY",
    description: "See what AGENTKEY supports today and what we plan to build next for AI agent identity, authorization, developer onboarding and teams.",
    h1: "A clear path from first agent to production", indexable: true, priority: 0.7, changefreq: "monthly" },
  { path: "/docs", title: "API documentation | AGENTKEY verification API",
    description: "How the AGENTKEY verification API works: issue a permission, send a proof, read the approved or rejected answer, and handle every error.",
    h1: "API documentation", indexable: true, priority: 0.8, changefreq: "monthly" },
  { path: "/faq", title: "FAQ | AGENTKEY AI agent identity and permissions",
    description: "How sign-in works, which products can use AGENTKEY, how to stop an agent, what it costs, and how a developer checks a permission with one API call.",
    h1: "Frequently asked questions", indexable: true, priority: 0.7, changefreq: "monthly" },
  { path: "/contact", title: "Contact AGENTKEY | Questions and feedback",
    description: "Send the AGENTKEY team a question, bug report or feedback by form, email or WhatsApp. We reply to every message we receive.",
    h1: "Contact us", indexable: true, priority: 0.5, changefreq: "yearly" },
  { path: "/privacy", title: "Privacy Policy | AGENTKEY",
    description: "What AGENTKEY stores when you sign in, where agent permissions and verification logs are kept, and how to ask for deletion.",
    h1: "Privacy Policy", indexable: true, priority: 0.3, changefreq: "yearly" },
  { path: "/terms", title: "Terms of Service | AGENTKEY",
    description: "Rules for using AGENTKEY: your account controls your agents, permissions can be revoked, and AGENTKEY is not a bank or payment service.",
    h1: "Terms of Service", indexable: true, priority: 0.3, changefreq: "yearly" },
];

/** The application shell. Real users reach it, search engines should not index it. */
export const APP_PAGE: PageMeta = {
  path: "/app", title: "Dashboard | AGENTKEY", description: "Sign in to manage your AI agents, issue expiring permissions, and read verification logs from one account.",
  h1: "Dashboard", indexable: false, priority: 0, changefreq: "weekly",
};
export const NOT_FOUND_PAGE: PageMeta = {
  path: "/404", title: "Page not found | AGENTKEY", description: "This page does not exist. Return to the AGENTKEY home page.",
  h1: "Page not found", indexable: false, priority: 0, changefreq: "yearly",
};

export const canonicalUrl = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);
export const metaForPath = (path: string): PageMeta =>
  [...PAGES, APP_PAGE].find((p) => p.path === path) ?? (path.startsWith("/app") ? APP_PAGE : NOT_FOUND_PAGE);

/** Every internal route a link may point to (used by the link checker). */
export const PUBLIC_PATHS = PAGES.map((p) => p.path);

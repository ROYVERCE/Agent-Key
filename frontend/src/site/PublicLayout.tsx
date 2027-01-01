import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Brand from "../components/Brand";
import SpatialBackground from "../components/SpatialBackground";
import { openCookieSettings } from "../lib/consent";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK } from "../seo/site";

const links = [
  { to: "/how-it-works", label: "How it works" },
  { to: "/docs", label: "API docs" },
  { to: "/pricing", label: "Pricing" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];
const navCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-xl px-3 py-2 text-sm transition-colors duration-200 ${isActive ? "bg-raised text-fg" : "text-muted hover:text-fg"}`;

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link btn-primary">Skip to content</a>
      <SpatialBackground />
      <header className="glass sticky top-3 z-40 mx-3 mt-3 rounded-2xl sm:mx-auto sm:w-[min(76rem,calc(100%-2rem))]">
        <div className="flex items-center justify-between px-4 py-2.5">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((l) => <NavLink key={l.to} to={l.to} className={navCls}>{l.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/app" className="btn-primary !min-h-[40px] !px-3 text-xs sm:!px-4 sm:text-sm"><span className="sm:hidden">Launch</span><span className="hidden sm:inline">Launch app</span></Link>
            <button className="btn-quiet !px-3 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
              {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="sheet-in flex flex-col gap-1 border-t border-line p-3 lg:hidden" style={{ transformOrigin: "top" }}>
            {links.map((l) => <NavLink key={l.to} to={l.to} className={navCls}>{l.label}</NavLink>)}
          </nav>
        )}
      </header>

      <main id="main" tabIndex={-1} className="route-in mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-10 sm:px-6"><Outlet /></main>

      <footer className="mx-auto mb-4 w-[min(76rem,calc(100%-2rem))]">
        <div className="neo grid gap-8 p-8 md:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <Brand />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">Identity and permissions for AI agents. One sign-in controls every agent. Not yet security audited.</p>
          </div>
          <nav aria-label="Product"><h2 className="text-sm font-semibold">Product</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link className="hover:text-fg" to="/app">Launch app</Link></li>
              <li><Link className="hover:text-fg" to="/how-it-works">How it works</Link></li>
              <li><Link className="hover:text-fg" to="/docs">API documentation</Link></li>
              <li><Link className="hover:text-fg" to="/pricing">Pricing</Link></li>
              <li><Link className="hover:text-fg" to="/roadmap">Roadmap</Link></li>
              <li><Link className="hover:text-fg" to="/faq">FAQ</Link></li>
            </ul></nav>
          <nav aria-label="Legal"><h2 className="text-sm font-semibold">Legal</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link className="hover:text-fg" to="/privacy">Privacy Policy</Link></li>
              <li><Link className="hover:text-fg" to="/terms">Terms of Service</Link></li>
              <li><button className="hover:text-fg" onClick={openCookieSettings}>Cookie settings</button></li>
            </ul></nav>
          <div><h2 className="text-sm font-semibold">Get in touch</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link className="hover:text-fg" to="/contact">Contact form</Link></li>
              <li><a className="hover:text-fg break-all" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
              <li><a className="hover:text-fg" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">WhatsApp {WHATSAPP_DISPLAY}</a></li>
            </ul></div>
        </div>
        <p className="py-4 text-center text-xs text-muted">© {new Date().getFullYear()} AGENTKEY. All rights reserved.</p>
      </footer>
    </div>
  );
}

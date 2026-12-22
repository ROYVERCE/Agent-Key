import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Bot, FileCheck2, Globe, KeyRound, LayoutDashboard, LogOut, Menu, ScrollText, Settings, TerminalSquare, X, type LucideIcon } from "lucide-react";
import Brand from "./Brand";
import Fab from "./Fab";
import SpatialBackground from "./SpatialBackground";
import SignIn from "./SignIn";
import { Spinner } from "./ui";
import { useSeo } from "../hooks/useSeo";
import { APP_PAGE } from "../seo/site";
import { useSession } from "../hooks/useSession";

interface Item { to: string; label: string; icon: LucideIcon; end?: boolean }
const groups: { title: string; items: Item[] }[] = [
  { title: "Workspace", items: [
    { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/app/agents", label: "My Agents", icon: Bot },
    { to: "/app/permissions", label: "Permissions", icon: FileCheck2 } ] },
  { title: "Monitor", items: [{ to: "/app/logs", label: "Verification Logs", icon: ScrollText }] },
  { title: "Build", items: [{ to: "/app/developer", label: "Developer API", icon: TerminalSquare }] },
  { title: "Account", items: [{ to: "/app/settings", label: "Settings", icon: Settings }] },
];
const allItems = groups.flatMap((g) => g.items);

function Menu_({ onNavigate }: { onNavigate?: () => void }) {
  const { account, signOut } = useSession();
  return (
    <div className="flex h-full flex-col">
      <div className="px-2"><Brand to="/app" /></div>
      <nav aria-label="Dashboard" className="mt-7 flex-1 space-y-5 overflow-y-auto pr-1">
        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="px-3 pb-2 text-xs font-medium text-muted">{g.title}</h2>
            <ul className="space-y-1.5">
              {g.items.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} onClick={onNavigate}
                    className={({ isActive }) => `group flex min-h-[44px] items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-all duration-300 ease-smooth ${isActive ? "neo-inset text-fg" : "text-muted hover:bg-raised/60 hover:text-fg"}`}>
                    {({ isActive }) => (<><Icon size={18} strokeWidth={1.8} aria-hidden className={`transition-colors duration-300 ${isActive ? "text-accent" : "group-hover:text-accent-strong"}`} />{label}</>)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="neo-inset mt-4 space-y-2 p-3.5 text-xs">
        <p className="flex items-center gap-2 font-medium text-fg"><KeyRound size={14} className="text-accent-strong" aria-hidden />{account ? <span className="truncate font-mono">{account.ownerKey}</span> : "Not signed in"}</p>
        <p className="truncate text-muted">{account ? account.email : "One account controls every agent"}</p>
      </div>
      {account && <button className="mt-3 flex min-h-[44px] items-center gap-2 rounded-2xl px-3 text-left text-sm text-muted transition-colors hover:text-fg" onClick={() => void signOut()}><LogOut size={16} aria-hidden /> Sign out</button>}
      <Link to="/" className="mt-1 flex min-h-[44px] items-center gap-2 rounded-2xl px-3 text-sm text-muted transition-colors hover:text-fg"><Globe size={16} aria-hidden /> Back to website</Link>
    </div>
  );
}

export default function AppLayout() {
  useSeo(APP_PAGE);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { account, loading } = useSession();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [open]);
  const current = allItems.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))?.label ?? "Dashboard";

  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner label="Loading your workspace" /></div>;
  if (!account) return <div className="relative min-h-screen overflow-hidden"><SpatialBackground /><main className="relative z-10 mx-auto flex min-h-screen w-full max-w-2xl items-center justify-center px-4 py-8"><SignIn /></main></div>;

  return (
    <div className="min-h-screen lg:pl-[18.5rem]">
      <a href="#main" className="skip-link btn-primary">Skip to content</a>
      <SpatialBackground />

      <aside className="glass fixed inset-y-3 left-3 z-30 hidden w-[17rem] rounded-3xl p-4 lg:block"><Menu_ /></aside>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button className="absolute inset-0 bg-ink/70 backdrop-blur-sm" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <div className="glass sheet-in absolute inset-y-3 left-3 w-[17rem] max-w-[calc(100%-1.5rem)] rounded-3xl p-4" style={{ transformOrigin: "left" }}>
            <button className="btn-quiet absolute right-3 top-3 !min-h-[40px] !px-2.5" aria-label="Close" onClick={() => setOpen(false)}><X size={16} aria-hidden /></button>
            <Menu_ onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <header className="glass sticky top-3 z-20 mx-3 mt-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 lg:mx-4">
        <div className="flex items-center gap-3">
          <button className="btn-quiet !px-3 lg:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={18} aria-hidden /></button>
          <p className="font-display text-base font-medium" aria-live="polite">{account ? current : "Sign in"}</p>
        </div>
        <span className="neo-inset hidden items-center gap-2 px-3 py-2 text-xs text-muted sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />Web account</span>
      </header>

      <main id="main" tabIndex={-1} key={pathname} className="route-in mx-auto w-full max-w-6xl px-4 pb-32 pt-8 sm:px-6">
        <Outlet />
      </main>
      {account && <Fab />}
    </div>
  );
}

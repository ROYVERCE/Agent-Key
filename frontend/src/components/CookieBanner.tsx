import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, ShieldCheck } from "lucide-react";
import { OPEN_EVENT, getConsent, setConsent } from "../lib/consent";

export default function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const firstBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const existing = getConsent();
    if (!existing) setOpen(true); else setAnalytics(existing.analytics);
    const reopen = () => { setCustom(true); setOpen(true); };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);
  useEffect(() => { if (open) firstBtn.current?.focus({ preventScroll: true }); }, [open, custom]);

  const decide = (a: boolean) => { setConsent(a); setAnalytics(a); setOpen(false); setCustom(false); };
  if (!open) return null;

  return (
    <section role="region" aria-label="Cookie consent" aria-describedby="cc-desc"
      onKeyDown={(e) => { if (e.key === "Escape" && getConsent()) setOpen(false); }}
      className="glass sheet-in fixed bottom-4 left-4 right-4 z-[60] max-w-md rounded-2xl p-5 sm:right-auto" style={{ transformOrigin: "bottom left" }}>
      <div className="flex items-center gap-2.5">
        <Cookie size={18} className="text-accent-strong" aria-hidden />
        <h2 className="text-base font-semibold">Your privacy choices</h2>
      </div>
      <p id="cc-desc" className="mt-2 text-sm leading-relaxed text-muted">
        AGENTKEY uses only the browser storage it needs to keep you connected and signed in. It does not load analytics or advertising today.
        Choose whether we may use optional analytics in future. Details are in the <Link to="/privacy#cookies" className="text-accent-strong underline underline-offset-2">Privacy Policy</Link>.
      </p>

      {custom && (
        <div className="mt-4 space-y-3 text-sm">
          <div className="neo-inset flex items-start gap-3 p-3">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />
            <div><p className="font-medium">Necessary</p><p className="text-muted">Sign-in session and cookie choice. Always on.</p></div>
          </div>
          <label className="neo-inset flex cursor-pointer items-start gap-3 p-3">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-[#5B8CFF]" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
            <span><span className="block font-medium">Analytics</span><span className="text-muted">Not used yet. Your choice is saved for if we add privacy-friendly analytics.</span></span>
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2.5">
        {custom ? (
          <button ref={firstBtn} className="btn-primary" onClick={() => decide(analytics)}>Save choices</button>
        ) : (
          <>
            <button ref={firstBtn} className="btn-primary" onClick={() => decide(true)}>Accept all</button>
            <button className="btn-quiet" onClick={() => decide(false)}>Necessary only</button>
            <button className="btn-quiet" onClick={() => setCustom(true)}>Customize</button>
          </>
        )}
      </div>
    </section>
  );
}

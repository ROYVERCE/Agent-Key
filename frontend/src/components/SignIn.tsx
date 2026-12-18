import { useState } from "react";
import { ArrowRight, Bot, FileCheck2, KeyRound, LockKeyhole, ShieldOff, Sparkles, TerminalSquare } from "lucide-react";
import { ErrorNote, Field, inputCls } from "./ui";
import { useSession } from "../hooks/useSession";
import { errorMessage } from "../lib/format";

const controls = [
  { icon: Bot, text: "Register every AI agent under one owner key" },
  { icon: FileCheck2, text: "Issue narrow permissions that expire on their own" },
  { icon: ShieldOff, text: "Pause, revoke or invalidate an agent in one click" },
  { icon: TerminalSquare, text: "Share one verification key with the products that check it" },
];

export default function SignIn() {
  const { signIn, signUp, startDemo } = useSession();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState<"form" | "demo" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function switchMode(next: "in" | "up") {
    setMode(next);
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy("form");
    setError(null);
    try {
      if (mode === "up") await signUp({ email, password, displayName });
      else await signIn({ email, password });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function demo() {
    setBusy("demo");
    setError(null);
    try {
      await startDemo();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="card grid overflow-hidden lg:grid-cols-[1.05fr_1fr]">
        <section aria-labelledby="owner-h" className="relative border-b border-line p-6 sm:p-8 lg:border-b-0 lg:border-r lg:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
          <span className="neo-inset relative grid h-14 w-14 place-items-center">
            <span aria-hidden className="pulse-ring absolute inset-0 rounded-[14px] border border-accent/60" />
            <KeyRound size={24} className="text-accent" aria-hidden />
          </span>
          <p className="mt-5 text-xs font-medium text-accent-strong">Owner sign-in</p>
          <h1 id="owner-h" className="mt-1.5 text-3xl font-bold leading-tight sm:text-4xl">One sign-in. Every agent under control.</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            This account is the single control plane for every agent you register. One unique owner key signs each permission,
            and every pause or revoke takes effect on the very next check.
          </p>

          <ul className="mt-7 space-y-2.5">
            {controls.map((c) => (
              <li key={c.text} className="neo-inset flex items-center gap-3 px-4 py-3 text-sm">
                <c.icon size={17} className="shrink-0 text-accent-strong" aria-hidden />
                <span>{c.text}</span>
              </li>
            ))}
          </ul>

          <div className="neo-inset mt-7 flex items-center gap-3 px-4 py-3.5">
            <LockKeyhole size={17} className="shrink-0 text-accent-strong" aria-hidden />
            <div className="min-w-0">
              <p className="text-xs text-muted">Your owner key</p>
              <p className="truncate font-mono text-sm tracking-wide text-fg">ak_••••••••••••••••</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="auth-h" className="p-6 sm:p-8 lg:p-10">
          <div className="neo-inset grid grid-cols-2 gap-1 p-1" role="group" aria-label="Sign-in mode">
            {([["up", "Create account"], ["in", "Sign in"]] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                className={`min-h-[40px] rounded-[11px] px-3 text-sm font-medium transition-all duration-300 ease-smooth ${mode === value ? "bg-raised text-fg shadow-[inset_0_1px_0_rgba(255,255,255,.08)]" : "text-muted hover:text-fg"}`}
                onClick={() => switchMode(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 id="auth-h" className="mt-7 text-2xl font-bold">{mode === "up" ? "Create your owner sign-in" : "Welcome back"}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {mode === "up"
              ? "Email and password. No wallet, no test network, no token."
              : "Sign in to manage the agents, permissions and verification logs on this account."}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "up" && (
              <Field label="Display name" hint="Shown only to you in this dashboard.">
                <input className={inputCls} value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={64} autoComplete="name" placeholder="Ada Lovelace" />
              </Field>
            )}
            <Field label="Email">
              <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@company.com" />
            </Field>
            <Field label="Password" hint="At least 8 characters. Stored only as a hash on the AGENTKEY server.">
              <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === "up" ? "new-password" : "current-password"} placeholder="••••••••" />
            </Field>
            {error && <ErrorNote>{error}</ErrorNote>}
            <button className="btn-primary w-full" disabled={busy !== null}>
              {busy === "form" ? "Please wait" : mode === "up" ? "Create owner account" : "Sign in"}
              {busy === null && <ArrowRight size={16} aria-hidden />}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3 text-xs text-muted" aria-hidden>
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>

          <button type="button" className="btn-quiet mt-6 w-full" disabled={busy !== null} onClick={() => void demo()}>
            <Sparkles size={16} className="text-accent-strong" aria-hidden />
            {busy === "demo" ? "Preparing your workspace" : "Explore the demo workspace"}
          </button>
          <p className="mt-2 text-center text-xs leading-relaxed text-muted">
            Opens a ready account with two agents, two permissions and sample verification logs. No signup needed.
          </p>
        </section>
      </div>
    </div>
  );
}

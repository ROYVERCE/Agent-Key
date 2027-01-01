import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Github, KeyRound } from "lucide-react";
import { Link } from "react-router-dom";
import { ErrorNote, Field, inputCls } from "./ui";
import Brand from "./Brand";
import { useSession } from "../hooks/useSession";
import { errorMessage } from "../lib/format";

export default function SignIn() {
  const { signIn, signUp, signInGoogle, signInGithub } = useSession();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState<"form" | "google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function switchMode(next: "in" | "up") {
    setMode(next);
    setError(null);
    setAcceptedTerms(false);
    setPassword("");
  }

  function canContinue(requireConsent = false) {
    if ((mode === "up" || requireConsent) && !acceptedTerms) {
      setError("Please read and accept the Terms of Service and Privacy Policy before continuing.");
      return false;
    }
    return true;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canContinue()) return;
    setBusy("form");
    setError(null);
    try {
      if (mode === "up") await signUp({ email, password, displayName });
      else await signIn({ email, password });
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(null); }
  }

  async function social(provider: "google" | "github") {
    if (!canContinue(true)) return;
    setBusy(provider);
    setError(null);
    try {
      if (provider === "google") await signInGoogle();
      else await signInGithub();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(null); }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-md items-center justify-center py-8">
      <section className="auth-card w-full rounded-3xl p-6 sm:p-8" aria-labelledby="auth-title">
        <div className="mb-8 flex justify-center"><Brand /></div>
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-accent/30 bg-accent/10">
          <KeyRound size={22} className="text-accent" aria-hidden />
        </div>
        <h1 id="auth-title" className="text-center text-2xl font-bold tracking-tight">
          {mode === "up" ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-muted">
          {mode === "up" ? "Create one secure account to manage your AI agents." : "Sign in to continue to your AGENTKEY workspace."}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-line bg-ink/30 p-1" role="group" aria-label="Account action">
          <button type="button" onClick={() => switchMode("in")} aria-pressed={mode === "in"}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${mode === "in" ? "bg-raised text-fg shadow-sm" : "text-muted hover:text-fg"}`}>Sign in</button>
          <button type="button" onClick={() => switchMode("up")} aria-pressed={mode === "up"}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${mode === "up" ? "bg-raised text-fg shadow-sm" : "text-muted hover:text-fg"}`}>Create account</button>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-ink/25 p-2" role="group" aria-label="Continue with a social account">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="auth-social !min-h-[42px] !gap-0 !px-2" disabled={busy !== null}
              aria-label="Continue with Google" title="Continue with Google" onClick={() => void social("google")}>
              <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15Z"/>
                <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/>
                <path fill="#4CAF50" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/>
                <path fill="#1976D2" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3c1.6-4.8 6.1-8.3 11.4-8.3Z"/>
              </svg>
              <span className="sr-only">{busy === "google" ? "Connecting to Google" : "Google"}</span>
            </button>
            <button type="button" className="auth-social !min-h-[42px] !gap-0 !px-2" disabled={busy !== null}
              aria-label="Continue with GitHub" title="Continue with GitHub" onClick={() => void social("github")}>
              <Github size={19} aria-hidden />
              <span className="sr-only">{busy === "github" ? "Connecting to GitHub" : "GitHub"}</span>
            </button>
          </div>
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-muted" aria-hidden>
          <span className="h-px flex-1 bg-line" /> or continue with email <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "up" && (
            <Field label="Display name">
              <input className={inputCls} value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                maxLength={64} autoComplete="name" placeholder="Your name" />
            </Field>
          )}
          <Field label="Email">
            <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              required autoComplete="email" placeholder="you@example.com" />
          </Field>
          <Field label="Password" hint={mode === "up" ? "Use at least 8 characters." : undefined}>
            <div className="relative mt-1.5">
              <input className={inputCls + " pr-12"} type={showPassword ? "text" : "password"} value={password}
                onChange={(e) => setPassword(e.target.value)} required minLength={mode === "up" ? 8 : undefined}
                autoComplete={mode === "up" ? "new-password" : "current-password"} placeholder="Enter your password" />
              <button type="button" className="absolute inset-y-0 right-2 grid w-10 place-items-center text-muted hover:text-fg"
                aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}
                onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
              <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} />
              <span>I have read and agree to the <Link className="text-accent-strong underline underline-offset-2" to="/terms" target="_blank">Terms of Service</Link> and <Link className="text-accent-strong underline underline-offset-2" to="/privacy" target="_blank">Privacy Policy</Link>. Required before creating an account or continuing with Google/GitHub.</span>
          </label>

          {error && <ErrorNote>{error}</ErrorNote>}
          <button className="btn-primary w-full" disabled={busy !== null}>
            {busy === "form" ? "Please wait…" : mode === "up" ? "Create account" : "Sign in"}
            {busy === null && <ArrowRight size={16} aria-hidden />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {mode === "up" ? "Already have an account?" : "New to AGENTKEY?"}{" "}
          <button type="button" className="font-semibold text-accent-strong hover:underline" onClick={() => switchMode(mode === "up" ? "in" : "up")}>
            {mode === "up" ? "Sign in" : "Create account"}
          </button>
        </p>
        <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">Your password is managed by Firebase Authentication. AGENTKEY does not receive or store your raw password.</p>
      </section>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Mail, MessageCircle, Send } from "lucide-react";
import { ErrorNote, Spinner } from "../../components/ui";
import { validateContact, type ContactErrors, type ContactInput } from "../../lib/contact";
import { api } from "../../lib/api";
import { errorMessage } from "../../lib/format";
import { useSeo } from "../../hooks/useSeo";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK, metaForPath } from "../../seo/site";

const empty: ContactInput = { name: "", email: "", message: "", consent: false, website: "" };

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-bad"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />{msg}</p> : null;
}

export default function Contact() {
  useSeo(metaForPath("/contact"));
  const [v, setV] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = validateContact(v);
    setErrors(r.errors);
    if (!r.ok) { document.getElementById(`c-${Object.keys(r.errors)[0]}`)?.focus(); return; }
    if (r.spam) { setState("sent"); return; }             // honeypot filled: act as if sent, send nothing
    setState("sending");
    try {
      await api("/api/v1/contact", { body: { name: v.name.trim(), email: v.email.trim(), message: v.message.trim() } });
    } catch (e) { setErr(errorMessage(e)); setState("error"); return; }
    setState("sent"); setV(empty);
  }
  const set = <K extends keyof ContactInput>(k: K, val: ContactInput[K]) => setV((p) => ({ ...p, [k]: val }));

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
      <header>
        <h1 className="text-4xl font-bold sm:text-5xl">Contact us</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">Questions, bug reports, plan upgrades or ideas. Use the form, send an email, or message us on WhatsApp. We read every message.</p>
        <div className="mt-8 space-y-4 text-sm">
          <p className="flex items-center gap-3"><span className="neo-inset grid h-10 w-10 shrink-0 place-items-center"><Mail size={17} className="text-accent-strong" aria-hidden /></span>
            <span>Email: <a className="break-all text-accent-strong underline underline-offset-2" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></span></p>
          <p className="flex items-center gap-3"><span className="neo-inset grid h-10 w-10 shrink-0 place-items-center"><MessageCircle size={17} className="text-accent-strong" aria-hidden /></span>
            <span>WhatsApp: <a className="text-accent-strong underline underline-offset-2" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY}</a></span></p>
        </div>
        <p className="mt-6 text-sm leading-relaxed text-muted">Opening the app for the first time? The <Link className="text-accent-strong underline underline-offset-2" to="/how-it-works">How it works</Link> page explains everything in plain language.</p>
      </header>

      <div className="neo p-6 sm:p-8">
        <div aria-live="polite">
          {state === "sent" && (
            <div className="neo-inset mb-6 flex items-start gap-3 border-l-4 border-l-accent p-4" role="status">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />
              <p className="text-sm"><span className="font-semibold">Message sent.</span> Thank you. We will reply to the email you provided.</p>
            </div>
          )}
          {state === "error" && <div className="mb-6"><ErrorNote>{err} Please try again or email {CONTACT_EMAIL}.</ErrorNote></div>}
        </div>
        <form onSubmit={submit} noValidate className="space-y-5">
          <div>
            <label htmlFor="c-name" className="text-sm font-medium">Name</label>
            <input id="c-name" className="field mt-1.5" autoComplete="name" maxLength={100} value={v.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
            <FieldError id="e-name" msg={errors.name} />
          </div>
          <div>
            <label htmlFor="c-email" className="text-sm font-medium">Email</label>
            <input id="c-email" type="email" className="field mt-1.5" autoComplete="email" maxLength={254} value={v.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} />
            <FieldError id="e-email" msg={errors.email} />
          </div>
          <div>
            <label htmlFor="c-message" className="text-sm font-medium">Message</label>
            <textarea id="c-message" rows={6} className="field mt-1.5" maxLength={2000} value={v.message} onChange={(e) => set("message", e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? "e-message" : "h-message"} />
            <p id="h-message" className="mt-1.5 text-xs text-muted">{v.message.length} / 2000</p>
            <FieldError id="e-message" msg={errors.message} />
          </div>
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} /></label></div>
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input id="c-consent" type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#5B8CFF]" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "e-consent" : undefined} />
              <span className="text-muted">I agree that AGENTKEY may use my name and email to reply. See the <Link className="text-accent-strong underline underline-offset-2" to="/privacy">Privacy Policy</Link>.</span>
            </label>
            <FieldError id="e-consent" msg={errors.consent} />
          </div>
          <button className="btn-primary w-full sm:w-auto" disabled={state === "sending"}>{state === "sending" ? <Spinner label="Sending" /> : <><Send size={16} aria-hidden /> Send message</>}</button>
        </form>
      </div>
    </div>
  );
}

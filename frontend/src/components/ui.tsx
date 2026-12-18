import { useState, type ReactNode } from "react";
import { AlertTriangle, Ban, Check, CheckCircle2, Circle, Clock, Copy, Loader2, type LucideIcon } from "lucide-react";
import type { PermState } from "../lib/api";

export function Spinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted" role="status">
      <Loader2 size={16} className="animate-spin" aria-hidden /> {label ?? "Loading"}
    </span>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="neo-inset flex items-start gap-3 border-l-4 border-l-white px-4 py-3.5 text-sm text-fg">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-bad" aria-hidden />
      <div className="min-w-0 break-words"><span className="font-semibold">Error. </span>{children}</div>
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn-quiet !min-h-[36px] !px-3 !py-1 text-xs"
      onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}
    >
      {done ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />} {done ? "Copied" : label}
    </button>
  );
}

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="neo-inset overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <span className="text-xs text-muted">{label}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

const tones = {
  ok: "border-ok/50 bg-accent/15 text-ok",
  bad: "border-white/60 bg-white/10 text-bad font-semibold",
  warn: "border-warn/40 bg-transparent text-warn",
  mute: "border-line bg-raised text-muted",
} as const;
const toneIcon: Record<keyof typeof tones, LucideIcon> = { ok: CheckCircle2, bad: Ban, warn: Clock, mute: Circle };

export function Badge({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const Icon = toneIcon[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      <Icon size={13} aria-hidden /> {children}
    </span>
  );
}

const permLabel: Record<PermState, [keyof typeof tones, string]> = {
  active: ["ok", "Active"], expired: ["warn", "Expired"], revoked: ["bad", "Revoked"],
  superseded: ["bad", "Superseded"], "agent-inactive": ["warn", "Agent inactive"], "agent-revoked": ["bad", "Agent revoked"],
};
export function PermBadge({ state }: { state: PermState | undefined }) {
  if (!state) return <Badge tone="mute">Checking</Badge>;
  const [tone, text] = permLabel[state];
  return <Badge tone={tone}>{text}</Badge>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
export const inputCls = "field mt-1.5";

/** Two-step confirmation for destructive actions (no window.confirm). */
export function ConfirmButton({ label, confirmLabel, onConfirm, disabled }: { label: string; confirmLabel: string; onConfirm: () => void; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  if (!armed) return <button type="button" className="btn-quiet" disabled={disabled} onClick={() => setArmed(true)}>{label}</button>;
  return (
    <span className="inline-flex gap-2">
      <button type="button" className="btn bg-white font-semibold text-ink hover:opacity-90" onClick={() => { setArmed(false); onConfirm(); }}>{confirmLabel}</button>
      <button type="button" className="btn-quiet" onClick={() => setArmed(false)}>Cancel</button>
    </span>
  );
}

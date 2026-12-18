const KEY = "agentkey.consent.v1";
export const OPEN_EVENT = "agentkey:open-cookie-settings";

export interface Consent { analytics: boolean; decidedAt: number }

export function getConsent(): Consent | null {
  try { const raw = localStorage.getItem(KEY); return raw ? (JSON.parse(raw) as Consent) : null; } catch { return null; }
}
export function setConsent(analytics: boolean) {
  try { localStorage.setItem(KEY, JSON.stringify({ analytics, decidedAt: Date.now() } satisfies Consent)); } catch { /* storage blocked: choice is not persisted */ }
}
/** Gate for any future non-essential script. AGENTKEY currently loads no analytics or advertising. */
export const hasAnalyticsConsent = () => getConsent()?.analytics === true;
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));

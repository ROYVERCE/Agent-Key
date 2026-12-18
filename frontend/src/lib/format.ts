export const fmtDate = (d: string | number | Date) =>
  new Date(typeof d === "number" ? d * 1000 : d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function timeLeft(unixSeconds: number, nowMs = Date.now()) {
  const s = unixSeconds - Math.floor(nowMs / 1000);
  if (s <= 0) return "expired";
  if (s < 3600) return `${Math.ceil(s / 60)} min left`;
  if (s < 86400) return `${Math.floor(s / 3600)} h left`;
  return `${Math.floor(s / 86400)} d left`;
}

export function errorMessage(e: unknown): string {
  const err = e as { shortMessage?: string; message?: string };
  const m = err?.shortMessage ?? err?.message ?? "Something went wrong";
  return m.length > 220 ? `${m.slice(0, 220)}…` : m;
}

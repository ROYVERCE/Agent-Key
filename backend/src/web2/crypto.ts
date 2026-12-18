import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function id(prefix: string, bytes = 12) {
  return prefix + randomBytes(bytes).toString("base64url");
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const got = scryptSync(password, salt, 32);
  const expected = Buffer.from(hash, "hex");
  return got.length === expected.length && timingSafeEqual(got, expected);
}

/** Stable JSON so a signature covers the same bytes every time. */
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => canonical(item)).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj).sort().map((key) => `${JSON.stringify(key)}:${canonical(obj[key])}`).join(",")}}`;
}

export interface ProofPayload {
  v: 1;
  permissionId: string;
  agentId: string;
  ownerKey: string;
  action: string;
  resource: string;
  expiresAt: number;
  version: number;
  spendingLimitCents: number | null;
}

export function issueProof(secret: string, payload: ProofPayload) {
  const body = Buffer.from(canonical(payload)).toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("hex");
  return `${body}.${sig}`;
}

export function readProof(secret: string, proof: string): ProofPayload | null {
  const dot = proof.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = proof.slice(0, dot);
  const sig = proof.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as ProofPayload;
    if (parsed?.v !== 1 || typeof parsed.permissionId !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

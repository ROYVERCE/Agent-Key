const base = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export const API_ORIGIN = base || (import.meta.env.DEV ? "http://localhost:8788" : typeof window !== "undefined" ? window.location.origin : "");

export interface Account {
  id: string;
  email: string;
  displayName: string;
  ownerKey: string;
  verifyApiKey: string;
  createdAt: string;
}

export interface Agent {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  status: "active" | "inactive" | "revoked";
  version: number;
  createdAt: string;
}

export interface Permission {
  id: string;
  ownerId: string;
  agentId: string;
  name: string;
  action: string;
  resource: string;
  spendingLimitCents: number | null;
  expiresAt: number;
  version: number;
  revoked: boolean;
  proof: string;
  createdAt: string;
}

export interface VerifyLog {
  id: string;
  ownerId: string;
  agentId: string;
  requestId: string;
  action: string;
  resource: string;
  approved: boolean;
  reason: string;
  createdAt: string;
}

export type PermState = "active" | "expired" | "revoked" | "superseded" | "agent-inactive" | "agent-revoked";

export function permissionState(agent: Agent | undefined, permission: Permission, nowSec = Math.floor(Date.now() / 1000)): PermState {
  if (!agent || agent.status === "revoked") return "agent-revoked";
  if (agent.status === "inactive") return "agent-inactive";
  if (permission.revoked) return "revoked";
  if (permission.version !== agent.version) return "superseded";
  if (permission.expiresAt <= nowSec) return "expired";
  return "active";
}

export class ApiError extends Error { constructor(message: string, readonly status: number) { super(message); this.name = "ApiError"; } }

async function parse(res: Response) {
  const data = await res.json().catch(() => ({})) as { error?: string; reason?: string };
  if (!res.ok) throw new ApiError(data.error || data.reason || `Request failed (${res.status})`, res.status);
  return data;
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["content-type"] = "application/json";
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(`${base}${path}`, {
      method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });
    return await parse(res) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("The server took too long to respond. Check your connection and try again.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function verifyCall(input: { apiKey: string; requestId: string; agentId: string; action: string; resource: string; proof: string; amountUsd?: number }) {
  const res = await fetch(`${base}/api/v1/verify`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": input.apiKey },
    body: JSON.stringify({
      requestId: input.requestId,
      agentId: input.agentId,
      action: input.action,
      resource: input.resource,
      proof: input.proof,
      ...(input.amountUsd !== undefined ? { amountUsd: input.amountUsd } : {}),
    }),
  });
  const data = await res.json().catch(() => ({ approved: false, reason: "Verification unavailable" })) as { approved: boolean; reason: string };
  return { status: res.status, ...data };
}

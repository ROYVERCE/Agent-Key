import { Hono } from "hono";
import { cors } from "hono/cors";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { checkPassword, hashPassword, id, issueProof, readProof, sha256, type ProofPayload } from "./crypto.js";
import type { Store, User } from "./store.js";
import { firebaseAuthRoutes } from "./firebase-auth.js";
import { publicUser } from "./public-user.js";

const email = z.string().trim().email().max(120).transform((v) => v.toLowerCase());
const password = z.string().min(8).max(200);
const name = z.string().trim().min(1).max(80);
const slug = z.string().trim().regex(/^[A-Za-z0-9_.:/-]{1,80}$/);

const signupSchema = z.object({
  email,
  password,
  displayName: z.string().trim().max(64).optional(),
});
const signinSchema = z.object({ email, password });
const agentSchema = z.object({ name, description: z.string().trim().max(500).optional() });
const agentPatch = z.object({
  name: name.optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});
const permissionSchema = z.object({
  agentId: z.string().min(4).max(80),
  name,
  action: slug,
  resource: slug,
  spendingLimitUsd: z.number().min(0).max(1_000_000).nullable().optional(),
  expirySeconds: z.number().int().min(60).max(60 * 60 * 24 * 365),
});
const verifySchema = z.object({
  requestId: z.string().trim().min(8).max(128),
  agentId: z.string().min(4).max(80),
  action: slug,
  resource: slug,
  amountUsd: z.number().min(0).max(1_000_000).optional(),
  proof: z.string().min(20).max(8000),
});
const waitlistSchema = z.object({ email });
const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(200).optional(),
});

export interface Decision {
  approved: boolean;
  reason: string;
  status: 200 | 400 | 403 | 503;
  agentId: string;
  action: string;
  resource: string;
  expiresAt?: number;
  consumeRequestId: boolean;
}



async function sessionUser(store: Store, header: string | undefined) {
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;
  const db = await store.read();
  const session = db.sessions.find((s) => s.tokenHash === sha256(token) && s.expiresAt > new Date().toISOString());
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}

export async function decide(store: Store, apiKey: string, body: unknown, nowSec: number): Promise<Decision> {
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return { approved: false, reason: "Malformed request", status: 400, agentId: "", action: "", resource: "", consumeRequestId: false };
  }
  const req = parsed.data;
  const base = { agentId: req.agentId, action: req.action, resource: req.resource, consumeRequestId: false };
  const db = await store.read();
  const owner = db.users.find((u) => u.verifyApiKey === apiKey);
  if (!owner) return { ...base, approved: false, reason: "Invalid API key", status: 403 };

  let payload: ProofPayload | null;
  try {
    payload = readProof(owner.signingSecret, req.proof);
  } catch {
    return { ...base, approved: false, reason: "Verification unavailable", status: 503 };
  }
  if (!payload) return { ...base, approved: false, reason: "Invalid signature", status: 403 };
  if (payload.agentId !== req.agentId) return { ...base, approved: false, reason: "Proof belongs to a different agent", status: 403 };

  const agent = db.agents.find((a) => a.id === req.agentId && a.ownerId === owner.id);
  if (!agent) return { ...base, approved: false, reason: "Agent not registered", status: 403 };
  if (agent.status === "revoked") return { ...base, approved: false, reason: "Agent revoked", status: 403 };
  if (agent.status === "inactive") return { ...base, approved: false, reason: "Agent inactive", status: 403 };

  const permission = db.permissions.find((p) => p.id === payload.permissionId && p.ownerId === owner.id);
  if (!permission) return { ...base, approved: false, reason: "Permission not found", status: 403 };
  const same =
    permission.agentId === payload.agentId &&
    permission.action === payload.action &&
    permission.resource === payload.resource &&
    permission.expiresAt === payload.expiresAt &&
    permission.version === payload.version &&
    permission.spendingLimitCents === payload.spendingLimitCents &&
    payload.ownerKey === owner.ownerKey;
  if (!same) return { ...base, approved: false, reason: "Proof does not match permission", status: 403 };
  if (permission.revoked) return { ...base, approved: false, reason: "Authorization revoked", status: 403 };
  if (permission.version !== agent.version) return { ...base, approved: false, reason: "Authorization version superseded", status: 403 };
  if (permission.action !== req.action) return { ...base, approved: false, reason: "Action not permitted by policy", status: 403 };
  if (permission.resource !== req.resource) return { ...base, approved: false, reason: "Resource not permitted by policy", status: 403 };
  if (permission.expiresAt <= nowSec) return { ...base, approved: false, reason: "Authorization expired", status: 403 };
  if (req.amountUsd !== undefined && permission.spendingLimitCents !== null && Math.round(req.amountUsd * 100) > permission.spendingLimitCents) {
    return { ...base, approved: false, reason: "Spending limit exceeded", status: 403 };
  }
  if (db.usedRequestIds.includes(`${owner.id}:${req.requestId}`)) {
    return { ...base, approved: false, reason: "Replay detected: requestId already used", status: 403 };
  }
  return { ...base, approved: true, reason: "Valid authorization", status: 200, expiresAt: permission.expiresAt, consumeRequestId: true };
}

export function createWebApp(store: Store, now: () => number = () => Math.floor(Date.now() / 1000)) {
  const app = new Hono();
  app.route("/api/v1/auth", firebaseAuthRoutes(store));
  app.use("*", cors());
  app.get("/health", (c) => c.json({ ok: true, mode: "web2" }));
  app.use("/api/*", bodyLimit({ maxSize: 32 * 1024, onError: (c) => c.json({ error: "Request too large" }, 413) }));

  app.post("/api/v1/auth/signup", async (c) => {
    const parsed = signupSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Use a valid email and a password of at least 8 characters." }, 400);
    const taken = (await store.read()).users.some((u) => u.email === parsed.data.email);
    if (taken) return c.json({ error: "An account with that email already exists." }, 409);
    const user: User = {
      id: id("usr_"),
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      displayName: parsed.data.displayName?.trim() || parsed.data.email.split("@")[0],
      ownerKey: id("ak_"),
      verifyApiKey: id("ak_live_", 18),
      signingSecret: id("sig_", 24),
      createdAt: new Date().toISOString(),
    };
    const token = id("sess_", 24);
    await store.update((db) => {
      db.users.push(user);
      db.sessions.push({ tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString() });
    });
    return c.json({ token, user: publicUser(user) }, 201);
  });

  app.post("/api/v1/auth/signin", async (c) => {
    const parsed = signinSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Email or password is incorrect." }, 401);
    const user = (await store.read()).users.find((u) => u.email === parsed.data.email);
    if (!user || !checkPassword(parsed.data.password, user.passwordHash)) return c.json({ error: "Email or password is incorrect." }, 401);
    const token = id("sess_", 24);
    await store.update((db) => {
      db.sessions.push({ tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString() });
    });
    return c.json({ token, user: publicUser(user) });
  });

  /** One-click sandbox account with two agents, two permissions and two verification logs. */
  app.post("/api/v1/auth/demo", async (c) => {
    const nowSec = now();
    const stamp = new Date().toISOString();
    const suffix = id("", 5).replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    const user: User = {
      id: id("usr_"),
      email: `demo-${suffix}@agentkey.local`,
      passwordHash: hashPassword(id("pw_", 18)),
      displayName: "Demo workspace",
      ownerKey: id("ak_"),
      verifyApiKey: id("ak_live_", 18),
      signingSecret: id("sig_", 24),
      createdAt: stamp,
      isDemo: true,
    };
    const chartAgent = {
      id: id("agt_"), ownerId: user.id, name: "Chart reader",
      description: "Reads one patient chart and nothing else.", status: "active" as const, version: 1, createdAt: stamp,
    };
    const payoutAgent = {
      id: id("agt_"), ownerId: user.id, name: "Payout agent",
      description: "Requests payouts against a $10 spending cap.", status: "active" as const, version: 1, createdAt: stamp,
    };
    const permission = (agent: typeof chartAgent, name: string, action: string, resource: string, ttl: number, spendingLimitCents: number | null) => {
      const permissionId = id("prm_");
      const expiresAt = nowSec + ttl;
      const proof = issueProof(user.signingSecret, {
        v: 1, permissionId, agentId: agent.id, ownerKey: user.ownerKey,
        action, resource, expiresAt, version: agent.version, spendingLimitCents,
      });
      return {
        id: permissionId, ownerId: user.id, agentId: agent.id, name, action, resource,
        spendingLimitCents, expiresAt, version: agent.version, revoked: false, proof, createdAt: stamp,
      };
    };
    const chartPermission = permission(chartAgent, "Read chart", "read_record", "patient-chart", 86400, null);
    const payoutPermission = permission(payoutAgent, "Request payout", "request_payment", "payouts", 3600, 1000);
    const token = id("sess_", 24);

    await store.update((db) => {
      db.users.push(user);
      db.agents.push(chartAgent, payoutAgent);
      db.permissions.push(chartPermission, payoutPermission);
      db.sessions.push({ tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString() });
      // Keep the sandbox bounded: drop the oldest demo workspaces once there are too many.
      const demos = db.users.filter((u) => u.isDemo).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const overflow = new Set(demos.slice(0, Math.max(0, demos.length - 25)).map((u) => u.id));
      if (overflow.size) {
        db.users = db.users.filter((u) => !overflow.has(u.id));
        db.sessions = db.sessions.filter((s) => !overflow.has(s.userId));
        db.agents = db.agents.filter((a) => !overflow.has(a.ownerId));
        db.permissions = db.permissions.filter((p) => !overflow.has(p.ownerId));
        db.logs = db.logs.filter((l) => !overflow.has(l.ownerId));
        db.usedRequestIds = db.usedRequestIds.filter((r) => ![...overflow].some((ownerId) => r.startsWith(`${ownerId}:`)));
      }
    });

    const seeds = [
      { requestId: `req-demo-${suffix}-chart`, agentId: chartAgent.id, action: "read_record", resource: "patient-chart", proof: chartPermission.proof },
      { requestId: `req-demo-${suffix}-payout`, agentId: payoutAgent.id, action: "request_payment", resource: "payouts", amountUsd: 25, proof: payoutPermission.proof },
    ];
    const decisions = await Promise.all(seeds.map(async (body) => ({ body, decision: await decide(store, user.verifyApiKey, body, nowSec) })));
    await store.update((db) => {
      for (const { body, decision } of decisions) {
        db.logs.unshift({
          id: id("log_"), ownerId: user.id, agentId: decision.agentId, requestId: body.requestId,
          action: decision.action, resource: decision.resource, approved: decision.approved,
          reason: decision.reason, createdAt: stamp,
        });
        if (decision.consumeRequestId) db.usedRequestIds.push(`${user.id}:${body.requestId}`);
      }
    });

    return c.json({ token, user: publicUser(user) }, 201);
  });

  app.post("/api/v1/waitlist", async (c) => {
    const parsed = waitlistSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Enter a valid email address." }, 400);
    const address = parsed.data.email;
    let alreadyJoined = false;
    await store.update((db) => {
      if (db.waitlistEmails.includes(address)) { alreadyJoined = true; return; }
      db.waitlistEmails.push(address);
    });
    return c.json({ ok: true, alreadyJoined }, alreadyJoined ? 200 : 201);
  });

  app.post("/api/v1/contact", async (c) => {
    const parsed = contactSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Add your name, a valid email and a message of at least 10 characters." }, 400);
    if (parsed.data.website?.trim()) return c.json({ ok: true }, 201);
    await store.update((db) => {
      db.contactMessages.push({ id: id("msg_"), name: parsed.data.name, email: parsed.data.email, message: parsed.data.message, createdAt: new Date().toISOString() });
    });
    return c.json({ ok: true }, 201);
  });

  app.post("/api/v1/auth/signout", async (c) => {
    const header = c.req.header("authorization");
    const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (token) await store.update((db) => { db.sessions = db.sessions.filter((s) => s.tokenHash !== sha256(token)); });
    return c.json({ ok: true });
  });

  const requireUser = async (c: { req: { header: (name: string) => string | undefined }; json: (body: unknown, status: 401) => Response }, next: () => Promise<void>) => {
    if (!(await sessionUser(store, c.req.header("authorization")))) return c.json({ error: "Sign in required." }, 401);
    await next();
  };
  for (const path of ["/api/v1/me", "/api/v1/me/*", "/api/v1/agents", "/api/v1/agents/*", "/api/v1/permissions", "/api/v1/permissions/*", "/api/v1/logs"]) {
    app.use(path, requireUser);
  }

  app.get("/api/v1/me", async (c) => c.json({ user: publicUser((await sessionUser(store, c.req.header("authorization")))!) }));

  app.patch("/api/v1/me", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const parsed = z.object({ displayName: z.string().trim().min(1).max(64) }).safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Display name is required." }, 400);
    await store.update((db) => {
      const row = db.users.find((u) => u.id === user.id)!;
      row.displayName = parsed.data.displayName;
    });
    const fresh = (await store.read()).users.find((u) => u.id === user.id)!;
    return c.json({ user: publicUser(fresh) });
  });

  app.post("/api/v1/me/rotate-key", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const verifyApiKey = id("ak_live_", 18);
    await store.update((db) => { db.users.find((u) => u.id === user.id)!.verifyApiKey = verifyApiKey; });
    const fresh = (await store.read()).users.find((u) => u.id === user.id)!;
    return c.json({ user: publicUser(fresh) });
  });

  app.get("/api/v1/agents", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const agents = (await store.read()).agents.filter((a) => a.ownerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return c.json({ agents });
  });

  app.post("/api/v1/agents", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const parsed = agentSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Give the agent a name." }, 400);
    const agent = {
      id: id("agt_"),
      ownerId: user.id,
      name: parsed.data.name,
      description: parsed.data.description ?? "",
      status: "active" as const,
      version: 1,
      createdAt: new Date().toISOString(),
    };
    await store.update((db) => db.agents.push(agent));
    return c.json({ agent }, 201);
  });

  app.patch("/api/v1/agents/:id", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const parsed = agentPatch.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Could not update that agent." }, 400);
    const agentId = c.req.param("id");
    let error: string | null = null;
    await store.update((db) => {
      const agent = db.agents.find((a) => a.id === agentId && a.ownerId === user.id);
      if (!agent) { error = "Agent not found."; return; }
      if (agent.status === "revoked") { error = "A revoked agent cannot be changed."; return; }
      if (parsed.data.name) agent.name = parsed.data.name;
      if (parsed.data.description !== undefined) agent.description = parsed.data.description;
      if (parsed.data.status) agent.status = parsed.data.status;
    });
    if (error) return c.json({ error }, 400);
    return c.json({ agent: (await store.read()).agents.find((a) => a.id === agentId) });
  });

  app.post("/api/v1/agents/:id/invalidate", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const agentId = c.req.param("id");
    let error: string | null = null;
    await store.update((db) => {
      const agent = db.agents.find((a) => a.id === agentId && a.ownerId === user.id);
      if (!agent) { error = "Agent not found."; return; }
      if (agent.status === "revoked") { error = "A revoked agent cannot be changed."; return; }
      agent.version += 1;
    });
    if (error) return c.json({ error }, 400);
    return c.json({ agent: (await store.read()).agents.find((a) => a.id === agentId) });
  });

  app.post("/api/v1/agents/:id/revoke", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const agentId = c.req.param("id");
    let error: string | null = null;
    await store.update((db) => {
      const agent = db.agents.find((a) => a.id === agentId && a.ownerId === user.id);
      if (!agent) { error = "Agent not found."; return; }
      agent.status = "revoked";
    });
    if (error) return c.json({ error }, 400);
    return c.json({ agent: (await store.read()).agents.find((a) => a.id === agentId) });
  });

  app.get("/api/v1/permissions", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const permissions = (await store.read()).permissions.filter((p) => p.ownerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return c.json({ permissions });
  });

  app.post("/api/v1/permissions", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const parsed = permissionSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Check the agent, action, resource and expiry." }, 400);
    const db = await store.read();
    const agent = db.agents.find((a) => a.id === parsed.data.agentId && a.ownerId === user.id);
    if (!agent) return c.json({ error: "Choose one of your active agents." }, 400);
    if (agent.status !== "active") return c.json({ error: "That agent is not active." }, 400);
    const spendingLimitCents = parsed.data.spendingLimitUsd == null ? null : Math.round(parsed.data.spendingLimitUsd * 100);
    const permissionId = id("prm_");
    const expiresAt = now() + parsed.data.expirySeconds;
    const payload: ProofPayload = {
      v: 1,
      permissionId,
      agentId: agent.id,
      ownerKey: user.ownerKey,
      action: parsed.data.action,
      resource: parsed.data.resource,
      expiresAt,
      version: agent.version,
      spendingLimitCents,
    };
    const permission = {
      id: permissionId,
      ownerId: user.id,
      agentId: agent.id,
      name: parsed.data.name,
      action: parsed.data.action,
      resource: parsed.data.resource,
      spendingLimitCents,
      expiresAt,
      version: agent.version,
      revoked: false,
      proof: issueProof(user.signingSecret, payload),
      createdAt: new Date().toISOString(),
    };
    await store.update((next) => next.permissions.push(permission));
    return c.json({ permission }, 201);
  });

  app.post("/api/v1/permissions/:id/revoke", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const permissionId = c.req.param("id");
    let error: string | null = null;
    await store.update((db) => {
      const permission = db.permissions.find((p) => p.id === permissionId && p.ownerId === user.id);
      if (!permission) { error = "Permission not found."; return; }
      permission.revoked = true;
    });
    if (error) return c.json({ error }, 400);
    return c.json({ permission: (await store.read()).permissions.find((p) => p.id === permissionId) });
  });

  app.get("/api/v1/logs", async (c) => {
    const user = (await sessionUser(store, c.req.header("authorization")))!;
    const logs = (await store.read()).logs.filter((l) => l.ownerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100);
    return c.json({ logs });
  });

  app.post("/api/v1/verify", async (c) => {
    const apiKey = c.req.header("x-api-key") ?? "";
    if (!apiKey) return c.json({ approved: false, reason: "Missing API key" }, 401);
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ approved: false, reason: "Malformed request" }, 400); }
    let decision: Decision;
    try { decision = await decide(store, apiKey, body, now()); }
    catch { return c.json({ approved: false, reason: "Verification unavailable" }, 503); }
    if (decision.status === 400) return c.json({ approved: false, reason: decision.reason }, 400);
    if (decision.reason === "Invalid API key") return c.json({ approved: false, reason: decision.reason }, 401);

    const owner = (await store.read()).users.find((u) => u.verifyApiKey === apiKey);
    if (owner && decision.agentId) {
      const req = body as { requestId?: string };
      await store.update((db) => {
        db.logs.unshift({
          id: id("log_"),
          ownerId: owner.id,
          agentId: decision.agentId,
          requestId: String(req.requestId ?? ""),
          action: decision.action,
          resource: decision.resource,
          approved: decision.approved,
          reason: decision.reason,
          createdAt: new Date().toISOString(),
        });
        if (decision.consumeRequestId && req.requestId) db.usedRequestIds.push(`${owner.id}:${req.requestId}`);
      });
    }
    return c.json(
      { approved: decision.approved, reason: decision.reason, agentId: decision.agentId || undefined, action: decision.action || undefined, expiresAt: decision.expiresAt },
      decision.status,
    );
  });

  app.notFound((c) => c.json({ error: "Not found" }, 404));
  app.onError((_e, c) => c.json({ error: "Internal error" }, 500));
  return app;
}

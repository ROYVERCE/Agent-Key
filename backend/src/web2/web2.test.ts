import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createWebApp, decide } from "./app";
import { openStore } from "./store";

function world() {
  const file = join(mkdtempSync(join(tmpdir(), "agentkey-")), "db.json");
  const store = openStore(file);
  const app = createWebApp(store);
  return { store, app };
}

async function json(res: Response) {
  return res.json() as Promise<Record<string, any>>;
}

describe("web2 agent control", () => {
  it("signs in, issues a permission, verifies it, then rejects after revoke", async () => {
    const { store, app } = world();
    const signup = await json(await app.request("/api/v1/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "ada@clinic.example", password: "correct-horse", displayName: "Ada" }),
    }));
    expect(signup.user.ownerKey.startsWith("ak_")).toBe(true);
    const auth = { authorization: `Bearer ${signup.token}`, "content-type": "application/json" };

    const agent = await json(await app.request("/api/v1/agents", {
      method: "POST", headers: auth, body: JSON.stringify({ name: "Chart reader", description: "Reads one patient chart" }),
    }));
    const permission = await json(await app.request("/api/v1/permissions", {
      method: "POST",
      headers: auth,
      body: JSON.stringify({
        agentId: agent.agent.id, name: "Read chart", action: "read_record", resource: "patient-chart",
        spendingLimitUsd: null, expirySeconds: 3600,
      }),
    }));

    const proof = permission.permission.proof as string;
    const call = (requestId: string, extra: Record<string, unknown> = {}) => app.request("/api/v1/verify", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": signup.user.verifyApiKey },
      body: JSON.stringify({
        requestId, agentId: agent.agent.id, action: "read_record", resource: "patient-chart", proof, ...extra,
      }),
    });

    const ok = await json(await call("req-health-0001"));
    expect(ok.approved).toBe(true);

    const replay = await call("req-health-0001");
    expect(replay.status).toBe(403);
    expect((await json(replay)).reason).toMatch(/Replay/);

    const wrong = await json(await call("req-health-0002", { action: "write_record" }));
    expect(wrong.approved).toBe(false);

    await app.request(`/api/v1/permissions/${permission.permission.id}/revoke`, { method: "POST", headers: auth });
    const revoked = await json(await call("req-health-0003"));
    expect(revoked.reason).toBe("Authorization revoked");

    const other = await app.request("/api/v1/agents", { headers: { authorization: "Bearer nope" } });
    expect(other.status).toBe(401);

    const later = await decide(store, signup.user.verifyApiKey, {
      requestId: "req-health-9999",
      agentId: agent.agent.id,
      action: "read_record",
      resource: "patient-chart",
      proof,
    }, permission.permission.expiresAt + 5);
    expect(later.reason).toBe("Authorization revoked");
  });

  it("rejects a proof after the owner pauses the agent", async () => {
    const { app } = world();
    const signup = await json(await app.request("/api/v1/auth/signup", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "pay@bank.example", password: "correct-horse" }),
    }));
    const auth = { authorization: `Bearer ${signup.token}`, "content-type": "application/json" };
    const agent = await json(await app.request("/api/v1/agents", {
      method: "POST", headers: auth, body: JSON.stringify({ name: "Payout agent" }),
    }));
    const permission = await json(await app.request("/api/v1/permissions", {
      method: "POST", headers: auth,
      body: JSON.stringify({ agentId: agent.agent.id, name: "Pay", action: "request_payment", resource: "payouts", spendingLimitUsd: 10, expirySeconds: 3600 }),
    }));
    await app.request(`/api/v1/agents/${agent.agent.id}`, {
      method: "PATCH", headers: auth, body: JSON.stringify({ status: "inactive" }),
    });
    const res = await json(await app.request("/api/v1/verify", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": signup.user.verifyApiKey },
      body: JSON.stringify({
        requestId: "req-pay-0001", agentId: agent.agent.id, action: "request_payment", resource: "payouts",
        amountUsd: 25, proof: permission.permission.proof,
      }),
    }));
    expect(res.approved).toBe(false);
    expect(res.reason).toBe("Agent inactive");
  });

  it("creates a seeded demo workspace that can be controlled right away", async () => {
    const { app } = world();
    const demo = await json(await app.request("/api/v1/auth/demo", { method: "POST" }));
    expect(demo.token).toBeTruthy();
    expect(demo.user.displayName).toBe("Demo workspace");
    expect(demo.user.ownerKey.startsWith("ak_")).toBe(true);
    const auth = { authorization: `Bearer ${demo.token}` };

    const agents = await json(await app.request("/api/v1/agents", { headers: auth }));
    expect(agents.agents).toHaveLength(2);

    const perms = await json(await app.request("/api/v1/permissions", { headers: auth }));
    expect(perms.permissions).toHaveLength(2);
    const chart = perms.permissions.find((p: any) => p.name === "Read chart");
    expect(chart).toBeTruthy();

    const logs = await json(await app.request("/api/v1/logs", { headers: auth }));
    expect(logs.logs).toHaveLength(2);
    expect(logs.logs.some((l: any) => l.approved)).toBe(true);
    expect(logs.logs.some((l: any) => !l.approved && l.reason === "Spending limit exceeded")).toBe(true);

    const verify = await json(await app.request("/api/v1/verify", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": demo.user.verifyApiKey },
      body: JSON.stringify({
        requestId: "req-demo-followup-01", agentId: chart.agentId, action: chart.action, resource: chart.resource, proof: chart.proof,
      }),
    }));
    expect(verify.approved).toBe(true);
  });

  it("stores contact messages and ignores honeypot submissions", async () => {
    const { store, app } = world();
    const send = (body: Record<string, unknown>) => app.request("/api/v1/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

    const bad = await send({ name: "", email: "nope", message: "short" });
    expect(bad.status).toBe(400);

    const ok = await send({ name: "Ada", email: "ada@clinic.example", message: "Can a clinic app use this for chart reads?" });
    expect(ok.status).toBe(201);
    expect((await store.read()).contactMessages).toHaveLength(1);
    expect((await store.read()).contactMessages[0].email).toBe("ada@clinic.example");

    const spam = await send({ name: "Bot", email: "bot@spam.example", message: "buy cheap things now", website: "http://spam" });
    expect(spam.status).toBe(201);
    expect((await store.read()).contactMessages).toHaveLength(1);
  });
});

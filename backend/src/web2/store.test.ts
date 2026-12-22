import { createServer, type Server } from "node:http";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openEnvStore, openRedisStore, openStore } from "./store";

/** A tiny stand-in for the Upstash REST API: POST / with ["GET"|"SET", key, ...]. */
function fakeUpstash(token: string) {
  const data = new Map<string, string>();
  const server: Server = createServer((req, res) => {
    if (req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(401, { "content-type": "application/json" }).end(JSON.stringify({ error: "unauthorized" }));
      return;
    }
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      const [cmd, key, value] = JSON.parse(raw || "[]") as [string, string, string?];
      let result: unknown = null;
      if (cmd === "GET") result = data.get(key) ?? null;
      else if (cmd === "SET") {
        data.set(key, value ?? "");
        result = "OK";
      }
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ result }));
    });
  });
  return { server, data };
}

describe("Upstash Redis store", () => {
  let server: Server;
  let url: string;
  const token = "test-token";
  const upstream = fakeUpstash(token);

  beforeAll(async () => {
    server = upstream.server;
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("No address");
    url = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("reads an empty database, persists updates and reloads them", async () => {
    const store = openRedisStore({ url: `${url}/`, token, key: "test:db" });
    expect((await store.read()).users).toEqual([]);

    await store.update((db) => {
      db.contactMessages.push({ id: "msg_1", name: "Ada", email: "ada@clinic.example", message: "Hello there, question", createdAt: "2026-01-01T00:00:00.000Z" });
    });

    const again = openRedisStore({ url, token, key: "test:db" });
    expect((await again.read()).contactMessages).toHaveLength(1);
    expect(upstream.data.has("test:db")).toBe(true);
  });

  it("fails loudly when the token is wrong", async () => {
    const store = openRedisStore({ url, token: "wrong", key: "test:db" });
    await expect(store.read()).rejects.toThrow(/Storage request failed/);
  });

  it("fails clearly instead of using ephemeral storage on Vercel", () => {
    expect(() => openEnvStore("/tmp/agentkey.json", { VERCEL: "1" })).toThrow(/Persistent storage is not configured/);
    expect(() => openEnvStore("/tmp/agentkey.json", { VERCEL: "1", UPSTASH_REDIS_REST_URL: url })).toThrow(/Persistent storage is not configured/);
    expect(() => openEnvStore("/tmp/agentkey.json", { VERCEL: "1", AGENTKEY_DATA_FILE: "/tmp/agentkey.json" })).toThrow(/Persistent storage is not configured/);
  });

  it("does not turn a corrupt database file into a fresh empty database", async () => {
    const dir = mkdtempSync(join(tmpdir(), "agentkey-store-"));
    const file = join(dir, "db.json");
    try {
      writeFileSync(file, "{broken");
      await expect(openStore(file).read()).rejects.toThrow(/Database file is invalid/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("does not overwrite a corrupt Redis database record", async () => {
    upstream.data.set("test:corrupt", "{broken");
    const store = openRedisStore({ url, token, key: "test:corrupt" });
    await expect(store.read()).rejects.toThrow(/Database record is invalid/);
    expect(upstream.data.get("test:corrupt")).toBe("{broken");
  });
});

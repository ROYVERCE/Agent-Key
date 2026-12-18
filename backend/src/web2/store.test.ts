import { createServer, type Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openRedisStore } from "./store";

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
});

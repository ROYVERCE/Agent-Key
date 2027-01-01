import { mkdtempSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createWebApp } from "./app.js";
import { openStore } from "./store.js";
import { vercelHandler } from "./vercel.js";

const dir = mkdtempSync(join(tmpdir(), "agentkey-vercel-"));
let server: Server;
let origin: string;

beforeAll(async () => {
  const handler = vercelHandler(createWebApp(openStore(join(dir, "db.json"))));
  // Mimic Vercel: drain the stream first, then call the function with a lazy `body`.
  server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);
    const raw = Buffer.concat(chunks).toString();
    Object.defineProperty(req, "body", { get: () => (raw ? JSON.parse(raw) : undefined) });
    handler(req, res);
  });
  await new Promise<void>((ready) => server.listen(0, ready));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
  rmSync(dir, { recursive: true, force: true });
});

const post = (path: string, body?: string) =>
  fetch(origin + path, {
    method: "POST",
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body,
    signal: AbortSignal.timeout(3000),
  });

describe("Vercel handler with an already-read request body", () => {
  it("creates an account", async () => {
    const res = await post("/api/v1/auth/signup", JSON.stringify({ email: "a@example.com", password: "password123" }));
    expect(res.status).toBe(201);
  });

  it("answers 400 for malformed JSON", async () => {
    expect((await post("/api/v1/auth/signup", "{bad")).status).toBe(400);
  });

  it("handles a POST without a body", async () => {
    expect((await post("/api/v1/auth/signout")).status).toBe(200);
  });
});

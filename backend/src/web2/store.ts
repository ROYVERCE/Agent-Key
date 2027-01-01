import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firebaseUid?: string;
  displayName: string;
  ownerKey: string;
  verifyApiKey: string;
  signingSecret: string;
  createdAt: string;
  /** Throwaway workspace created from the sign-in page. */
  isDemo?: boolean;
}

export interface Session {
  tokenHash: string;
  userId: string;
  expiresAt: string;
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

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface Db {
  users: User[];
  sessions: Session[];
  agents: Agent[];
  permissions: Permission[];
  logs: VerifyLog[];
  contactMessages: ContactMessage[];
  waitlistEmails: string[];
  /** Request ids that have already been approved. */
  usedRequestIds: string[];
}

export interface Store {
  read(): Promise<Db>;
  update<T>(fn: (db: Db) => T | Promise<T>): Promise<T>;
}

const empty = (): Db => ({ users: [], sessions: [], agents: [], permissions: [], logs: [], contactMessages: [], waitlistEmails: [], usedRequestIds: [] });

/** JSON file store. Used in local development and tests. */
export function openStore(file: string): Store {
  mkdirSync(dirname(file), { recursive: true });

  function readFile(): Db {
    let raw: string;
    try {
      raw = readFileSync(file, "utf8");
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return empty();
      const wrapped = new Error(`Could not read database file: ${file}`);
      (wrapped as Error & { cause?: unknown }).cause = error;
      throw wrapped;
    }
    try {
      const parsed = JSON.parse(raw) as Db;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Expected a JSON object");
      return { ...empty(), ...parsed };
    } catch (error) {
      const wrapped = new Error(`Database file is invalid: ${file}`);
      (wrapped as Error & { cause?: unknown }).cause = error;
      throw wrapped;
    }
  }

  function write(db: Db) {
    const tmp = `${file}.tmp`;
    writeFileSync(tmp, JSON.stringify(db, null, 2));
    renameSync(tmp, file);
  }

  return {
    async read() {
      return readFile();
    },
    async update<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
      const db = readFile();
      const result = await fn(db);
      write(db);
      return result;
    },
  };
}

/**
 * Upstash Redis store over its REST API for serverless hosting such as Vercel.
 * The whole database is one JSON document stored at `key`.
 */
export function openRedisStore(opts: { url: string; token: string; key?: string }): Store {
  const key = opts.key || "agentkey:web2:db";
  const endpoint = opts.url.replace(/\/$/, "");

  async function command(args: (string | number)[]): Promise<unknown> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { authorization: `Bearer ${opts.token}`, "content-type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Storage request failed (${res.status})`);
    const data = (await res.json().catch(() => ({}))) as { result?: unknown; error?: string };
    if (data.error) throw new Error(data.error);
    return data.result;
  }

  async function read(): Promise<Db> {
    const raw = await command(["GET", key]);
    if (typeof raw !== "string" || !raw) return empty();
    try {
      const parsed = JSON.parse(raw) as Partial<Db>;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Expected a JSON object");
      return { ...empty(), ...parsed };
    } catch (error) {
      const wrapped = new Error(`Database record is invalid in Redis key "${key}"`);
      (wrapped as Error & { cause?: unknown }).cause = error;
      throw wrapped;
    }
  }

  return {
    read,
    async update<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
      const db = await read();
      const result = await fn(db);
      await command(["SET", key, JSON.stringify(db)]);
      return result;
    },
  };
}

/**
 * Picks the store from environment variables:
 * - on Vercel, UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are required
 * - elsewhere, Upstash Redis can be selected with both REST variables
 * - AGENTKEY_DATA_FILE selects a local JSON file
 * - otherwise, use the supplied local JSON file
 */
export function openEnvStore(localFile: string, env: Record<string, string | undefined> = process.env): Store {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (env.VERCEL) {
    if (!url || !token) {
      throw new Error("Persistent storage is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel.");
    }
    return openRedisStore({ url, token, key: env.AGENTKEY_REDIS_KEY });
  }
  if (url && token) return openRedisStore({ url, token, key: env.AGENTKEY_REDIS_KEY });
  if (env.AGENTKEY_DATA_FILE) return openStore(env.AGENTKEY_DATA_FILE);
  return openStore(localFile);
}

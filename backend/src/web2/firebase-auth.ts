import { Hono } from "hono";
import { id, sha256 } from "./crypto.js";
import type { Store, User } from "./store.js";

const publicUser = (user: User) => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  ownerKey: user.ownerKey,
  verifyApiKey: user.verifyApiKey,
  createdAt: user.createdAt,
});

export function firebaseAuthRoutes(store: Store) {
  const routes = new Hono();

  routes.post("/firebase", async (c) => {
    const body = await c.req.json().catch(() => null) as { idToken?: string } | null;
    if (!body?.idToken || typeof body.idToken !== "string" || body.idToken.length > 10000) {
      return c.json({ error: "A valid Firebase sign-in token is required." }, 400);
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) return c.json({ error: "Firebase authentication is not configured on the server." }, 503);

    const verifyResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken: body.idToken }),
      },
    ).catch(() => null);

    if (!verifyResponse?.ok) return c.json({ error: "Firebase sign-in could not be verified. Please sign in again." }, 401);
    const verified = await verifyResponse.json().catch(() => null) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean; displayName?: string }>;
    } | null;
    const identity = verified?.users?.[0];
    if (!identity?.localId || !identity.email) return c.json({ error: "Firebase did not return a verified account." }, 401);

    const email = identity.email.trim().toLowerCase();
    let user = (await store.read()).users.find((row) => row.firebaseUid === identity.localId);
    if (!user) {
      const existing = (await store.read()).users.find((row) => row.email === email);
      if (existing && !identity.emailVerified) {
        return c.json({ error: "Verify your email with your existing account provider before linking this account." }, 409);
      }
      if (existing) {
        user = existing;
        await store.update((db) => {
          const row = db.users.find((item) => item.id === existing.id)!;
          row.firebaseUid = identity.localId!;
        });
      } else {
        user = {
          id: id("usr_"),
          email,
          passwordHash: "",
          displayName: identity.displayName?.trim() || email.split("@")[0],
          ownerKey: id("ak_"),
          verifyApiKey: id("ak_live_", 18),
          signingSecret: id("sig_", 24),
          createdAt: new Date().toISOString(),
          firebaseUid: identity.localId,
        };
        await store.update((db) => { db.users.push(user!); });
      }
    }

    const token = id("sess_", 24);
    await store.update((db) => {
      db.sessions.push({
        tokenHash: sha256(token),
        userId: user!.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      });
    });
    return c.json({ token, user: publicUser(user) });
  });

  return routes;
}

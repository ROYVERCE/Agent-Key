import type { User } from "./store.js";

export function publicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    ownerKey: user.ownerKey,
    verifyApiKey: user.verifyApiKey,
    createdAt: user.createdAt,
  };
}

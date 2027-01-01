import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError, type Account } from "../lib/api";
import { createEmailAccount, signInWithEmail, signInWithGoogle, signInWithGithub } from "../lib/firebase";

const TOKEN_KEY = "agentkey.session";

interface SessionValue {
  loading: boolean;
  token: string | null;
  account: Account | null;
  signUp: (input: { email: string; password: string; displayName: string }) => Promise<void>;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signInGithub: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  setAccount: (account: Account) => void;
}

const Ctx = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const current = localStorage.getItem(TOKEN_KEY);
    setToken(current);
    if (!current) { setAccount(null); return; }
    const data = await api<{ user: Account }>("/api/v1/me", { token: current });
    setAccount(data.user);
  }, []);

  useEffect(() => {
    refresh().catch((error: unknown) => {
      // Clear expired sessions, but preserve a valid token during temporary network failures.
      if (error instanceof ApiError && error.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
      setAccount(null);
    }).finally(() => setLoading(false));
  }, [refresh]);

  const adoptFirebaseToken = useCallback(async (idToken: string) => {
    const data = await api<{ token: string; user: Account }>("/api/v1/auth/firebase", { body: { idToken } });
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setAccount(data.user);
  }, []);

  const value = useMemo<SessionValue>(() => ({
    loading, token, account,
    signUp: async ({ email, password, displayName }) => {
      const result = await createEmailAccount(email, password, displayName);
      await adoptFirebaseToken(result.idToken);
    },
    signIn: async ({ email, password }) => {
      const result = await signInWithEmail(email, password);
      await adoptFirebaseToken(result.idToken);
    },
    signInGoogle: async () => {
      const result = await signInWithGoogle();
      await adoptFirebaseToken(result.idToken);
    },
    signInGithub: async () => {
      const result = await signInWithGithub();
      await adoptFirebaseToken(result.idToken);
    },
    signOut: async () => {
      if (token) await api("/api/v1/auth/signout", { method: "POST", token }).catch(() => undefined);
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setAccount(null);
    },
    refresh,
    setAccount,
  }), [loading, token, account, adoptFirebaseToken, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

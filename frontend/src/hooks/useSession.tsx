import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, type Account } from "../lib/api";

const TOKEN_KEY = "agentkey.session";

interface SessionValue {
  loading: boolean;
  token: string | null;
  account: Account | null;
  error: string | null;
  signUp: (input: { email: string; password: string; displayName?: string }) => Promise<void>;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  startDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  setAccount: (account: Account) => void;
}

const Ctx = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const current = localStorage.getItem(TOKEN_KEY);
    setToken(current);
    if (!current) { setAccount(null); return; }
    const data = await api<{ user: Account }>("/api/v1/me", { token: current });
    setAccount(data.user);
  }, []);

  useEffect(() => {
    refresh().catch(() => { localStorage.removeItem(TOKEN_KEY); setToken(null); setAccount(null); }).finally(() => setLoading(false));
  }, [refresh]);

  const adopt = useCallback(async (path: string, body?: { email: string; password: string; displayName?: string }) => {
    setError(null);
    const data = await api<{ token: string; user: Account }>(path, body ? { body } : { method: "POST" });
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setAccount(data.user);
  }, []);

  const value = useMemo<SessionValue>(() => ({
    loading, token, account, error,
    signUp: (input) => adopt("/api/v1/auth/signup", input),
    signIn: (input) => adopt("/api/v1/auth/signin", input),
    startDemo: () => adopt("/api/v1/auth/demo"),
    signOut: async () => {
      if (token) await api("/api/v1/auth/signout", { method: "POST", token }).catch(() => undefined);
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setAccount(null);
    },
    refresh,
    setAccount,
  }), [loading, token, account, error, adopt, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

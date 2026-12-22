const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

type FirebaseAuthResult = { idToken: string; localId: string; email: string; displayName?: string };

function requireConfig() {
  if (!API_KEY) throw new Error("Firebase is not configured. Add VITE_FIREBASE_API_KEY in Vercel.");
  return API_KEY;
}

async function firebaseRequest(path: string, body: Record<string, unknown>): Promise<FirebaseAuthResult> {
  const key = requireConfig();
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, returnSecureToken: true }),
  });
  const data = await response.json().catch(() => ({})) as FirebaseAuthResult & { error?: { message?: string } };
  if (!response.ok || !data.idToken) {
    const code = data.error?.message ?? "";
    const messages: Record<string, string> = {
      EMAIL_EXISTS: "An account with this email already exists. Sign in instead.",
      EMAIL_NOT_FOUND: "No account was found with this email.",
      INVALID_PASSWORD: "The email or password is incorrect.",
      INVALID_LOGIN_CREDENTIALS: "The email or password is incorrect.",
      WEAK_PASSWORD: "Choose a stronger password (at least 8 characters).",
      TOO_MANY_ATTEMPTS_TRY_LATER: "Too many attempts. Wait a while and try again.",
      OPERATION_NOT_ALLOWED: "Enable Email/Password sign-in in Firebase Authentication.",
      API_KEY_INVALID: "The Firebase API key is incorrect.",
    };
    throw new Error(messages[code] ?? "Firebase sign-in failed. Check your Firebase settings and try again.");
  }
  return data;
}

export async function createEmailAccount(email: string, password: string, displayName: string) {
  const account = await firebaseRequest("signUp", { email, password });
  if (!displayName.trim()) return account;
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(requireConfig())}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken: account.idToken, displayName: displayName.trim(), returnSecureToken: true }),
  });
  const updated = await response.json().catch(() => ({})) as FirebaseAuthResult;
  return response.ok && updated.idToken ? updated : account;
}

export async function signInWithEmail(email: string, password: string) {
  return firebaseRequest("signInWithPassword", { email, password });
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => { requestAccessToken: (options?: { prompt?: string }) => void };
        };
      };
    };
  }
}

function loadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Could not load Google sign-in.")), { once: true });
      if (window.google?.accounts?.oauth2) resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Google sign-in."));
    document.head.appendChild(script);
  });
}

export async function signInWithGoogle(): Promise<FirebaseAuthResult> {
  requireConfig();
  if (!GOOGLE_CLIENT_ID) throw new Error("Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID in Vercel.");
  await loadGoogleIdentity();
  const google = window.google?.accounts?.oauth2;
  if (!google) throw new Error("Google sign-in could not be initialized.");
  const accessToken = await new Promise<string>((resolve, reject) => {
    const client = google.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      callback: (response) => {
        if (response.error || !response.access_token) reject(new Error("Google sign-in was cancelled or failed."));
        else resolve(response.access_token);
      },
    });
    client.requestAccessToken({ prompt: "select_account" });
  });
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${encodeURIComponent(requireConfig())}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      postBody: `access_token=${encodeURIComponent(accessToken)}&providerId=google.com`,
      requestUri: window.location.origin,
      returnSecureToken: true,
      returnIdpCredential: true,
    }),
  });
  const data = await response.json().catch(() => ({})) as FirebaseAuthResult & { error?: { message?: string } };
  if (!response.ok || !data.idToken) throw new Error("Google sign-in could not be verified by Firebase. Check your Google provider and authorized domains.");
  return data;
}

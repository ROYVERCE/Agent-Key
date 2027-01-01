type FirebaseAuthResult = { idToken: string; localId: string; email: string; displayName?: string };

interface FirebaseProvider {
  setCustomParameters(parameters: Record<string, string>): void;
  addScope(scope: string): void;
}
interface FirebaseUser {
  email: string | null;
  displayName: string | null;
  getIdToken(): Promise<string>;
  updateProfile(profile: { displayName?: string }): Promise<void>;
}
interface FirebaseAuthResultCompat { user: FirebaseUser }
interface FirebaseAuthCompat {
  createUserWithEmailAndPassword(email: string, password: string): Promise<FirebaseAuthResultCompat>;
  signInWithEmailAndPassword(email: string, password: string): Promise<FirebaseAuthResultCompat>;
  signInWithPopup(provider: FirebaseProvider): Promise<FirebaseAuthResultCompat>;
}
interface FirebaseNamespace {
  apps: unknown[];
  initializeApp(config: { apiKey: string; authDomain: string; projectId: string }): void;
  auth: (() => FirebaseAuthCompat) & {
    GoogleAuthProvider: new () => FirebaseProvider;
    GithubAuthProvider: new () => FirebaseProvider;
  };
}

declare global {
  interface Window { firebase?: FirebaseNamespace }
}

const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
const PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
const AUTH_DOMAIN = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
const SDK_VERSION = "10.14.1";

let authPromise: Promise<FirebaseAuthCompat> | undefined;

function config() {
  if (!API_KEY || !PROJECT_ID) {
    throw new Error("Firebase is not configured. Add VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in Vercel.");
  }
  return { apiKey: API_KEY, projectId: PROJECT_ID, authDomain: AUTH_DOMAIN || `${PROJECT_ID}.firebaseapp.com` };
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing?.dataset.loaded === "true") { resolve(); return; }
    const script = existing ?? document.createElement("script");
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      script.removeEventListener("load", loaded);
      script.removeEventListener("error", failed);
      if (error) reject(error);
      else { script.dataset.loaded = "true"; resolve(); }
    };
    const loaded = () => finish();
    const failed = () => finish(new Error("Firebase authentication could not load. Check your internet connection."));
    const timer = window.setTimeout(() => finish(new Error("Firebase took too long to load. Check your connection and try again.")), 12_000);
    script.addEventListener("load", loaded, { once: true });
    script.addEventListener("error", failed, { once: true });
    if (!existing) { script.src = src; script.async = true; document.head.appendChild(script); }
  });
}

async function getAuth(): Promise<FirebaseAuthCompat> {
  if (authPromise) return authPromise;
  authPromise = (async () => {
    const cfg = config();
    await loadScript(`https://www.gstatic.com/firebasejs/${SDK_VERSION}/firebase-app-compat.js`);
    await loadScript(`https://www.gstatic.com/firebasejs/${SDK_VERSION}/firebase-auth-compat.js`);
    if (!window.firebase) throw new Error("Firebase SDK failed to initialize.");
    if (!window.firebase.apps.length) window.firebase.initializeApp(cfg);
    return window.firebase.auth();
  })().catch((error) => { authPromise = undefined; throw error; });
  return authPromise;
}

function explainAuthError(error: unknown): Error {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  if (!code && error instanceof Error) return error;
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/user-not-found": "No account was found with this email.",
    "auth/wrong-password": "The email or password is incorrect.",
    "auth/weak-password": "Choose a stronger password (at least 8 characters).",
    "auth/popup-closed-by-user": "The sign-in window was closed before finishing.",
    "auth/popup-blocked": "Your browser blocked the sign-in window. Allow popups and try again.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication settings.",
    "auth/account-exists-with-different-credential": "An account already exists with this email using another sign-in method. Sign in with that method first.",
    "auth/operation-not-allowed": "Enable this sign-in provider in Firebase Authentication.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
  };
  return new Error(messages[code] || "Authentication failed. Check your Firebase provider settings and try again.");
}

async function tokenFrom(result: FirebaseAuthResultCompat): Promise<FirebaseAuthResult> {
  const idToken = await result.user.getIdToken();
  if (!result.user.email) throw new Error("Firebase did not return an email address for this account.");
  return {
    idToken,
    localId: "",
    email: result.user.email,
    displayName: result.user.displayName || undefined,
  };
}

export async function createEmailAccount(email: string, password: string, displayName: string) {
  try {
    const auth = await getAuth();
    const result = await auth.createUserWithEmailAndPassword(email.trim(), password);
    if (displayName.trim()) await result.user.updateProfile({ displayName: displayName.trim() });
    return tokenFrom(result);
  } catch (error) { throw explainAuthError(error); }
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const auth = await getAuth();
    return tokenFrom(await auth.signInWithEmailAndPassword(email.trim(), password));
  } catch (error) { throw explainAuthError(error); }
}

async function signInWithProvider(providerName: "google" | "github") {
  try {
    const auth = await getAuth();
    const provider = providerName === "google"
      ? new window.firebase!.auth.GoogleAuthProvider()
      : new window.firebase!.auth.GithubAuthProvider();
    if (providerName === "google") provider.setCustomParameters({ prompt: "select_account" });
    if (providerName === "github") provider.addScope("user:email");
    return tokenFrom(await auth.signInWithPopup(provider));
  } catch (error) { throw explainAuthError(error); }
}

export function signInWithGoogle() { return signInWithProvider("google"); }
export function signInWithGithub() { return signInWithProvider("github"); }

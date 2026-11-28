import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);
const SESSION_KEY = "neet-pulse.auth-session.v1";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const APP_ORIGIN = import.meta.env.VITE_CANONICAL_APP_ORIGIN || "https://qubitneet.vercel.app";
const appUrl = (path) => `${APP_ORIGIN}${path}`;

function configured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

function readSession() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}

function saveSession(session) {
  if (typeof window === "undefined") return;
  if (session?.access_token) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

function withExpiry(session) {
  if (!session?.access_token) return session;
  return { ...session, expires_at: session.expires_at || Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600) };
}

async function authRequest(path, body, token) {
  if (!configured()) throw new Error("NEET Pulse sign-in is not connected yet.");
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.msg || result.message || result.error_description || result.error || "Could not complete that request.");
  return result;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession());
  const [loading, setLoading] = useState(true);

  const acceptSession = useCallback((next) => {
    saveSession(next);
    setSession(next?.access_token ? next : null);
  }, []);

  useEffect(() => {
    let active = true;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get("access_token");
    if (accessToken) {
      const next = { access_token: accessToken, refresh_token: hash.get("refresh_token"), expires_at: Number(hash.get("expires_at")) || 0 };
      fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` } })
        .then((response) => response.ok ? response.json() : null)
        .then((user) => { if (active && user) acceptSession({ ...next, user }); })
        .finally(() => { if (active) { history.replaceState(null, "", `${location.pathname}${location.search}`); setLoading(false); } });
      return () => { active = false; };
    }

    const current = readSession();
    if (!current?.access_token) { setLoading(false); return () => { active = false; }; }
    const expiresAt = Number(current.expires_at || 0) * (Number(current.expires_at) < 1e12 ? 1000 : 1);
    const restore = async () => {
      try {
        let next = current;
        if (expiresAt && expiresAt < Date.now() + 30_000 && current.refresh_token) {
          next = withExpiry(await authRequest("token?grant_type=refresh_token", { refresh_token: current.refresh_token }));
        }
        const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${next.access_token}` } });
        if (!response.ok) throw new Error("Session expired");
        next = { ...next, user: await response.json() };
        if (active) acceptSession(next);
      } catch { if (active) acceptSession(null); }
      finally { if (active) setLoading(false); }
    };
    restore();
    return () => { active = false; };
  }, [acceptSession]);

  const signIn = useCallback(async (email, password) => {
    const result = withExpiry(await authRequest("token?grant_type=password", { email, password }));
    acceptSession(result);
    return result;
  }, [acceptSession]);

  const signInWithGoogle = useCallback(() => {
    if (!configured()) throw new Error("NEET Pulse sign-in is not connected yet.");
    const redirect = appUrl("/login");
    const authorize = new URL(`${SUPABASE_URL}/auth/v1/authorize`);
    authorize.searchParams.set("provider", "google");
    authorize.searchParams.set("redirect_to", redirect);
    // Ask Google to show the account chooser even when a browser has one
    // active Google session. This does not request Gmail mailbox access.
    authorize.searchParams.set("prompt", "select_account");
    window.location.assign(authorize.toString());
  }, []);

  const signUp = useCallback(async (email, password) => authRequest(`signup?redirect_to=${encodeURIComponent(appUrl("/login"))}`, { email, password }), []);
  const signOut = useCallback(async () => {
    const current = readSession();
    if (current?.access_token && configured()) {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, { method: "POST", headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${current.access_token}` } }).catch(() => {});
    }
    acceptSession(null);
  }, [acceptSession]);
  const sendPasswordReset = useCallback(async (email) => authRequest(`recover?redirect_to=${encodeURIComponent(appUrl("/reset-password"))}`, { email }), []);
  const updatePassword = useCallback(async (password) => {
    const current = readSession();
    if (!current?.access_token) throw new Error("Open the password reset link from your email first.");
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, { method: "PUT", headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${current.access_token}`, "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.msg || error.message || "Could not update password."); }
    return response.json();
  }, []);

  const value = useMemo(() => ({ session, user: session?.user || null, loading, configured: configured(), signIn, signInWithGoogle, signUp, signOut, sendPasswordReset, updatePassword }), [session, loading, signIn, signInWithGoogle, signUp, signOut, sendPasswordReset, updatePassword]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}

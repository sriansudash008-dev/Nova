/*
 * NOVA API client (vanilla JS).
 * Talks to the Python/Flask backend. If the backend is unreachable
 * (static hosting / offline), auth + briefs fall back to an on-device
 * "local vault" so the site never dead-ends.
 */
window.NOVA = window.NOVA || {};

NOVA.Api = (function () {
  const BASE = (window.NOVA_API_URL || "/api").replace(/\/+$/, "");
  const SESSION_KEY = "nova-session";
  const ACCOUNTS_KEY = "nova-accounts";
  const BRIEFS_KEY = "nova-briefs";

  class ApiError extends Error {
    constructor(message, status = 0) {
      super(message);
      this.status = status;
      this.isApiError = true;
    }
  }

  const isNetworkError = (e) => e instanceof TypeError;

  /* ---------------------------- session store ---------------------------- */

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  const saveSession = (s) => localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  const clearSession = () => localStorage.removeItem(SESSION_KEY);

  /* ---------------------------- http helper ------------------------------ */

  async function request(path, { method, body, token } = {}) {
    const res = await fetch(BASE + path, {
      method: method || (body ? "POST" : "GET"),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      // Our API always answers errors as JSON {message}; anything else means
      // a static host swallowed the request and there is no backend here.
      const msg = data && typeof data.message === "string" ? data.message : undefined;
      throw new ApiError(msg || "Backend unreachable.", msg ? res.status : 0);
    }
    return data;
  }

  function assertSession(s) {
    if (!s || typeof s.token !== "string" || !s.user || typeof s.user.email !== "string") {
      throw new ApiError("Backend unreachable.", 0);
    }
  }

  /* ------------------------------- auth api ------------------------------ */

  async function login(payload) {
    const s = await request("/auth/login", { body: payload });
    assertSession(s);
    return s;
  }

  async function signup(payload) {
    const s = await request("/auth/signup", { body: payload });
    assertSession(s);
    return s;
  }

  const submitBrief = (brief, token) => request("/briefs", { body: brief, token });

  /* ------------------------ local vault (fallback) ------------------------ */

  async function sha256(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  const readAccounts = () => {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const localToken = (email) =>
    `local.${btoa(email)}.${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;

  async function localSignup({ name, email, password }) {
    const e = email.trim().toLowerCase();
    const accounts = readAccounts();
    if (accounts.some((a) => a.email === e))
      throw new ApiError("This email is already registered — sign in instead.", 409);
    accounts.push({ name: name.trim(), email: e, hash: await sha256(password) });
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return { token: localToken(e), user: { name: name.trim(), email: e } };
  }

  async function localLogin({ email, password }) {
    const e = email.trim().toLowerCase();
    const account = readAccounts().find((a) => a.email === e);
    if (!account || account.hash !== (await sha256(password)))
      throw new ApiError("Invalid email or password.", 401);
    return { token: localToken(e), user: { name: account.name, email: e } };
  }

  function saveBriefLocal(brief) {
    try {
      const stored = JSON.parse(localStorage.getItem(BRIEFS_KEY) || "[]");
      stored.push({ ...brief, at: new Date().toISOString() });
      localStorage.setItem(BRIEFS_KEY, JSON.stringify(stored));
    } catch {
      /* storage full/unavailable */
    }
  }

  return {
    ApiError,
    isNetworkError,
    loadSession,
    saveSession,
    clearSession,
    login,
    signup,
    submitBrief,
    localLogin,
    localSignup,
    saveBriefLocal,
  };
})();

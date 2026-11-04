/*
 * NOVA API client.
 * - Talks to the Express backend (VITE_API_URL, default same-origin "/api").
 * - If the backend is unreachable (static hosting / offline), auth and briefs
 *   fall back to an on-device "local vault" so the site never dead-ends.
 */

const RAW_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "";
const BASE = RAW_BASE.replace(/\/+$/, "") || "/api";

export type NovaUser = { id?: number; name: string; email: string };
export type NovaSession = { token: string; user: NovaUser };
export interface BriefPayload {
  name: string;
  description: string;
  email: string;
  services: string[];
}

const SESSION_KEY = "nova-session";
const ACCOUNTS_KEY = "nova-accounts";
const BRIEFS_KEY = "nova-briefs";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.status = status;
  }
}

export const isNetworkError = (e: unknown) => e instanceof TypeError;

/* ------------------------------ session store ----------------------------- */

export function loadSession(): NovaSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as NovaSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(s: NovaSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/* ------------------------------ http helpers ------------------------------ */

async function request<T>(
  path: string,
  opts: { method?: string; body?: unknown; token?: string } = {}
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  const data: unknown = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Our API always answers errors as JSON {message}. Anything else (HTML 404/405
    // pages from static hosts) means the backend simply isn't there.
    const msg =
      typeof data === "object" && data !== null && "message" in data
        ? String((data as { message: unknown }).message)
        : undefined;
    throw new ApiError(msg ?? "Backend unreachable.", msg ? res.status : 0);
  }
  return data as T;
}

/* -------------------------------- auth api -------------------------------- */

function assertSession(s: unknown): asserts s is NovaSession {
  if (
    typeof s !== "object" ||
    s === null ||
    typeof (s as NovaSession).token !== "string" ||
    typeof (s as NovaSession).user?.email !== "string"
  ) {
    throw new ApiError("Backend unreachable.", 0);
  }
}

export async function loginRequest(payload: { email: string; password: string }) {
  const s = await request<NovaSession>("/auth/login", { body: payload });
  assertSession(s);
  return s;
}

export async function signupRequest(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const s = await request<NovaSession>("/auth/signup", { body: payload });
  assertSession(s);
  return s;
}

export async function submitBriefApi(brief: BriefPayload, token?: string) {
  return request<{ ok: boolean; id: number }>("/briefs", { body: brief, token });
}

/* --------------------------- local vault (fallback) ------------------------ */

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

type LocalAccount = { name: string; email: string; hash: string };

function readAccounts(): LocalAccount[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "[]") as LocalAccount[];
  } catch {
    return [];
  }
}

const localToken = (email: string) =>
  `local.${btoa(email)}.${crypto.randomUUID?.() ?? Date.now()}`;

export async function localSignup(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<NovaSession> {
  const email = payload.email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email))
    throw new ApiError("This email is already registered — sign in instead.", 409);

  accounts.push({
    name: payload.name.trim(),
    email,
    hash: await sha256(payload.password),
  });
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return { token: localToken(email), user: { name: payload.name.trim(), email } };
}

export async function localLogin(payload: {
  email: string;
  password: string;
}): Promise<NovaSession> {
  const email = payload.email.trim().toLowerCase();
  const account = readAccounts().find((a) => a.email === email);
  if (!account || account.hash !== (await sha256(payload.password)))
    throw new ApiError("Invalid email or password.", 401);

  return { token: localToken(email), user: { name: account.name, email } };
}

export function saveBriefLocal(brief: BriefPayload) {
  try {
    const stored = JSON.parse(localStorage.getItem(BRIEFS_KEY) ?? "[]") as unknown[];
    localStorage.setItem(
      BRIEFS_KEY,
      JSON.stringify([...stored, { ...brief, at: new Date().toISOString() }])
    );
  } catch {
    /* storage full/unavailable */
  }
}

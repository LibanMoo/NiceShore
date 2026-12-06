const API_URL = import.meta.env.VITE_API_URL ?? "/api";
const REFRESH_KEY = "niceshore.refresh_token";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The access token lives only in memory; the refresh token survives reloads.
let accessToken: string | null = null;

export const tokenStore = {
  set(t: { access_token?: string; refresh_token?: string }) {
    if (!t.access_token || !t.refresh_token) return;
    accessToken = t.access_token;
    localStorage.setItem(REFRESH_KEY, t.refresh_token);
  },
  clear() {
    accessToken = null;
    localStorage.removeItem(REFRESH_KEY);
  },
  hasSession: () => localStorage.getItem(REFRESH_KEY) !== null,
};

let onSessionExpired: () => void = () => {};
export function setSessionExpiredHandler(fn: () => void) {
  onSessionExpired = fn;
}

let refreshing: Promise<boolean> | null = null;

function refreshTokens(): Promise<boolean> {
  refreshing ??= (async () => {
    const refresh_token = localStorage.getItem(REFRESH_KEY);
    if (!refresh_token) return false;
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token }),
    });
    if (!res.ok) {
      tokenStore.clear();
      return false;
    }
    tokenStore.set(await res.json());
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<T> {
  // After a page reload there is no access token yet: get one first.
  if (!accessToken && tokenStore.hasSession()) await refreshTokens();

  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });

  if (res.status === 401 && retry && tokenStore.hasSession()) {
    if (await refreshTokens()) return api<T>(path, init, false);
    onSessionExpired();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new ApiError(
      res.status,
      data.error ?? `Request failed (${res.status})`,
    );
  return data as T;
}

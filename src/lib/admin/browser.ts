export function csrfToken(): string {
  const match = document.cookie.match(/(?:^|; )pb_admin_csrf=([a-f0-9]{64})/);
  return match?.[1] ?? "";
}

export async function adminFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const method = (init.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") headers.set("x-csrf-token", csrfToken());
  if (init.body && !headers.has("content-type"))
    headers.set("content-type", "application/json");
  const response = await fetch(url, { ...init, headers, credentials: "same-origin" });
  const payload = (await response.json().catch(() => null)) as {
    ok?: boolean;
    data?: unknown;
    error?: { message?: string; code?: string };
  } | null;
  return {
    response,
    payload,
    expired: response.status === 401 && !url.endsWith("/login"),
  };
}

/** Reloads the document so a new session cookie is used and the sign-in form is not restored mid-submit. */
export function goTo(path: string) {
  window.location.assign(path);
}

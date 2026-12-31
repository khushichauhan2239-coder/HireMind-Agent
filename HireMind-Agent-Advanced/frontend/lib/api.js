
export const API_BASE = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_API_URL is not configured.");
}

export function apiUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;

  if (!API_BASE) {
    throw new Error("API URL is not configured.");
  }

  return `${API_BASE.replace(/\/+$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function apiFetch(path, options = {}) {
  return fetch(apiUrl(path), {
    ...options,
    credentials: "include",
    headers: {
      ...(options.headers || {}),
    },
  });
}

export async function apiJson(path, options = {}) {
  const response = await apiFetch(path, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.detail || `Request failed (${response.status}).`);
  }

  return payload;
}

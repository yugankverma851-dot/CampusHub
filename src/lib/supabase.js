const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseEnabled = Boolean(url && key);

function requestError() {
  throw new Error("Campus data request failed.");
}

export async function supabaseRequest(path, { method = "GET", body } = {}) {
  if (!supabaseEnabled) throw new Error("Supabase is not configured");

  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      Prefer: method === "POST" ? "return=representation" : "",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) requestError();
  return res.status === 204 ? null : res.json();
}

export async function signInWithPassword(email, password) {
  if (!supabaseEnabled) throw new Error("Supabase is not configured");

  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) requestError();
  return res.json();
}

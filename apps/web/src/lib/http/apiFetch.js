function getToken() {
  if (typeof window === "undefined") return null;

  // Sesuaikan key token kalau di project kamu beda
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("access_token") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("access_token")
  );
}

export async function apiFetch(path, { method = "GET", headers, body } = {}) {
  const token = getToken();

  const res = await fetch(`http://localhost:5000${path}`, {
    method,
    headers: {
      ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || !json?.success) {
    const msg = json?.message || `Request gagal (${res.status})`;
    throw new Error(msg);
  }

  return json;
}
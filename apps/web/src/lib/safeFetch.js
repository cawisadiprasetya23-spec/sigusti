// apps/web/src/lib/safeFetch.js
export async function safeFetch(url, options = {}) {
  try {
    let token = null;

    if (typeof window !== "undefined") {
      token = localStorage.getItem("authToken");
    }

    const finalOptions = {
      method: options.method || "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      cache: "no-store",
    };

    if (options.body) {
      finalOptions.headers["Content-Type"] = "application/json";
      finalOptions.body = JSON.stringify(options.body);
    }

    const res = await fetch(url, finalOptions);
    const json = await res.json();

    return {
      ok: res.ok,
      status: res.status,
      data: json.data ?? json,
      error: json.message,
    };
  } catch (err) {
    console.error("safeFetch error:", err);
    return { ok: false, error: err.message };
  }
}

import { getAuthToken } from "@/utils/authToken";

export type ApiError = {
  status?: number;
  message: string;
};

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  opts?: { signal?: AbortSignal; raw?: boolean }
): Promise<T> {
  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!BASE) throw { message: "NEXT_PUBLIC_API_BASE_URL belum diset." } satisfies ApiError;

  const token = getAuthToken();
  if (!token) throw { message: "Token tidak ditemukan. Silakan login ulang." } satisfies ApiError;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...(init.headers || {}),
      Authorization: `Bearer ${token}`,
    },
    signal: opts?.signal,
  });

  if (!res.ok) {
    let msg = `Request gagal (${res.status}).`;
    try {
      const j = await res.json();
      msg = j?.message || j?.error || msg;
    } catch {
      // ignore json parse
    }
    throw { status: res.status, message: msg } satisfies ApiError;
  }

  if (opts?.raw) return (res as unknown) as T;
  return (await res.json()) as T;
}
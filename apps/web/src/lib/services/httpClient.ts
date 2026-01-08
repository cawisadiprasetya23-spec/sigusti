// apps/web/src/lib/services/httpClient.ts
export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T;
  error?: string;
  meta?: {
    total?: number;
    lastPage?: number;
    [key: string]: any;
  };
}

export async function safeFetch<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(input, {
      credentials: "include",
      ...init,
    });

    const status = res.status;
    const ok = res.ok;

    let data: any = null;
    let error: string | undefined = undefined;

    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!ok) {
      error =
        (data && (data.message || data.error)) ||
        `Request failed with status ${status}`;
    }

    return {
      ok,
      status,
      data,
      error,
      meta: data?.meta,
    };
  } catch (e: any) {
    return {
      ok: false,
      status: 0,
      data: null as any,
      error: e?.message || "Network error",
    };
  }
}

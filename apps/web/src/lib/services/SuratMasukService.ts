// apps/web/src/lib/services/SuratMasukService.ts
import { ApiResponse, safeFetch } from "./httpClient";

const BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

export type DisposisiState =
  | "not_disposed"
  | "in_disposition"
  | "completed";

export interface SuratMasuk {
  id: number;
  nomor_agenda: string;
  tanggal_terima: string;
  nomor_surat: string;
  asal_surat: string;
  perihal: string;
  unit_tujuan?: string;
  disposisi_state?: DisposisiState;
  [key: string]: any;
}

export interface SuratMasukStats {
  total: number;
  not_disposed: number;
  in_disposition: number;
  completed: number;
  [key: string]: any;
}

export interface PaginatedSuratMasuk {
  items: SuratMasuk[];
  meta: {
    total: number;
    lastPage: number;
    page: number;
    limit: number;
  };
}

export interface SuratMasukExportRow {
  no: number;
  nomor_agenda: string;
  tanggal_terima: string;
  nomor_surat: string;
  asal_surat: string;
  perihal: string;
  status_disposisi?: string;
  unit_tujuan?: string;
  [key: string]: any;
}

export const SuratMasukService = {
  async getAll(
    state: string = "all",
    q: string = "",
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<PaginatedSuratMasuk | SuratMasuk[]>> {
    const url = `${BASE}/api/surat-masuk?state=${encodeURIComponent(
      state
    )}&q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`;
    return safeFetch(url);
  },

  async getStats(): Promise<ApiResponse<SuratMasukStats>> {
    const url = `${BASE}/api/surat-masuk/stats`;
    return safeFetch(url);
  },

  async export(
    state: string = "all",
    q: string = ""
  ): Promise<ApiResponse<SuratMasukExportRow[]>> {
    const url = `${BASE}/api/surat-masuk/export?state=${encodeURIComponent(
      state
    )}&q=${encodeURIComponent(q)}`;
    return safeFetch(url);
  },

  async getById(id: number | string): Promise<ApiResponse<SuratMasuk>> {
    const url = `${BASE}/api/surat-masuk/${id}`;
    return safeFetch(url);
  },

  async create(
    payload: FormData | Record<string, any>
  ): Promise<ApiResponse<SuratMasuk>> {
    const url = `${BASE}/api/surat-masuk`;
    return safeFetch(url, {
      method: "POST",
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
      headers:
        payload instanceof FormData
          ? undefined
          : { "Content-Type": "application/json" },
    });
  },

  async update(
    id: number | string,
    payload: FormData | Record<string, any>
  ): Promise<ApiResponse<SuratMasuk>> {
    const url = `${BASE}/api/surat-masuk/${id}`;
    return safeFetch(url, {
      method: "PUT",
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
      headers:
        payload instanceof FormData
          ? undefined
          : { "Content-Type": "application/json" },
    });
  },

  async delete(id: number | string): Promise<ApiResponse<null>> {
    const url = `${BASE}/api/surat-masuk/${id}`;
    return safeFetch(url, {
      method: "DELETE",
    });
  },
};

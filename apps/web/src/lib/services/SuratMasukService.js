// apps/web/src/lib/services/SuratMasukService.js
import { safeFetch } from "../safeFetch";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export const SuratMasukService = {
  getAll(state = "all", q = "", page = 1, limit = 10) {
    const url = `${BASE}/api/surat-masuk?state=${encodeURIComponent(
      state
    )}&q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`;
    return safeFetch(url);
  },

  getStats() {
    return safeFetch(`${BASE}/api/surat-masuk/stats`);
  },

  // ✔ WAJIB ADA INI
  export(state = "all", q = "") {
    const url = `${BASE}/api/surat-masuk/export?state=${encodeURIComponent(
      state
    )}&q=${encodeURIComponent(q)}`;
    return safeFetch(url);
  },

  getById(id) {
    return safeFetch(`${BASE}/api/surat-masuk/${id}`);
  },

  create(payload) {
    return safeFetch(`${BASE}/api/surat-masuk`, {
      method: "POST",
      body: payload,
    });
  },

  update(id, payload) {
    return safeFetch(`${BASE}/api/surat-masuk/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  delete(id) {
    return safeFetch(`${BASE}/api/surat-masuk/${id}`, {
      method: "DELETE",
    });
  },
};



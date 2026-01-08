import { apiFetch } from "@/lib/http/apiFetch";

export async function fetchSuratKeluar({ status, search } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search) params.set("search", search);

  const q = params.toString();
  const json = await apiFetch(`/api/surat-keluar${q ? `?${q}` : ""}`);
  return json.data;
}

export async function submitReview(id) {
  return apiFetch(`/api/surat-keluar/${id}/submit-review`, { method: "POST" });
}
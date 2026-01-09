// apps/api/services/suratMasuk.service.js
// Business logic for surat masuk
import * as repo from "../repositories/suratMasuk.repository.js";
import { toNull, toIntOrNull } from "../utils/http.js";
import dayjs from "dayjs";

/**
 * Get list of surat masuk with pagination
 */
export async function list(query) {
  const state = toNull(query.state);
  const search = toNull(query.q);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.max(parseInt(query.limit, 10) || 10, 1);

  const { rows, total } = await repo.list({ state, search, page, limit });

  const lastPage = Math.max(Math.ceil(total / limit), 1);

  return {
    data: rows,
    meta: {
      total,
      page,
      limit,
      lastPage,
    },
  };
}

/**
 * Get detail of surat masuk by ID
 */
export async function getById(id) {
  return await repo.getById(id);
}

/**
 * Create new surat masuk
 */
export async function create(body, file) {
  const data = {
    nomor_agenda: toNull(body.nomor_agenda),
    tanggal_terima: toNull(body.tanggal_terima),
    tanggal_surat: toNull(body.tanggal_surat),
    nomor_surat: toNull(body.nomor_surat),
    asal_surat: toNull(body.asal_surat),
    perihal: toNull(body.perihal),
    jenis_surat_id: toIntOrNull(body.jenis_surat_id),
    media_surat_id: toIntOrNull(body.media_surat_id),
    sifat_surat_id: toIntOrNull(body.sifat_surat_id),
    klasifikasi_id: toIntOrNull(body.klasifikasi_id),
    unit_tujuan_id: toIntOrNull(body.unit_tujuan_id),
    status_surat_id: toIntOrNull(body.status_surat_id),
    lampiran: toNull(body.lampiran),
    file_surat: file ? file.filename : null,
  };

  const id = await repo.create(data);
  return { id };
}

/**
 * Update surat masuk
 */
export async function update(id, body, file) {
  const data = {
    nomor_agenda: toNull(body.nomor_agenda),
    tanggal_terima: toNull(body.tanggal_terima),
    tanggal_surat: toNull(body.tanggal_surat),
    nomor_surat: toNull(body.nomor_surat),
    asal_surat: toNull(body.asal_surat),
    perihal: toNull(body.perihal),
    jenis_surat_id: toIntOrNull(body.jenis_surat_id),
    media_surat_id: toIntOrNull(body.media_surat_id),
    sifat_surat_id: toIntOrNull(body.sifat_surat_id),
    klasifikasi_id: toIntOrNull(body.klasifikasi_id),
    unit_tujuan_id: toIntOrNull(body.unit_tujuan_id),
    status_surat_id: toIntOrNull(body.status_surat_id),
    lampiran: toNull(body.lampiran),
    file_surat: file ? file.filename : null,
  };

  await repo.update(id, data);
}

/**
 * Soft delete surat masuk
 */
export async function remove(id) {
  await repo.softDelete(id);
}

/**
 * Get stats
 */
export async function getStats() {
  return await repo.getStats();
}

/**
 * Get export data
 */
export async function getExportData(query) {
  const state = toNull(query.state);
  const search = toNull(query.q);

  const rows = await repo.getExportData({ state, search });

  const statusMap = {
    not_disposed: "Belum Didisposisi",
    in_disposition: "Dalam Proses",
    completed: "Selesai",
  };

  return rows.map((row, index) => ({
    no: index + 1,
    nomor_agenda: row.nomor_agenda || "",
    tanggal_terima: row.tanggal_terima
      ? dayjs(row.tanggal_terima).format("DD-MM-YYYY")
      : "",
    nomor_surat: row.nomor_surat || "",
    asal_surat: row.asal_surat || "",
    perihal: row.perihal || "",
    status_disposisi: statusMap[row.disposisi_state] || "Tidak Diketahui",
    unit_tujuan: row.unit_name || "",
  }));
}

/**
 * Get next agenda number
 */
export async function getNextAgenda() {
  const year = new Date().getFullYear();
  return await repo.getNextAgenda(year);
}

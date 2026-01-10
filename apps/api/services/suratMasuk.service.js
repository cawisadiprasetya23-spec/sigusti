//D:\surat-menyurat-monorepo\apps\api\services\suratMasuk.service.js
import dayjs from "dayjs";
import path from "path";
import fs from "fs";

import * as repo from "../repositories/suratMasuk.repository.js";
import { toNull, toIntOrNull } from "../utils/http.js";

function getRoleSlug(user) {
  return String(user?.role_slug || user?.role || user?.slug || "").toLowerCase();
}

function assertCanMutateSuratMasuk(req) {
  const roleSlug = getRoleSlug(req.user);
  // Mutasi surat masuk hanya boleh Operator/Admin/SuperAdmin
  const allowed = roleSlug === "operator" || roleSlug === "admin" || roleSlug === "superadmin";
  if (!allowed) {
    const err = new Error("Forbidden");
    err.status = 403;
    throw err;
  }
}

function assertKabidScopeOrThrow(req, surat) {
  const roleSlug = getRoleSlug(req.user);
  if (roleSlug !== "kabid") return;

  const unitId = toIntOrNull(req.user?.unit_id);
  const unitTujuanId = toIntOrNull(surat?.unit_tujuan_id);

  if (!unitId || !unitTujuanId || unitTujuanId !== unitId) {
    const err = new Error("Forbidden");
    err.status = 403;
    throw err;
  }
}

function buildListWhere({ state, q, user }) {
  let whereSql = "WHERE sm.status_surat_id <> 5";
  const params = [];

  // Scope Kabid: hanya surat masuk yang ditujukan ke unit-nya
  const roleSlug = getRoleSlug(user);
  if (roleSlug === "kabid") {
    const unitId = toIntOrNull(user?.unit_id);
    whereSql += " AND sm.unit_tujuan_id = ?";
    params.push(unitId || -1); // jika unitId null -> tidak match
  }

  if (state && state !== "all") {
    whereSql += " AND sm.disposisi_state = ?";
    params.push(state);
  }
  if (q) {
    whereSql += " AND (sm.nomor_surat LIKE ? OR sm.asal_surat LIKE ? OR sm.perihal LIKE ?)";
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  return { whereSql, params };
}

export async function getStats(req) {
  const roleSlug = getRoleSlug(req.user);
  if (roleSlug === "kabid") {
    const unitId = toIntOrNull(req.user?.unit_id);
    return repo.getStats({ unitTujuanId: unitId || -1 });
  }
  return repo.getStats();
}

export async function exportData(req, { state, q }) {
  const { whereSql, params } = buildListWhere({ state, q, user: req.user });

  // export: ambil semua (tanpa pagination)
  const rows = await repo.list({ whereSql, params, limit: 100000, offset: 0 });

  const statusMap = {
    not_disposed: "Belum Didisposisi",
    in_disposition: "Dalam Proses",
    completed: "Selesai",
  };

  return rows.map((row, index) => ({
    no: index + 1,
    nomor_agenda: row.nomor_agenda || "",
    tanggal_terima: row.tanggal_terima ? dayjs(row.tanggal_terima).format("DD-MM-YYYY") : "",
    nomor_surat: row.nomor_surat || "",
    asal_surat: row.asal_surat || "",
    perihal: row.perihal || "",
    status_disposisi: statusMap[row.disposisi_state] || "Tidak Diketahui",
    unit_tujuan: row.unit_name || "",
  }));
}

export async function list(req, { state, q, page, limit }) {
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 10, 1);
  const offset = (pageNum - 1) * limitNum;

  const { whereSql, params } = buildListWhere({ state, q, user: req.user });

  const total = await repo.count({ whereSql, params });
  const lastPage = Math.max(Math.ceil(total / limitNum), 1);

  const rows = await repo.list({ whereSql, params, limit: limitNum, offset });

  return {
    items: rows,
    meta: { total, page: pageNum, limit: limitNum, lastPage },
  };
}

export async function getDetail(req, id) {
  id = toIntOrNull(id);
  if (!id) {
    const err = new Error("ID tidak valid");
    err.status = 400;
    throw err;
  }

  const surat = await repo.getById(id);
  if (!surat) return { notFound: true };

  // Scope Kabid: hanya boleh lihat surat masuk unit-nya
  assertKabidScopeOrThrow(req, surat);

  return surat;
}
//D:\surat-menyurat-monorepo\apps\api\services\suratMasuk.service.js
export async function getNextAgendaNow() {
  const year = new Date().getFullYear();
  const last = await repo.getNextAgendaNumber(year);

  let next = 1;
  if (last) {
    const prefix = String(last).split("/")[0];
    const current = parseInt(prefix, 10);
    if (!Number.isNaN(current)) next = current + 1;
  }

  return String(next).padStart(4, "0") + `/BKPSDM/${year}`;
}

export async function create(req, { body, file }) {
  assertCanMutateSuratMasuk(req);

  const payload = normalizePayload(body, file);

  // Auto-generate nomor agenda jika tidak dikirim dari frontend
  if (!payload.nomor_agenda) {
    payload.nomor_agenda = await getNextAgendaNow();
  }

  const id = await repo.create(payload);
  return { id, nomor_agenda: payload.nomor_agenda };
}

export async function update(req, id, { body, file }) {
  assertCanMutateSuratMasuk(req);

  id = toIntOrNull(id);
  if (!id) {
    const err = new Error("ID tidak valid");
    err.status = 400;
    throw err;
  }

  // pastikan ada data
  const existing = await repo.getById(id);
  if (!existing) return { notFound: true };

  const payload = normalizePayload(body, file);
  await repo.update(id, payload);
  return { ok: true };
}

export async function remove(req, id) {
  assertCanMutateSuratMasuk(req);

  id = toIntOrNull(id);
  if (!id) {
    const err = new Error("ID tidak valid");
    err.status = 400;
    throw err;
  }
  await repo.softDelete(id);
}

function normalizePayload(body, file) {
  return {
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

    status_surat_id: toIntOrNull(body.status_surat_id) ?? 1,
    lampiran: toNull(body.lampiran),

    file_surat: file?.filename || null,
  };
}

// File helper
export function isSafeFilename(name) {
  if (!name) return false;
  if (name.includes("..")) return false;
  if (name.includes("/") || name.includes("\\")) return false;
  return true;
}

export function resolveSuratMasukFilePath(filename) {
  // sesuai uploadSuratMasuk.js
  return path.join(process.cwd(), "apps/api/uploads/surat-masuk", filename);
}

export function ensureFileExists(filePath) {
  return fs.existsSync(filePath);
}
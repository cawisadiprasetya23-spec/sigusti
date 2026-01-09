// apps/api/controllers/suratMasuk.controller.js
// Request/response handling for surat masuk
import * as service from "../services/suratMasuk.service.js";
import { toIntOrNull, ok, fail } from "../utils/http.js";
import { isSafeFilename } from "../middleware/authFileAccess.js";
import path from "path";
import fs from "fs";

/**
 * Get list of surat masuk
 */
export async function list(req, res) {
  try {
    const result = await service.list(req.query);
    res.json({ success: true, ...result });
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk:", err);
    fail(res, "Database error");
  }
}

/**
 * Get detail of surat masuk
 */
export async function detail(req, res) {
  try {
    const id = toIntOrNull(req.params.id);
    if (!id) return fail(res, "ID tidak valid", 400);

    const data = await service.getById(id);
    if (!data) return fail(res, "Surat tidak ditemukan", 404);

    ok(res, data);
  } catch (err) {
    console.error("ERROR GET /surat-masuk/:id:", err);
    fail(res, "Gagal mengambil detail surat");
  }
}

/**
 * Create new surat masuk
 */
export async function create(req, res) {
  try {
    const result = await service.create(req.body, req.file);
    ok(res, result, "Berhasil menyimpan surat masuk");
  } catch (err) {
    console.error("ERROR CREATE:", err);
    fail(res, "Gagal menyimpan data");
  }
}

/**
 * Update surat masuk
 */
export async function update(req, res) {
  try {
    const id = toIntOrNull(req.params.id);
    if (!id) return fail(res, "ID tidak valid", 400);

    await service.update(id, req.body, req.file);
    ok(res, null, "Berhasil mengubah surat masuk");
  } catch (err) {
    console.error("ERROR UPDATE:", err);
    fail(res, "Gagal mengubah data");
  }
}

/**
 * Soft delete surat masuk
 */
export async function remove(req, res) {
  try {
    const id = toIntOrNull(req.params.id);
    if (!id) return fail(res, "ID tidak valid", 400);

    await service.remove(id);
    ok(res, null, "Berhasil menghapus surat masuk");
  } catch (err) {
    console.error("ERROR DELETE:", err);
    fail(res, "Gagal menghapus data");
  }
}

/**
 * Get stats
 */
export async function stats(req, res) {
  try {
    const data = await service.getStats();
    ok(res, data);
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/stats:", err);
    fail(res, "Database error");
  }
}

/**
 * Export data
 */
export async function exportData(req, res) {
  try {
    const data = await service.getExportData(req.query);
    ok(res, data);
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/export:", err);
    fail(res, "Database error");
  }
}

/**
 * Get next agenda number
 */
export async function nextAgenda(req, res) {
  try {
    const nomor_agenda = await service.getNextAgenda();
    ok(res, { nomor_agenda });
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/next-agenda/now:", err);
    fail(res, "Gagal membuat nomor agenda");
  }
}

/**
 * Preview file
 */
export async function previewFile(req, res) {
  try {
    const { filename } = req.params;

    if (!isSafeFilename(filename)) {
      return fail(res, "Nama file tidak valid", 400);
    }

    // Try new location first
    const uploadDirNew = path.join(process.cwd(), "uploads", "surat-masuk");
    const filePathNew = path.join(uploadDirNew, filename);

    if (fs.existsSync(filePathNew)) {
      return res.sendFile(path.resolve(filePathNew));
    }

    // Fallback to old location for backward compatibility
    const uploadDirOld = path.join(process.cwd(), "uploads");
    const filePathOld = path.join(uploadDirOld, filename);

    if (fs.existsSync(filePathOld)) {
      return res.sendFile(path.resolve(filePathOld));
    }

    return fail(res, "File tidak ditemukan", 404);
  } catch (err) {
    console.error("ERROR PREVIEW FILE:", err);
    fail(res, "Gagal mengambil file");
  }
}

/**
 * Download file
 */
export async function downloadFile(req, res) {
  try {
    const { filename } = req.params;

    if (!isSafeFilename(filename)) {
      return fail(res, "Nama file tidak valid", 400);
    }

    // Try new location first
    const uploadDirNew = path.join(process.cwd(), "uploads", "surat-masuk");
    const filePathNew = path.join(uploadDirNew, filename);

    if (fs.existsSync(filePathNew)) {
      return res.download(filePathNew);
    }

    // Fallback to old location for backward compatibility
    const uploadDirOld = path.join(process.cwd(), "uploads");
    const filePathOld = path.join(uploadDirOld, filename);

    if (fs.existsSync(filePathOld)) {
      return res.download(filePathOld);
    }

    return fail(res, "File tidak ditemukan", 404);
  } catch (err) {
    console.error("ERROR DOWNLOAD FILE:", err);
    fail(res, "Gagal mengunduh file");
  }
}

//D:\surat-menyurat-monorepo\apps\api\controllers\suratMasuk.controller.js
import * as service from "../services/suratMasuk.service.js";
import { ok, fail } from "../utils/http.js";

export async function stats(req, res) {
  try {
    const data = await service.getStats(req);
    return ok(res, data);
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/stats:", err);
    return fail(res, 500, "Database error");
  }
}

export async function exportList(req, res) {
  try {
    const { state, q } = req.query;
    const data = await service.exportData(req, { state, q });
    return ok(res, data);
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/export:", err);
    return fail(res, 500, "Database error");
  }
}

export async function list(req, res) {
  try {
    const { state, q, page = 1, limit = 10 } = req.query;
    const result = await service.list(req, { state, q, page, limit });
    return ok(res, result.items, result.meta);
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk:", err);
    return fail(res, 500, "Database error");
  }
}

export async function nextAgendaNow(req, res) {
  console.log("[API] GET /next-agenda/now HIT");
  console.log("User:", req.user);

  try {
    const result = await service.getNextAgendaNow();
    console.log("AGENDA FROM SERVICE:", result);

    // Normalisasi output agar frontend SELALU dapat nomor_agenda
    const nomor_agenda =
      typeof result === "string"
        ? result
        : result?.nomor_agenda ||
          result?.next ||
          result?.agenda ||
          null;

    return res.json({ success: true, nomor_agenda });
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/next-agenda/now:", err);
    return fail(res, 500, "Gagal membuat nomor agenda");
  }
}

export async function detail(req, res) {
  try {
    const result = await service.getDetail(req, req.params.id);
    if (result?.notFound) return fail(res, 404, "Surat tidak ditemukan");
    return ok(res, result);
  } catch (err) {
    console.error("ERROR GET /api/surat-masuk/:id:", err);
    return fail(res, err.status || 500, err.message || "Gagal mengambil detail surat");
  }
}

export async function create(req, res) {
  try {
    const id = await service.create(req, { body: req.body, file: req.file });
    return res.json({
      success: true,
      message: "Berhasil menyimpan surat masuk",
      data: { id },
    });
  } catch (err) {
    console.error("ERROR POST /api/surat-masuk:", err);
    return fail(res, err.status || 500, err.message || "Gagal menyimpan data");
  }
}

export async function update(req, res) {
  try {
    const result = await service.update(req, req.params.id, { body: req.body, file: req.file });
    if (result?.notFound) return fail(res, 404, "Surat tidak ditemukan");
    return res.json({ success: true, message: "Berhasil mengubah surat masuk" });
  } catch (err) {
    console.error("ERROR PUT /api/surat-masuk/:id:", err);
    return fail(res, err.status || 500, err.message || "Gagal mengubah data");
  }
}

export async function remove(req, res) {
  try {
    await service.remove(req, req.params.id);
    return res.json({ success: true, message: "Berhasil menghapus surat masuk" });
  } catch (err) {
    console.error("ERROR DELETE /api/surat-masuk/:id:", err);
    return fail(res, err.status || 500, err.message || "Gagal menghapus data");
  }
}

export async function previewFile(req, res) {
  try {
    const { filename } = req.params;

    if (!service.isSafeFilename(filename)) return fail(res, 400, "Nama file tidak valid");

    const filePath = service.resolveSuratMasukFilePath(filename);
    if (!service.ensureFileExists(filePath)) return fail(res, 404, "File tidak ditemukan");

    return res.sendFile(filePath);
  } catch (err) {
    console.error("ERROR PREVIEW FILE:", err);
    return fail(res, 500, "Gagal menampilkan file");
  }
}

export async function downloadFile(req, res) {
  try {
    const { filename } = req.params;

    if (!service.isSafeFilename(filename)) return fail(res, 400, "Nama file tidak valid");

    const filePath = service.resolveSuratMasukFilePath(filename);
    if (!service.ensureFileExists(filePath)) return fail(res, 404, "File tidak ditemukan");

    return res.download(filePath);
  } catch (err) {
    console.error("ERROR DOWNLOAD FILE:", err);
    return fail(res, 500, "Gagal mengunduh file");
  }
}
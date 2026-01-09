//D:\surat-menyurat-monorepo\apps\api\routes\surat_masuk.js
import express from "express";
import { authenticate } from "../middleware/auth.js";
import { authenticateFileAccess } from "../middleware/authFileAccess.js";
import { uploadSuratMasuk } from "../middleware/uploadSuratMasuk.js";
import * as controller from "../controllers/suratMasuk.controller.js";

const router = express.Router();

// ===========================
// STATS & EXPORT (must be before /:id)
// ===========================
router.get("/stats", authenticate, controller.stats);
router.get("/export", authenticate, controller.exportData);

// ===========================
// NEXT AGENDA
// ===========================
router.get("/next-agenda/now", authenticate, controller.nextAgenda);

// ===========================
// FILE ACCESS (must be before /:id)
// ===========================
router.get("/files/:filename/preview", authenticateFileAccess, controller.previewFile);
router.get("/files/:filename/download", authenticateFileAccess, controller.downloadFile);

// ===========================
// CRUD OPERATIONS
// ===========================
router.get("/", authenticate, controller.list);
router.get("/:id", authenticate, controller.detail);
router.post("/", authenticate, uploadSuratMasuk.single("file_surat"), controller.create);
router.put("/:id", authenticate, uploadSuratMasuk.single("file_surat"), controller.update);
router.delete("/:id", authenticate, controller.remove);

export default router;
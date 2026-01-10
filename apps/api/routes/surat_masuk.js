//D:\surat-menyurat-monorepo\apps\api\routes\surat_masuk.js
import express from "express";
import { authenticate } from "../middleware/auth.js";
import { authenticateFileAccess } from "../middleware/authFileAccess.js";
import { uploadSuratMasuk } from "../middleware/uploadSuratMasuk.js";
import * as controller from "../controllers/suratMasuk.controller.js";

const router = express.Router();
// stats, export, next agenda
router.get("/stats", authenticate, controller.stats);
router.get("/export", authenticate, controller.exportList);
router.get("/next-agenda/now", authenticate, controller.nextAgendaNow);

// file access (auth header atau query token)
router.get("/files/:filename/preview", authenticateFileAccess, controller.previewFile);
router.get("/files/:filename/download", authenticateFileAccess, controller.downloadFile);

// CRUD
router.get("/", authenticate, controller.list);
router.post(
  "/",
  authenticate,
  (req, res, next) => {
    console.log("[HIT] POST /api/surat-masuk after authenticate");
    next();
  },
  uploadSuratMasuk.single("file_surat"),
  (req, res, next) => {
    console.log("[HIT] POST /api/surat-masuk after upload", {
      hasFile: !!req.file,
      bodyKeys: Object.keys(req.body || {}),
    });
    next();
  },
  controller.create
);
router.get("/:id", authenticate, controller.detail);
router.put("/:id", authenticate, uploadSuratMasuk.single("file_surat"), controller.update);
router.delete("/:id", authenticate, controller.remove);

router.use((err, req, res, next) => {
  console.error("[MULTER ERROR]", err);
  return res.status(400).json({
    success: false,
    message: err?.message || "Upload error",
  });
});
export default router;
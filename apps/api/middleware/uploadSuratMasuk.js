// apps/api/middleware/uploadSuratMasuk.js
// Multer configuration for surat masuk file uploads
import multer from "multer";
import path from "path";
import fs from "fs";

function ensureDirSync(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const uploadDir = path.join(process.cwd(), "uploads", "surat-masuk");
ensureDirSync(uploadDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const safeExt = ext && ext.length <= 10 ? ext : "";
    cb(null, `surat-${unique}${safeExt}`);
  },
});

function fileFilter(req, file, cb) {
  const allowed = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/jpg",
  ];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("File harus PDF/JPG/PNG"), false);
  }
  cb(null, true);
}

export const uploadSuratMasuk = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

//D:\surat-menyurat-monorepo\apps\api\routes\surat_masuk_timeline.js
import express from "express";
import { authenticate } from "../middleware/auth.js";
import * as controller from "../controllers/suratMasukTimeline.controller.js";

const router = express.Router();

// Final: GET /api/surat-masuk/timeline/:id
router.get("/:id", authenticate, controller.getTimeline);

export default router;
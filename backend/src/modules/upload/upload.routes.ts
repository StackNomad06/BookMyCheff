import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { v4 as uuid } from "uuid";
import { asyncHandler } from "../../lib/async-handler.js";
import { authenticate } from "../../middleware/auth.js";
import { AppError } from "../../lib/AppError.js";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, "uploads/");
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuid()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|pdf/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowed.test(file.mimetype.split("/")[1] || "");
    cb(null, extOk || mimeOk);
  },
});

export const uploadRouter = Router();

uploadRouter.post("/",
  authenticate,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError({ statusCode: 400, code: "NO_FILE", message: "No file uploaded" });
    }

    const url = `/uploads/${req.file.filename}`;
    res.json({
      success: true,
      url,
      name: req.file.filename,
      size: req.file.size,
      mimeType: req.file.mimetype,
    });
  }),
);

import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import { UPLOADS_DIR } from "../config/uploads.js";

const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif", ".svg"]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = (req.uploadFolder || "general").replace(/[^a-zA-Z0-9_-]/g, "");
    const dir = path.join(UPLOADS_DIR, folder);
    fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : ".jpg";
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`);
  },
});

// Public base URL for stored images, e.g. https://highflyerpigeons.com
// Falls back to the host the request came in on.
const baseUrl = (req) =>
  (process.env.PUBLIC_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");

export const uploadSingle = (fieldName) => (req, res, next) => {
  multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      file.mimetype.startsWith("image/")
        ? cb(null, true)
        : cb(new Error("Only images allowed!"), false);
    },
  }).single(fieldName)(req, res, (err) => {
    if (err) return next(err);
    if (req.file) {
      // Keep the same shape controllers used with S3: key + location
      const key = path.relative(UPLOADS_DIR, req.file.path).split(path.sep).join("/");
      req.file.key = key;
      req.file.location = `${baseUrl(req)}/uploads/${key}`;
    }
    next();
  });
};

export default uploadSingle;

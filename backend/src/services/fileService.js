import fs from "fs/promises";
import path from "path";
import { UPLOADS_DIR } from "../config/uploads.js";

// Deletes a locally stored upload. Accepts the stored key ("banners/123.jpg")
// or a full URL containing "/uploads/". Old S3 URLs/keys are ignored safely.
export const deleteFile = async (keyOrUrl) => {
  if (!keyOrUrl) return;
  try {
    let key = keyOrUrl;
    if (key.includes("/uploads/")) key = key.split("/uploads/")[1];
    const filePath = path.resolve(UPLOADS_DIR, key);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep)) return; // no path traversal
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== "ENOENT") console.error("File delete error:", err.message);
  }
};

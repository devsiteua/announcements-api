import multer from "multer";
import createHttpError from "http-errors";
import type { RequestHandler } from "express";

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 1024 * 1024 * 5 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
      callback(null, true);
    } else {
      callback(createHttpError(400, "Only image files are allowed"));
    }
  },
});

// any - so it can be used together with typed params (PATCH /:id)
export const uploadImage: RequestHandler<any> = upload.single("image");

import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

dotenv.config();

let upload;

if (process.env.USE_CLOUDINARY === "true") {
  // ☁️ Cloudinary Config
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: "ads",
      resource_type: "auto", // 👈 يقبل صور + فيديو
      allowed_formats: ["jpg", "jpeg", "png", "webp", "mp4", "mov", "avi"],
    },
  });

  upload = multer({ storage });
} else {
  // 💻 Local Uploads
  const uploadDir = "uploads";
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
  }

  const storage = multer.diskStorage({
    destination(req, file, cb) {
      cb(null, uploadDir);
    },
    filename(req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(
        null,
        `${uniqueSuffix}${path.extname(file.originalname).toLowerCase()}`
      );
    },
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (
      [".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".avi"].includes(ext)
    ) {
      cb(null, true);
    } else {
      cb(new Error("❌ Only images/videos are allowed!"), false);
    }
  };

  upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 }, // ⏳ 50MB
  });
}

export { upload };

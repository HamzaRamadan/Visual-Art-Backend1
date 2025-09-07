import express from "express";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";
import Video from "../models/videoModel.js";

dotenv.config();
const router = express.Router();

// ☁️ إعدادات Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 🎥 Multer + Cloudinary Storage
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "videos", // الفولدر اللي هيتخزن فيه الفيديوهات
    resource_type: "video", // مهم علشان يقبل الفيديو مش الصور بس
    allowed_formats: ["mp4", "mov", "avi", "mkv"],
  },
});

const upload = multer({ storage });

// ✅ GET - الحصول على الفيديو الحالي
router.get("/", async (req, res) => {
  try {
    const video = await Video.findOne().sort({ date: -1 });
    res.json(video || {});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ POST - رفع فيديو (Replace القديم)
router.post("/", upload.single("video"), async (req, res) => {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "❌ لازم ترفع فيديو" });
    }

    // لو فيه فيديو قديم → نحذفه من Cloudinary و DB
    const oldVideo = await Video.findOne();
    if (oldVideo) {
      if (oldVideo.public_id) {
        await cloudinary.uploader.destroy(oldVideo.public_id, {
          resource_type: "video",
        });
      }
      await Video.findByIdAndDelete(oldVideo._id);
    }

    // احفظ الجديد
    const videoItem = new Video({
      video: req.file.path, // رابط الفيديو على Cloudinary
      public_id: req.file.filename, // الـ public_id علشان نقدر نحذف بعدين
    });

    const savedVideo = await videoItem.save();
    res.status(201).json(savedVideo);
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(400).json({ message: err.message });
  }
});

// ✅ DELETE - حذف الفيديو
router.delete("/", async (req, res) => {
  try {
    const video = await Video.findOne();
    if (!video) return res.status(404).json({ message: "❌ مفيش فيديو متخزن" });

    if (video.public_id) {
      await cloudinary.uploader.destroy(video.public_id, {
        resource_type: "video",
      });
    }

    await Video.findByIdAndDelete(video._id);
    res.json({ message: "✅ تم حذف الفيديو من Cloudinary" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    video: { type: String, required: true }, // رابط الفيديو من Cloudinary
    public_id: { type: String, required: true }, // ID خاص لحذف الفيديو من Cloudinary
    date: { type: Date, default: Date.now }, // وقت الرفع
  },
  { timestamps: true }
);

export default mongoose.model("Video", videoSchema);

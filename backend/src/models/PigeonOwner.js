import mongoose from "mongoose";

const pigeonOwnerSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, default: "" },
  city:     { type: String, default: "" },
  imageUrl: { type: String, default: "" },
  key:      { type: String, default: "" }, // stored file key
}, { timestamps: true });

export default mongoose.model("PigeonOwner", pigeonOwnerSchema);
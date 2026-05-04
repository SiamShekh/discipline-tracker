import mongoose from "mongoose";

const ReflectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: { type: String, required: true }, // YYYY-MM-DD
    wentWell: { type: String, default: "", maxlength: 2000 },
    wentWrong: { type: String, default: "", maxlength: 2000 },
    lessons: { type: String, default: "", maxlength: 2000 },
  },
  { timestamps: true },
);

ReflectionSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.Reflection ||
  mongoose.model("Reflection", ReflectionSchema);

import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    isCompleted: { type: Boolean, default: false },
    isFixed: { type: Boolean, default: false }, // repeats daily
  },
  { timestamps: true },
);

TaskSchema.index({ userId: 1, date: 1 });

export default mongoose.models.Task || mongoose.model("Task", TaskSchema);

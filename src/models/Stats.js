import mongoose from "mongoose";

const StatsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: { type: String, required: true }, // YYYY-MM-DD
    disciplineScore: { type: Number, default: 0, min: 0, max: 10 },
    completed: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
  },
  { timestamps: true },
);

StatsSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.Stats || mongoose.model("Stats", StatsSchema);

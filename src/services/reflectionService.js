import Reflection from "@/models/Reflection";
import { toDateKey } from "@/lib/utils";

export async function getReflection(userId, date) {
  const dateKey = date || toDateKey();
  return Reflection.findOne({ userId, date: dateKey }).lean();
}

export async function upsertReflection(userId, payload) {
  const dateKey = payload.date || toDateKey();
  const update = {
    wentWell: payload.wentWell ?? "",
    wentWrong: payload.wentWrong ?? "",
    lessons: payload.lessons ?? "",
  };
  return Reflection.findOneAndUpdate(
    { userId, date: dateKey },
    { $set: update, $setOnInsert: { userId, date: dateKey } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
}
/** Paginated reflection search with optional date range + text query. */
export async function searchReflections(userId, opts = {}) {
  const page = Math.max(1, parseInt(opts.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(opts.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId };
  if (opts.from || opts.to) {
    filter.date = {};
    if (opts.from) filter.date.$gte = opts.from;
    if (opts.to) filter.date.$lte = opts.to;
  }
  if (opts.q && opts.q.trim()) {
    const safe = opts.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = { $regex: safe, $options: "i" };
    filter.$or = [{ wentWell: re }, { wentWrong: re }, { lessons: re }];
  }

  const [items, total] = await Promise.all([
    Reflection.find(filter).sort({ date: -1 }).skip(skip).limit(limit).lean(),
    Reflection.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function deleteReflection(userId, id) {
  return Reflection.findOneAndDelete({ _id: id, userId }).lean();
}

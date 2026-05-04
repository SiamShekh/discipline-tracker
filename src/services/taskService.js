import Task from "@/models/Task";
import { toDateKey } from "@/lib/utils";
import { recomputeStatsForDate } from "@/services/statsService";

export async function listTasksByDate(userId, date) {
  const dateKey = date || toDateKey();
  // Materialize fixed tasks for the requested date if missing.
  await ensureFixedTasksForDate(userId, dateKey);
  return Task.find({ userId, date: dateKey }).sort({ createdAt: 1 }).lean();
}

export async function ensureFixedTasksForDate(userId, dateKey) {
  // Find distinct fixed task titles created on prior dates.
  const fixed = await Task.find({ userId, isFixed: true }).lean();
  if (!fixed.length) return;
  const today = await Task.find({ userId, date: dateKey, isFixed: true })
    .select("title")
    .lean();
  const existing = new Set(today.map((t) => t.title));
  // Use unique titles from the fixed templates.
  const uniqueTitles = [...new Set(fixed.map((t) => t.title))];
  const toCreate = uniqueTitles
    .filter((title) => !existing.has(title))
    .map((title) => ({
      userId,
      title,
      date: dateKey,
      isFixed: true,
      isCompleted: false,
    }));
  if (toCreate.length) await Task.insertMany(toCreate);
}

export async function createTask(userId, { title, date, isFixed }) {
  const dateKey = date || toDateKey();
  const task = await Task.create({
    userId,
    title,
    date: dateKey,
    isFixed: !!isFixed,
  });
  await recomputeStatsForDate(userId, dateKey);
  return task.toObject();
}

export async function updateTask(userId, taskId, updates) {
  const task = await Task.findOneAndUpdate({ _id: taskId, userId }, updates, {
    new: true,
  }).lean();
  if (task) await recomputeStatsForDate(userId, task.date);
  return task;
}

export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, userId }).lean();
  if (task) await recomputeStatsForDate(userId, task.date);
  return task;
}

/**
 * Paginated, filterable task search across all dates.
 * Filters: status (all|completed|pending), type (all|fixed|custom),
 *          q (title contains, case-insensitive), from/to (YYYY-MM-DD).
 */
export async function searchTasks(userId, opts = {}) {
  const page = Math.max(1, parseInt(opts.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(opts.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const filter = { userId };

  if (opts.status === "completed") filter.isCompleted = true;
  else if (opts.status === "pending") filter.isCompleted = false;

  if (opts.type === "fixed") filter.isFixed = true;
  else if (opts.type === "custom") filter.isFixed = false;

  if (opts.from || opts.to) {
    filter.date = {};
    if (opts.from) filter.date.$gte = opts.from;
    if (opts.to) filter.date.$lte = opts.to;
  }

  if (opts.q && opts.q.trim()) {
    filter.title = {
      $regex: opts.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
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

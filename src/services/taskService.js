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

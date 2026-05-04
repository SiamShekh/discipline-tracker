import mongoose from "mongoose";
import Task from "@/models/Task";
import Stats from "@/models/Stats";
import { addDays, toDateKey } from "@/lib/utils";

const STREAK_THRESHOLD = 7; // out of 10 (>= 70% completion)

/** Recomputes the discipline score & streak for a given user/date. */
export async function recomputeStatsForDate(userId, dateKey) {
  const tasks = await Task.find({ userId, date: dateKey })
    .select("isCompleted")
    .lean();
  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const score = total === 0 ? 0 : (completed / total) * 10;
  const rounded = Math.round(score * 10) / 10;

  // Compute streak: previous day's streak + 1 if today >= threshold, else 0.
  const prevKey = toDateKey(addDays(new Date(dateKey), -1));
  const prev = await Stats.findOne({ userId, date: prevKey }).lean();
  const prevStreak = prev?.streak || 0;
  const streak = rounded >= STREAK_THRESHOLD ? prevStreak + 1 : 0;

  const stats = await Stats.findOneAndUpdate(
    { userId, date: dateKey },
    { disciplineScore: rounded, completed, total, streak },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();

  // Cascade: any future days already saved may need streak recomputation.
  await cascadeStreak(userId, dateKey);

  return stats;
}

async function cascadeStreak(userId, fromDate) {
  let cursor = toDateKey(addDays(new Date(fromDate), 1));
  const today = toDateKey();
  while (cursor <= today) {
    const existing = await Stats.findOne({ userId, date: cursor }).lean();
    if (!existing) break;
    const prevKey = toDateKey(addDays(new Date(cursor), -1));
    const prev = await Stats.findOne({ userId, date: prevKey }).lean();
    const prevStreak = prev?.streak || 0;
    const streak =
      existing.disciplineScore >= STREAK_THRESHOLD ? prevStreak + 1 : 0;
    if (streak !== existing.streak) {
      await Stats.updateOne({ _id: existing._id }, { streak });
    }
    cursor = toDateKey(addDays(new Date(cursor), 1));
  }
}

export async function getTodayStats(userId) {
  const date = toDateKey();
  const stats =
    (await Stats.findOne({ userId, date }).lean()) ||
    (await recomputeStatsForDate(userId, date));
  return stats;
}

export async function getWeeklySummary(userId) {
  const today = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(toDateKey(addDays(today, -i)));

  const stats = await Stats.find({ userId, date: { $in: days } }).lean();
  const map = new Map(stats.map((s) => [s.date, s]));

  const series = days.map((d) => {
    const s = map.get(d);
    return {
      date: d,
      disciplineScore: s?.disciplineScore || 0,
      completed: s?.completed || 0,
      total: s?.total || 0,
      streak: s?.streak || 0,
    };
  });

  const scored = series.filter((s) => s.total > 0);
  const average =
    scored.length === 0
      ? 0
      : Math.round(
          (scored.reduce((a, b) => a + b.disciplineScore, 0) / scored.length) *
            10,
        ) / 10;

  const totalTasks = series.reduce((a, b) => a + b.total, 0);
  const completedTasks = series.reduce((a, b) => a + b.completed, 0);
  const missedTasks = totalTasks - completedTasks;

  // Most-missed task titles
  const missed = await Task.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $in: days },
        isCompleted: false,
      },
    },
    { $group: { _id: "$title", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  const currentStreak = series[series.length - 1]?.streak || 0;

  return {
    days: series,
    average,
    totalTasks,
    completedTasks,
    missedTasks,
    mostMissed: missed.map((m) => ({ title: m._id, count: m.count })),
    currentStreak,
  };
}

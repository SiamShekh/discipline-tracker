import { connectDB } from "@/lib/db";
import { requireAuth } from "@/middlewares/authMiddleware";
import { getTodayStats, getWeeklySummary } from "@/services/statsService";
import { ok } from "@/middlewares/errorHandler";

export async function today() {
  const auth = requireAuth();
  await connectDB();
  const stats = await getTodayStats(auth.id);
  return ok({ stats });
}

export async function weekly() {
  const auth = requireAuth();
  await connectDB();
  const summary = await getWeeklySummary(auth.id);
  return ok({ summary });
}

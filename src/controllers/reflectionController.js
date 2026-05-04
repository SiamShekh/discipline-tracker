import { connectDB } from "@/lib/db";
import { requireAuth } from "@/middlewares/authMiddleware";
import { reflectionSchema } from "@/lib/validators";
import { getReflection, upsertReflection } from "@/services/reflectionService";
import { ok } from "@/middlewares/errorHandler";

export async function get(req) {
  const auth = requireAuth();
  await connectDB();
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || undefined;
  const reflection = await getReflection(auth.id, date);
  return ok({ reflection });
}

export async function save(req) {
  const auth = requireAuth();
  await connectDB();
  const body = await req.json();
  const parsed = reflectionSchema.parse(body);
  const reflection = await upsertReflection(auth.id, parsed);
  return ok({ reflection });
}

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/middlewares/authMiddleware";
import { reflectionSchema } from "@/lib/validators";
import {
  getReflection,
  upsertReflection,
  searchReflections,
  deleteReflection,
} from "@/services/reflectionService";
import { ok, ApiError } from "@/middlewares/errorHandler";

export async function get(req) {
  const auth = requireAuth();
  await connectDB();
  const { searchParams } = new URL(req.url);

  const isPaginated =
    searchParams.has("page") ||
    searchParams.has("limit") ||
    searchParams.has("q") ||
    searchParams.has("from") ||
    searchParams.has("to");

  if (isPaginated) {
    const result = await searchReflections(auth.id, {
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
      q: searchParams.get("q"),
      from: searchParams.get("from"),
      to: searchParams.get("to"),
    });
    return ok(result);
  }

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

export async function remove(_req, { params }) {
  const auth = requireAuth();
  await connectDB();
  const r = await deleteReflection(auth.id, params.id);
  if (!r) throw new ApiError(404, "Reflection not found");
  return ok({ reflection: r });
}

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/middlewares/authMiddleware";
import { taskCreateSchema, taskUpdateSchema } from "@/lib/validators";
import {
  listTasksByDate,
  createTask,
  updateTask,
  deleteTask,
  searchTasks,
} from "@/services/taskService";
import { ok, created, ApiError } from "@/middlewares/errorHandler";

export async function list(req) {
  const auth = requireAuth();
  await connectDB();
  const { searchParams } = new URL(req.url);

  // If any pagination/filter param is present, return a paginated list.
  const isPaginated =
    searchParams.has("page") ||
    searchParams.has("limit") ||
    searchParams.has("status") ||
    searchParams.has("type") ||
    searchParams.has("q") ||
    searchParams.has("from") ||
    searchParams.has("to");

  if (isPaginated) {
    const result = await searchTasks(auth.id, {
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
      status: searchParams.get("status"),
      type: searchParams.get("type"),
      q: searchParams.get("q"),
      from: searchParams.get("from"),
      to: searchParams.get("to"),
    });
    return ok(result);
  }

  const date = searchParams.get("date") || undefined;
  const tasks = await listTasksByDate(auth.id, date);
  return ok({ tasks });
}

export async function create(req) {
  const auth = requireAuth();
  await connectDB();
  const body = await req.json();
  const parsed = taskCreateSchema.parse(body);
  const task = await createTask(auth.id, parsed);
  return created({ task });
}

export async function update(req, { params }) {
  const auth = requireAuth();
  await connectDB();
  const body = await req.json();
  const parsed = taskUpdateSchema.parse(body);
  const task = await updateTask(auth.id, params.id, parsed);
  if (!task) throw new ApiError(404, "Task not found");
  return ok({ task });
}

export async function remove(_req, { params }) {
  const auth = requireAuth();
  await connectDB();
  const task = await deleteTask(auth.id, params.id);
  if (!task) throw new ApiError(404, "Task not found");
  return ok({ task });
}

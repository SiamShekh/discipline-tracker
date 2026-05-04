import { handler } from "@/middlewares/errorHandler";
import { update, remove } from "@/controllers/taskController";

export const PATCH = handler(update);
export const DELETE = handler(remove);

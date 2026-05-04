import { handler } from "@/middlewares/errorHandler";
import { list, create } from "@/controllers/taskController";

export const GET = handler(list);
export const POST = handler(create);

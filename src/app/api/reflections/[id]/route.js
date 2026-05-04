import { handler } from "@/middlewares/errorHandler";
import { remove } from "@/controllers/reflectionController";

export const DELETE = handler(remove);

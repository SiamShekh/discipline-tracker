import { handler } from "@/middlewares/errorHandler";
import { get, save } from "@/controllers/reflectionController";

export const GET = handler(get);
export const POST = handler(save);

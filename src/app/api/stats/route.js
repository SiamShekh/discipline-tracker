import { handler } from "@/middlewares/errorHandler";
import { today } from "@/controllers/statsController";

export const GET = handler(today);

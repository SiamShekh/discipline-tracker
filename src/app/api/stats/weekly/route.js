import { handler } from "@/middlewares/errorHandler";
import { weekly } from "@/controllers/statsController";

export const GET = handler(weekly);

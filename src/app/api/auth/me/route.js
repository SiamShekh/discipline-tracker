import { handler } from "@/middlewares/errorHandler";
import { me } from "@/controllers/authController";

export const GET = handler(me);

import { handler } from "@/middlewares/errorHandler";
import { login } from "@/controllers/authController";

export const POST = handler(login);

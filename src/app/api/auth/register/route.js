import { handler } from "@/middlewares/errorHandler";
import { register } from "@/controllers/authController";

export const POST = handler(register);

import { handler } from "@/middlewares/errorHandler";
import { logout } from "@/controllers/authController";

export const POST = handler(logout);

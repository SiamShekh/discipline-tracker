import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { TOKEN_COOKIE } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validators";
import { registerUser, loginUser } from "@/services/authService";
import { ok, created } from "@/middlewares/errorHandler";
import { requireAuth } from "@/middlewares/authMiddleware";
import User from "@/models/User";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
};

export async function register(req) {
  await connectDB();
  const body = await req.json();
  const parsed = registerSchema.parse(body);
  const { token, user } = await registerUser(parsed);
  cookies().set(TOKEN_COOKIE, token, COOKIE_OPTS);
  return created({ user });
}

export async function login(req) {
  await connectDB();
  const body = await req.json();
  const parsed = loginSchema.parse(body);
  const { token, user } = await loginUser(parsed);
  cookies().set(TOKEN_COOKIE, token, COOKIE_OPTS);
  return ok({ user });
}

export async function logout() {
  cookies().set(TOKEN_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
  return ok({ message: "Logged out" });
}

export async function me() {
  const auth = requireAuth();
  await connectDB();
  const user = await User.findById(auth.id).lean();
  if (!user) return ok({ user: null });
  return ok({
    user: { id: user._id.toString(), name: user.name, email: user.email },
  });
}

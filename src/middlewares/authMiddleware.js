import { cookies } from "next/headers";
import { TOKEN_COOKIE, verifyToken } from "@/lib/auth";
import { ApiError } from "@/middlewares/errorHandler";

/** Extracts and verifies the user from the request cookie. */
export function requireAuth() {
  const token = cookies().get(TOKEN_COOKIE)?.value;
  if (!token) throw new ApiError(401, "Not authenticated");
  const payload = verifyToken(token);
  if (!payload?.id) throw new ApiError(401, "Invalid or expired token");
  return { id: payload.id, email: payload.email };
}

export function getOptionalUser() {
  const token = cookies().get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

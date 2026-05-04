import User from "@/models/User";
import { hashPassword, comparePassword, signToken } from "@/lib/auth";
import { ApiError } from "@/middlewares/errorHandler";

export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email }).lean();
  if (existing) throw new ApiError(409, "Email already registered");

  const hashed = await hashPassword(password);
  const user = await User.create({ name, email, password: hashed });
  const token = signToken({ id: user._id.toString(), email: user.email });
  return {
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email },
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new ApiError(401, "Invalid email or password");
  const ok = await comparePassword(password, user.password);
  if (!ok) throw new ApiError(401, "Invalid email or password");
  const token = signToken({ id: user._id.toString(), email: user.email });
  return {
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email },
  };
}

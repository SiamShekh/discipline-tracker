import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Sign up · Discipline Tracker" };
export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}

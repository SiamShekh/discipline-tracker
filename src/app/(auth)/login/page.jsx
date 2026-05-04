import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Log in · Discipline Tracker" };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <AuthForm mode="login" />;
}

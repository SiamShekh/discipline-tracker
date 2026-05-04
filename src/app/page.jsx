import Link from "next/link";
import { cookies } from "next/headers";

export default function Home() {
  const isAuthed = !!cookies().get("dt_token")?.value;
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-2xl text-center space-y-6 animate-fade-in">
        <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-secondary text-secondary-foreground">
          Discipline Tracker
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Two months. One mission.{" "}
          <span className="text-primary">Stay disciplined.</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Plan your day, mark tasks done, reflect each evening, and watch your
          discipline score climb. Built for students preparing for board exams.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          {isAuthed ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
              >
                Get started
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-accent transition"
              >
                Log in
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

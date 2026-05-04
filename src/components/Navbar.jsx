"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogOut, Target } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/todos", label: "Tasks" },
  { href: "/reflections", label: "Reflections" },
  { href: "/summary", label: "Summary" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, fetchMe, logout, loading } = useAuthStore();

  useEffect(() => {
    if (!user && loading) fetchMe();
  }, [user, loading, fetchMe]);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-semibold"
        >
          <Target className="h-5 w-5 text-primary" />
          <span>Discipline Tracker</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "px-3 py-2 text-sm rounded-md transition-colors",
                pathname.startsWith(l.href)
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user && (
            <>
              <span className="hidden sm:inline text-sm text-muted-foreground">
                {user.name}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Log out"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          )}
        </div>
      </div>

      <nav className="md:hidden border-t">
        <div className="container flex gap-1 py-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex-1 text-center px-3 py-2 text-sm rounded-md",
                pathname.startsWith(l.href)
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

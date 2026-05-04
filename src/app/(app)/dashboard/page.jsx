"use client";

import { useEffect, useMemo, useState } from "react";
import { Flame, ListChecks, Sparkles, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { TaskList } from "@/components/TaskList";
import { ReflectionForm } from "@/components/ReflectionForm";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/apiClient";
import { toDateKey } from "@/lib/utils";

export default function DashboardPage() {
  const today = useMemo(() => toDateKey(), []);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const refreshStats = async () => {
    try {
      const data = await api.todayStats();
      setStats(data.stats);
    } catch {
      // ignore
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    refreshStats();
  }, []);

  // Recompute when tasks change locally to keep UI snappy.
  useEffect(() => {
    refreshStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks.length, tasks.filter((t) => t.isCompleted).length]);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const completionPct = total === 0 ? 0 : Math.round((completed / total) * 100);
  const score = total === 0 ? 0 : Math.round((completed / total) * 100) / 10;

  const niceDate = new Date(today).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Today</h1>
        <p className="text-muted-foreground text-sm">{niceDate}</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<ListChecks className="h-4 w-4 text-primary" />}
          title="Tasks"
          value={`${completed}/${total}`}
          description="completed today"
        />
        <StatCard
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          title="Completion"
          value={`${completionPct}%`}
          description="of today's tasks"
          progress={completionPct}
        />
        <StatCard
          icon={<Sparkles className="h-4 w-4 text-primary" />}
          title="Discipline Score"
          value={score.toFixed(1)}
          description="out of 10"
          progress={score * 10}
        />
        <StatCard
          icon={<Flame className="h-4 w-4 text-orange-500" />}
          title="Current Streak"
          value={
            loadingStats ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              `${stats?.streak || 0} day${(stats?.streak || 0) === 1 ? "" : "s"}`
            )
          }
          description="≥ 70% completion"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today&apos;s Tasks</CardTitle>
            <CardDescription>
              Mark tasks as you complete them. Fixed tasks repeat each day.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TaskList date={today} onChange={setTasks} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Reflection</CardTitle>
            <CardDescription>
              A few minutes of honesty compound.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ReflectionForm date={today} />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function StatCard({ icon, title, value, description, progress }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardDescription className="font-medium">{title}</CardDescription>
          {icon}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {typeof progress === "number" && <ProgressBar value={progress} />}
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Flame, Target, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/apiClient";
import { toast } from "sonner";

export default function SummaryPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.weekly();
        setData(res.summary);
      } catch (e) {
        toast.error(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Weekly Summary
        </h1>
        <p className="text-muted-foreground text-sm">
          Trends and insights from the last 7 days.
        </p>
      </div>

      {loading || !data ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <SummaryCard
              icon={<TrendingUp className="h-4 w-4 text-primary" />}
              title="Average Score"
              value={data.average.toFixed(1)}
              description="discipline score (out of 10)"
            />
            <SummaryCard
              icon={<Target className="h-4 w-4 text-primary" />}
              title="Tasks Completed"
              value={`${data.completedTasks}/${data.totalTasks}`}
              description={`${data.missedTasks} missed`}
            />
            <SummaryCard
              icon={<Flame className="h-4 w-4 text-orange-500" />}
              title="Current Streak"
              value={`${data.currentStreak} day${
                data.currentStreak === 1 ? "" : "s"
              }`}
              description="consecutive ≥ 70% days"
            />
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Daily Trend</CardTitle>
              <CardDescription>
                Discipline score for each of the last 7 days.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.days.map((d) => {
                  const label = new Date(d.date).toLocaleDateString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  });
                  return (
                    <div key={d.date} className="flex items-center gap-4">
                      <span className="w-28 shrink-0 text-sm text-muted-foreground">
                        {label}
                      </span>
                      <div className="flex-1">
                        <ProgressBar value={d.disciplineScore * 10} />
                      </div>
                      <span className="w-24 text-right text-sm tabular-nums">
                        {d.disciplineScore.toFixed(1)} ·{" "}
                        <span className="text-muted-foreground">
                          {d.completed}/{d.total}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Most Missed Tasks</CardTitle>
              <CardDescription>
                Patterns help you address recurring weak spots.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.mostMissed.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No missed tasks this week. Excellent work!
                </p>
              ) : (
                <ul className="space-y-2">
                  {data.mostMissed.map((m) => (
                    <li
                      key={m.title}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <span className="text-sm">{m.title}</span>
                      <span className="text-xs text-muted-foreground">
                        missed {m.count}x
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function SummaryCard({ icon, title, value, description }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardDescription className="font-medium">{title}</CardDescription>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

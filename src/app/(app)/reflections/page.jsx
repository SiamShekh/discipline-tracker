"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Trash2, X, CalendarDays, Edit3 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/Pagination";
import { api } from "@/lib/apiClient";

const DEFAULT_FILTERS = { q: "", from: "", to: "" };

export default function ReflectionsPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [applied, setApplied] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.searchReflections({
        page,
        limit: 10,
        q: applied.q,
        from: applied.from,
        to: applied.to,
      });
      setData(res);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, applied]);

  useEffect(() => {
    load();
  }, [load]);

  const apply = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setApplied(DEFAULT_FILTERS);
    setPage(1);
  };

  const remove = async (r) => {
    if (!confirm("Delete this reflection?")) return;
    const prev = data.items;
    setData((d) => ({ ...d, items: d.items.filter((x) => x._id !== r._id) }));
    try {
      await api.deleteReflection(r._id);
      toast.success("Reflection deleted");
    } catch (e) {
      toast.error(e.message);
      setData((d) => ({ ...d, items: prev }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          All Reflections
        </h1>
        <p className="text-muted-foreground text-sm">
          Look back, find patterns, learn from yourself.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters</CardTitle>
          <CardDescription>Search content or filter by date.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={apply} className="grid gap-4 md:grid-cols-4">
            <div className="space-y-1.5 md:col-span-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={filters.q}
                  onChange={(e) =>
                    setFilters({ ...filters, q: e.target.value })
                  }
                  placeholder="Search wins, mistakes, lessons..."
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>From</Label>
              <Input
                type="date"
                value={filters.from}
                onChange={(e) =>
                  setFilters({ ...filters, from: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>To</Label>
              <Input
                type="date"
                value={filters.to}
                onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-2 md:col-span-4">
              <Button type="submit">Apply</Button>
              <Button type="button" variant="outline" onClick={reset}>
                <X className="h-4 w-4" />
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))
        ) : data.items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No reflections found. Head to the{" "}
              <Link href="/dashboard" className="text-primary hover:underline">
                dashboard
              </Link>{" "}
              to write today&apos;s.
            </CardContent>
          </Card>
        ) : (
          data.items.map((r) => (
            <ReflectionCard key={r._id} r={r} onDelete={remove} />
          ))
        )}
      </div>

      {data.pagination && (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          total={data.pagination.total}
          onChange={setPage}
        />
      )}
    </div>
  );
}

function ReflectionCard({ r, onDelete }) {
  const niceDate = new Date(r.date).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const isEmpty = !r.wentWell && !r.wentWrong && !r.lessons;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CalendarDays className="h-4 w-4 text-primary" />
            {niceDate}
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={`/dashboard?date=${r.date}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
              aria-label="Edit reflection"
            >
              <Edit3 className="h-4 w-4" />
            </Link>
            <button
              onClick={() => onDelete(r)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-accent"
              aria-label="Delete reflection"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        {isEmpty ? (
          <p className="text-sm text-muted-foreground sm:col-span-3">
            (Empty reflection)
          </p>
        ) : (
          <>
            <Section title="Went well" body={r.wentWell} tone="green" />
            <Section title="Went wrong" body={r.wentWrong} tone="red" />
            <Section title="Lessons" body={r.lessons} tone="blue" />
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Section({ title, body, tone }) {
  const dot = {
    green: "bg-emerald-500",
    red: "bg-rose-500",
    blue: "bg-sky-500",
  }[tone];
  return (
    <div className="space-y-1.5">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        {title}
      </p>
      <p className="text-sm whitespace-pre-wrap break-words min-h-[1.5rem]">
        {body || <span className="text-muted-foreground">—</span>}
      </p>
    </div>
  );
}

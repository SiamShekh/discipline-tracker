"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Trash2, Repeat, X } from "lucide-react";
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
import { cn } from "@/lib/utils";

const DEFAULT_FILTERS = {
  q: "",
  status: "all",
  type: "all",
  from: "",
  to: "",
};

export default function TodosPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.searchTasks({
        page,
        limit: 20,
        q: appliedFilters.q,
        status: appliedFilters.status === "all" ? "" : appliedFilters.status,
        type: appliedFilters.type === "all" ? "" : appliedFilters.type,
        from: appliedFilters.from,
        to: appliedFilters.to,
      });
      setData(res);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => {
    load();
  }, [load]);

  const apply = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters(filters);
  };

  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const toggle = async (task) => {
    const prev = data.items;
    setData((d) => ({
      ...d,
      items: d.items.map((t) =>
        t._id === task._id ? { ...t, isCompleted: !t.isCompleted } : t,
      ),
    }));
    try {
      await api.updateTask(task._id, { isCompleted: !task.isCompleted });
    } catch (e) {
      toast.error(e.message);
      setData((d) => ({ ...d, items: prev }));
    }
  };

  const remove = async (task) => {
    if (!confirm(`Delete "${task.title}"?`)) return;
    const prev = data.items;
    setData((d) => ({
      ...d,
      items: d.items.filter((t) => t._id !== task._id),
    }));
    try {
      await api.deleteTask(task._id);
      toast.success("Task deleted");
    } catch (e) {
      toast.error(e.message);
      setData((d) => ({ ...d, items: prev }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          All Tasks
        </h1>
        <p className="text-muted-foreground text-sm">
          Search, filter, and review every task you&apos;ve ever created.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters</CardTitle>
          <CardDescription>
            Combine filters to narrow your view.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={apply}
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
          >
            <div className="space-y-1.5 lg:col-span-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={filters.q}
                  onChange={(e) =>
                    setFilters({ ...filters, q: e.target.value })
                  }
                  placeholder="Search by title..."
                  className="pl-9"
                />
              </div>
            </div>

            <SelectField
              label="Status"
              value={filters.status}
              onChange={(v) => setFilters({ ...filters, status: v })}
              options={[
                { value: "all", label: "All" },
                { value: "pending", label: "Pending" },
                { value: "completed", label: "Completed" },
              ]}
            />

            <SelectField
              label="Type"
              value={filters.type}
              onChange={(v) => setFilters({ ...filters, type: v })}
              options={[
                { value: "all", label: "All" },
                { value: "fixed", label: "Daily / Fixed" },
                { value: "custom", label: "Custom" },
              ]}
            />

            <div className="grid grid-cols-2 gap-2 lg:col-span-1">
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
                  onChange={(e) =>
                    setFilters({ ...filters, to: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex items-end gap-2 lg:col-span-5">
              <Button type="submit">Apply</Button>
              <Button type="button" variant="outline" onClick={reset}>
                <X className="h-4 w-4" />
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Results</CardTitle>
          <CardDescription>
            {data.pagination
              ? `${data.pagination.total} task${data.pagination.total === 1 ? "" : "s"} match your filters`
              : "Loading..."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))
          ) : data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              No tasks match these filters.
            </p>
          ) : (
            data.items.map((task) => (
              <div
                key={task._id}
                className={cn(
                  "group flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-accent/50",
                  task.isCompleted && "bg-accent/30",
                )}
              >
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => toggle(task)}
                  className="h-4 w-4 rounded accent-primary cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-sm break-words",
                      task.isCompleted && "line-through text-muted-foreground",
                    )}
                  >
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(task.date).toLocaleDateString(undefined, {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                {task.isFixed && (
                  <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                    <Repeat className="h-3.5 w-3.5" /> daily
                  </span>
                )}
                <button
                  onClick={() => remove(task)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                  aria-label="Delete task"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}

          {data.pagination && (
            <div className="pt-2">
              <Pagination
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                total={data.pagination.total}
                onChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

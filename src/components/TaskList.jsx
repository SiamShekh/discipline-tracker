"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { TaskItem } from "@/components/TaskItem";
import { api } from "@/lib/apiClient";

export function TaskList({ date, onChange }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [isFixed, setIsFixed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.listTasks(date);
      setTasks(data.tasks);
      onChange?.(data.tasks);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const add = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return toast.error("Task title required");
    setSubmitting(true);
    try {
      const data = await api.createTask({ title: trimmed, date, isFixed });
      const next = [...tasks, data.task];
      setTasks(next);
      onChange?.(next);
      setTitle("");
      setIsFixed(false);
      toast.success("Task added");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggle = async (task) => {
    // Optimistic
    const updated = tasks.map((t) =>
      t._id === task._id ? { ...t, isCompleted: !t.isCompleted } : t,
    );
    setTasks(updated);
    onChange?.(updated);
    try {
      await api.updateTask(task._id, { isCompleted: !task.isCompleted });
    } catch (e) {
      toast.error(e.message);
      setTasks(tasks); // revert
      onChange?.(tasks);
    }
  };

  const remove = async (task) => {
    const prev = tasks;
    const next = tasks.filter((t) => t._id !== task._id);
    setTasks(next);
    onChange?.(next);
    try {
      await api.deleteTask(task._id);
      toast.success("Task deleted");
    } catch (e) {
      toast.error(e.message);
      setTasks(prev);
      onChange?.(prev);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="Add a task (e.g. Solve 20 math problems)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
          <Button type="submit" disabled={submitting} aria-label="Add task">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <Label className="flex items-center gap-2 text-xs text-muted-foreground select-none cursor-pointer">
          <input
            type="checkbox"
            checked={isFixed}
            onChange={(e) => setIsFixed(e.target.checked)}
            className="h-3.5 w-3.5 accent-primary"
          />
          Repeat daily (fixed task)
        </Label>
      </form>

      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))
        ) : tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No tasks yet. Add your first one above.
          </p>
        ) : (
          tasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onToggle={toggle}
              onDelete={remove}
            />
          ))
        )}
      </div>
    </div>
  );
}

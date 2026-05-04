"use client";

import { Trash2, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";

export function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-accent/50",
        task.isCompleted && "bg-accent/30",
      )}
    >
      <input
        type="checkbox"
        checked={task.isCompleted}
        onChange={() => onToggle(task)}
        className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
        aria-label={`Mark "${task.title}" as ${task.isCompleted ? "incomplete" : "complete"}`}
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
      </div>
      {task.isFixed && (
        <span
          title="Fixed daily task"
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <Repeat className="h-3.5 w-3.5" />
          daily
        </span>
      )}
      <button
        onClick={() => onDelete(task)}
        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
        aria-label="Delete task"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

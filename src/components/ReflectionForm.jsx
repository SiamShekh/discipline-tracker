"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Textarea, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/apiClient";

export function ReflectionForm({ date }) {
  const [form, setForm] = useState({
    wentWell: "",
    wentWrong: "",
    lessons: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const data = await api.getReflection(date);
        if (!active) return;
        if (data.reflection) {
          setForm({
            wentWell: data.reflection.wentWell || "",
            wentWrong: data.reflection.wentWrong || "",
            lessons: data.reflection.lessons || "",
          });
        } else {
          setForm({ wentWell: "", wentWrong: "", lessons: "" });
        }
      } catch (e) {
        toast.error(e.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [date]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.saveReflection({ ...form, date });
      toast.success("Reflection saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field
        label="What went well?"
        value={form.wentWell}
        onChange={(v) => setForm((f) => ({ ...f, wentWell: v }))}
        placeholder="Wins, focused work, small victories..."
      />
      <Field
        label="What went wrong?"
        value={form.wentWrong}
        onChange={(v) => setForm((f) => ({ ...f, wentWrong: v }))}
        placeholder="Distractions, missed tasks, slip-ups..."
      />
      <Field
        label="Lessons learned"
        value={form.lessons}
        onChange={(v) => setForm((f) => ({ ...f, lessons: v }))}
        placeholder="What will you do differently tomorrow?"
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save reflection"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ListOrdered, Plus, Trash2 } from "lucide-react";
import type { PriorityItem } from "@/lib/types";

export function PrioritiesPanel({
  priorities,
  highlight,
  onReplace,
}: {
  priorities: PriorityItem[];
  highlight: boolean;
  onReplace: (
    next: Array<{ id?: string; title: string; description?: string; status?: "pending" | "active" | "done" }>
  ) => Promise<void>;
}) {
  const [newTitle, setNewTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTitle.trim();
    if (!cleaned) return;
    setSaving(true);
    try {
      await onReplace([
        ...priorities.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          status: (p.status as "pending" | "active" | "done") || "active",
        })),
        { title: cleaned, description: "", status: "active" },
      ]);
      setNewTitle("");
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= priorities.length) return;
    const copy = [...priorities];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await onReplace(
      copy.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        status: (p.status as "pending" | "active" | "done") || "active",
      }))
    );
  };

  const remove = async (id: string) => {
    await onReplace(
      priorities
        .filter((p) => p.id !== id)
        .map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          status: (p.status as "pending" | "active" | "done") || "active",
        }))
    );
  };

  return (
    <section
      aria-labelledby="priorities-heading"
      className={`rounded-2xl border p-4 transition-colors ${
        highlight
          ? "border-sky-500/60 bg-sky-950/20"
          : "border-zinc-800/90 bg-zinc-900/65"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="priorities-heading"
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-200"
        >
          <ListOrdered className="h-4 w-4 text-sky-400" aria-hidden="true" />
          Mission Priorities
        </h2>
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
          {priorities.length}
        </span>
      </div>

      {priorities.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-zinc-800 px-3 py-4 text-center text-xs text-zinc-500">
          No priorities yet. Add one below or tell VoiceTower Commander.
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {priorities.map((p, idx) => (
            <li
              key={p.id}
              className="flex items-start gap-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/65 px-3 py-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-zinc-800 font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words text-xs font-medium text-zinc-100">
                  {p.title}
                </p>
                {p.description ? (
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">
                    {p.description}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  aria-label={`Move "${p.title}" up`}
                  className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === priorities.length - 1}
                  onClick={() => move(idx, 1)}
                  aria-label={`Move "${p.title}" down`}
                  className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(p.id)}
                  aria-label={`Remove "${p.title}"`}
                  className="rounded p-1 text-zinc-500 transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={handleAdd} className="mt-3 flex items-center gap-2">
        <label htmlFor="new-priority-input" className="sr-only">
          Add mission priority
        </label>
        <input
          id="new-priority-input"
          name="priority_title"
          type="text"
          autoComplete="off"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add priority…"
          className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:border-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        />
        <button
          type="submit"
          disabled={saving || !newTitle.trim()}
          aria-label="Add priority"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:bg-zinc-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

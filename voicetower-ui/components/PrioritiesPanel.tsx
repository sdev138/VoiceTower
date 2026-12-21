"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ListOrdered, Loader2, Plus, Trash2, Undo2 } from "lucide-react";
import type { PriorityItem } from "@/lib/types";
import { formatCount } from "@/lib/format";

type PriorityPayload = {
  id?: string;
  title: string;
  description?: string;
  status?: "pending" | "active" | "done";
};

function toPayload(list: PriorityItem[]): PriorityPayload[] {
  return list.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    status: (p.status as "pending" | "active" | "done") || "active",
  }));
}

export function PrioritiesPanel({
  priorities,
  highlight,
  onReplace,
}: {
  priorities: PriorityItem[];
  highlight: boolean;
  onReplace: (next: PriorityPayload[]) => Promise<void>;
}) {
  const [newTitle, setNewTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingUndo, setPendingUndo] = useState<{
    item: PriorityItem;
    index: number;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const undoTimerRef = useRef<number | null>(null);

  const clearUndoTimer = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
        undoTimerRef.current = null;
      }
    };
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const cleaned = newTitle.trim();
    if (!cleaned) {
      setAddError("Enter a priority title before adding.");
      inputRef.current?.focus();
      return;
    }
    clearUndoTimer();
    setPendingUndo(null);
    setAddError(null);
    setActionError(null);
    setSaving(true);
    try {
      await onReplace([
        ...toPayload(priorities),
        { title: cleaned, description: "", status: "active" },
      ]);
      setNewTitle("");
    } catch (err) {
      setAddError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to add priority. Try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= priorities.length) return;
    clearUndoTimer();
    setPendingUndo(null);
    setActionError(null);
    const copy = [...priorities];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    try {
      await onReplace(toPayload(copy));
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to reorder priorities. Try again."
      );
    }
  };

  const remove = async (item: PriorityItem, idx: number) => {
    clearUndoTimer();
    setActionError(null);
    setPendingUndo({ item, index: idx });
    undoTimerRef.current = window.setTimeout(() => {
      setPendingUndo(null);
      undoTimerRef.current = null;
    }, 6000);
    try {
      await onReplace(toPayload(priorities.filter((p) => p.id !== item.id)));
    } catch (err) {
      clearUndoTimer();
      setPendingUndo(null);
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to remove priority. Try again."
      );
    }
  };

  const handleUndo = async () => {
    if (!pendingUndo) return;
    clearUndoTimer();
    const { item, index } = pendingUndo;
    setPendingUndo(null);
    setActionError(null);
    const baseList = priorities.filter((p) => p.id !== item.id);
    const restored = [...baseList];
    restored.splice(Math.min(index, baseList.length), 0, item);
    try {
      await onReplace(toPayload(restored));
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to restore priority. Try again."
      );
    }
  };

  return (
    <section
      aria-labelledby="priorities-heading"
      className={`vt-panel rounded-2xl p-4 transition-colors ${
        highlight
          ? "border-sky-400/55 bg-sky-950/25 ring-1 ring-sky-400/20"
          : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="priorities-heading"
          className="flex items-center gap-2 font-display text-sm font-semibold tracking-[-0.02em] text-slate-50"
        >
          <ListOrdered className="h-4 w-4 text-sky-400" aria-hidden="true" />
          Mission Priorities
        </h2>
        <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
          {formatCount(priorities.length)}
        </span>
      </div>

      {actionError ? (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-200"
        >
          {actionError}
        </p>
      ) : null}

      {pendingUndo ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-sky-400/25 bg-sky-500/10 px-3 py-2 text-[11px] text-sky-100"
        >
          <span className="min-w-0 truncate">Removed {pendingUndo.item.title}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-1 text-[11px] font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Undo2 className="h-3 w-3" aria-hidden="true" />
            Undo
          </button>
        </div>
      ) : null}

      {priorities.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-white/[0.1] px-3 py-4 text-center text-xs text-slate-500">
          No priorities yet. Add one below or tell <span translate="no">VoiceTower</span>{" "}
          Commander.
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {priorities.map((p, idx) => (
            <li
              key={p.id}
              className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#080B12]/70 px-3 py-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.06] font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words text-xs font-medium text-slate-100">
                  {p.title}
                </p>
                {p.description ? (
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                    {p.description}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  aria-label={`Move ${p.title} up`}
                  className="rounded p-1 text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === priorities.length - 1}
                  onClick={() => move(idx, 1)}
                  aria-label={`Move ${p.title} down`}
                  className="rounded p-1 text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(p, idx)}
                  aria-label={`Remove ${p.title}`}
                  className="rounded p-1 text-slate-500 transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={handleAdd} className="mt-3">
        <div className="flex items-center gap-2">
          <label htmlFor="new-priority-input" className="sr-only">
            Add mission priority
          </label>
          <input
            ref={inputRef}
            id="new-priority-input"
            name="priority_title"
            type="text"
            autoComplete="off"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (addError) setAddError(null);
            }}
            placeholder="Add priority…"
            aria-invalid={addError ? true : undefined}
            aria-describedby={addError ? "new-priority-error" : undefined}
            className="min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-[#080B12] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/35"
          />
          <button
            type="submit"
            disabled={saving}
            aria-label="Add priority"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-[#121824] text-slate-200 transition-colors hover:bg-[#171f2f] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {saving ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
        {addError ? (
          <p
            id="new-priority-error"
            role="alert"
            className="mt-1.5 text-[11px] text-rose-300"
          >
            {addError}
          </p>
        ) : null}
      </form>
    </section>
  );
}

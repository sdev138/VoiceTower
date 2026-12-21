"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Loader2, Send, X } from "lucide-react";
import type { AgentSummary } from "@/lib/types";

export function RedirectModal({
  agent,
  open,
  onClose,
  onSubmit,
}: {
  agent: AgentSummary | null;
  open: boolean;
  onClose: () => void;
  onSubmit: (agentId: string, instruction: string) => Promise<void>;
}) {
  const [instruction, setInstruction] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, saving]);

  if (!open || !agent) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (trimmed.length < 3) {
      setError("Enter a clear directive (at least 3 characters).");
      textareaRef.current?.focus();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(agent.id, trimmed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send directive.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="redirect-modal-title"
      aria-describedby="redirect-modal-desc"
      onClick={(e) => {
        if (!saving && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="vt-panel my-auto w-full max-w-lg rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="redirect-modal-title"
              className="font-display text-base font-semibold tracking-[-0.02em] text-slate-50"
            >
              Redirect {agent.name}
            </h2>
            <p className="mt-1 truncate text-xs text-slate-400">{agent.role}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close redirect modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="redirect-instruction"
              className="block text-xs font-medium uppercase tracking-wider text-slate-300"
            >
              New Directive
            </label>
            <textarea
              ref={textareaRef}
              id="redirect-instruction"
              name="directive"
              rows={4}
              autoComplete="off"
              value={instruction}
              onChange={(e) => {
                setInstruction(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Refocus on the authentication threat model and update MEMORY.md…"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "redirect-instruction-error" : "redirect-modal-desc"}
              className={`mt-2 w-full rounded-xl border bg-[#080B12]/90 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                error
                  ? "border-rose-400/60 focus-visible:border-rose-400 focus-visible:ring-rose-400/35"
                  : "border-white/[0.1] focus-visible:border-sky-400/70 focus-visible:ring-sky-400/35"
              }`}
            />
            {error ? (
              <p
                id="redirect-instruction-error"
                role="alert"
                className="mt-1.5 text-xs text-rose-300"
              >
                {error}
              </p>
            ) : null}
            <p id="redirect-modal-desc" className="mt-1.5 text-xs text-slate-500">
              Clears any drift flag and immediately logs to{" "}
              <span translate="no" className="font-mono text-slate-400">
                MEMORY.md
              </span>{" "}
              and{" "}
              <span translate="no" className="font-mono text-slate-400">
                CHANGELOG.md
              </span>
              .
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              {saving ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {saving ? "Sending…" : "Send Directive"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, busy]);

  if (!open) return null;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md overscroll-contain"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="vt-panel my-auto w-full max-w-md rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/15 text-rose-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="confirm-dialog-title"
              className="font-display text-base font-semibold tracking-[-0.02em] text-slate-50"
            >
              {title}
            </h2>
            <p
              id="confirm-dialog-desc"
              className="mt-1.5 text-sm leading-relaxed text-slate-400"
            >
              {description}
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-400 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            {busy ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}
            {busy ? "Processing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

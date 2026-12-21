"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Cpu,
  Loader2,
  Mic,
  Radio,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const PRESETS = [
  {
    label: "SaaS Security Audit",
    agents: 3,
    task: "Conduct a production security readiness audit for a multi-tenant B2B SaaS platform covering authentication, RBAC boundaries, secrets rotation, and incident response runbooks.",
  },
  {
    label: "Billing Service Design",
    agents: 4,
    task: "Architect a real-time usage-based billing service with idempotent webhook ingestion, tiered pricing rules, reconciliation jobs, and SLA monitoring dashboards.",
  },
  {
    label: "AI Product Launch",
    agents: 3,
    task: "Build an AI developer tool launch plan including positioning, technical onboarding docs, developer benchmark evaluation plan, and launch-day checklist.",
  },
];

export function MissionLauncher({
  onLaunch,
  isModal = false,
  onClose,
}: {
  onLaunch: (task: string, agentCount: number) => Promise<void>;
  isModal?: boolean;
  onClose?: () => void;
}) {
  const [task, setTask] = useState("");
  const [agentCount, setAgentCount] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isModal || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModal, onClose, submitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = task.trim();
    if (cleaned.length < 10) {
      setFieldError("Describe the mission objective in at least 10 characters.");
      setSubmitError(null);
      textareaRef.current?.focus();
      return;
    }
    setSubmitting(true);
    setFieldError(null);
    setSubmitError(null);
    try {
      await onLaunch(cleaned, agentCount);
      onClose?.();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to deploy agent fleet.");
    } finally {
      setSubmitting(false);
    }
  };

  const headingClass =
    "mt-4 font-display text-balance text-2xl font-semibold tracking-[-0.025em] text-slate-50 sm:text-3xl";

  const formCard = (
    <div
      className={`vt-panel relative w-full max-w-2xl overflow-hidden rounded-2xl p-6 sm:p-7 ${
        isModal ? "my-auto" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/50 to-transparent"
      />

      {isModal && onClose ? (
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close new mission dialog"
          className="absolute right-5 top-5 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      <div className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          <Radio className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            <span translate="no">VoiceTower</span> Mission Launcher
          </span>
        </div>
        {isModal ? (
          <h2 id="launcher-heading" className={headingClass}>
            Deploy a New Agent Fleet
          </h2>
        ) : (
          <h1 id="launcher-heading" className={headingClass}>
            Command &amp; Audit Autonomous AI Agents
          </h1>
        )}
        <p
          id="launcher-description"
          className="mt-2 text-pretty text-sm leading-relaxed text-slate-400"
        >
          Assign a mission to <span translate="no">DeepSeek V4.1 Flash</span> agents. Every 60
          seconds, NVIDIA <span translate="no">Nemotron 3.5 Decision 8B</span> scores each agent
          from <span className="font-mono text-slate-200 tabular-nums">0.00</span> to{" "}
          <span className="font-mono text-slate-200 tabular-nums">1.00</span> on task
          alignment—steer the entire fleet live with your{" "}
          <span translate="no">ElevenLabs</span> voice commander.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="mission-task"
            className="block text-xs font-medium uppercase tracking-wider text-slate-300"
          >
            Mission Objective
          </label>
          <textarea
            ref={textareaRef}
            id="mission-task"
            name="task"
            rows={4}
            autoComplete="off"
            value={task}
            onChange={(e) => {
              setTask(e.target.value);
              if (fieldError) setFieldError(null);
            }}
            placeholder="Design a multi-tenant authentication service with threat model, rollout plan, and monitoring alerts…"
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? "mission-task-error" : undefined}
            className={`mt-2 w-full rounded-xl border bg-[#080B12]/90 px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 ${
              fieldError
                ? "border-rose-400/60 focus-visible:border-rose-400 focus-visible:ring-rose-400/35"
                : "border-white/[0.1] focus-visible:border-sky-400/70 focus-visible:ring-sky-400/35"
            }`}
          />
          {fieldError ? (
            <p id="mission-task-error" role="alert" className="mt-1.5 text-xs text-rose-300">
              {fieldError}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Presets:
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setTask(preset.task);
                  setAgentCount(preset.agents);
                  setFieldError(null);
                  setSubmitError(null);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <span>{preset.label}</span>
                <span className="rounded-md border border-white/[0.08] bg-[#080B12]/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
                  {preset.agents} agents
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="agent-count-input"
              className="text-xs font-medium uppercase tracking-wider text-slate-300"
            >
              Total AI Agents
            </label>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {agentCount} {agentCount === 1 ? "agent" : "agents"} selected
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2.5 sm:gap-3">
            <div
              role="group"
              aria-label="Select agent count"
              className="grid min-w-0 flex-1 grid-cols-8 gap-1 rounded-xl border border-white/[0.08] bg-[#080B12]/80 p-1 sm:inline-flex sm:flex-none sm:items-center"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                const active = agentCount === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAgentCount(n)}
                    aria-pressed={active}
                    className={`h-8 min-w-0 rounded-lg border font-mono text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:w-9 ${
                      active
                        ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                        : "border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
            <input
              id="agent-count-input"
              name="agent_count"
              type="number"
              inputMode="numeric"
              autoComplete="off"
              min={1}
              max={8}
              value={agentCount}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed)) {
                  setAgentCount(Math.max(1, Math.min(8, parsed)));
                }
              }}
              aria-label="Exact number of AI agents"
              className="ml-auto h-9 w-16 shrink-0 rounded-lg border border-white/[0.08] bg-[#080B12] px-2.5 text-center font-mono text-sm text-slate-100 tabular-nums focus-visible:border-sky-400/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/35"
            />
          </div>
        </div>

        {submitError ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
          >
            {submitError}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            <span translate="no" className="inline-flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              DeepSeek V4.1
            </span>
            <span translate="no" className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Nemotron 3.5 Decision 8B
            </span>
            <span translate="no" className="inline-flex items-center gap-1">
              <Mic className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              ElevenLabs
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            {submitting ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Deploying…
              </>
            ) : (
              <>
                Deploy Agent Fleet
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md overscroll-contain"
        role="dialog"
        aria-modal="true"
        aria-labelledby="launcher-heading"
        aria-describedby="launcher-description"
        onClick={(e) => {
          if (!submitting && e.target === e.currentTarget) onClose?.();
        }}
      >
        {formCard}
      </div>
    );
  }

  return (
    <main
      id="main-content"
      className="vt-canvas flex min-h-screen flex-col items-center justify-center px-4 py-12"
    >
      {formCard}
    </main>
  );
}

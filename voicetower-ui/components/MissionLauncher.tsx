"use client";

import { useState } from "react";
import { ArrowRight, Cpu, Mic, Radio, ShieldCheck, Sparkles, X } from "lucide-react";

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
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = task.trim();
    if (cleaned.length < 10) {
      setError("Describe the mission objective in at least 10 characters.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onLaunch(cleaned, agentCount);
      onClose?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to deploy agent fleet.");
    } finally {
      setSubmitting(false);
    }
  };

  const formCard = (
    <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-7 shadow-2xl backdrop-blur-xl">
      {isModal && onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close new mission dialog"
          className="absolute right-5 top-5 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      <div className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          <Radio className="h-3.5 w-3.5" aria-hidden="true" />
          VoiceTower Mission Launcher
        </div>
        <h1 className="mt-4 text-balance text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
          {isModal ? "Deploy a New Agent Fleet" : "Command & Audit Autonomous AI Agents"}
        </h1>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-zinc-400">
          Assign a mission to DeepSeek V4.1 Flash agents. Every 60 seconds, NVIDIA Nemotron 3.5 Decision 8B scores each agent from <span className="font-mono text-zinc-200 tabular-nums">0.00</span> to <span className="font-mono text-zinc-200 tabular-nums">1.00</span> on task alignment—steer the entire fleet live with your ElevenLabs voice commander.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="mission-task"
            className="block text-xs font-medium uppercase tracking-wider text-zinc-300"
          >
            Mission Objective
          </label>
          <textarea
            id="mission-task"
            name="task"
            rows={4}
            autoComplete="off"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Design a multi-tenant authentication service with threat model, rollout plan, and monitoring alerts…"
            className="mt-2 w-full rounded-xl border border-zinc-700/90 bg-zinc-950/90 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 transition-colors focus-visible:border-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500">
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
                  setError(null);
                }}
                className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-sky-500/40 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="agent-count-input"
              className="text-xs font-medium uppercase tracking-wider text-zinc-300"
            >
              Total AI Agents
            </label>
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {agentCount} {agentCount === 1 ? "agent" : "agents"} selected
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const active = agentCount === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setAgentCount(n)}
                  aria-pressed={active}
                  className={`h-9 w-10 rounded-lg border font-mono text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? "border-sky-500/60 bg-sky-500/20 text-sky-200"
                      : "border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <input
              id="agent-count-input"
              name="agent_count"
              type="number"
              inputMode="numeric"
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
              className="ml-auto h-9 w-16 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-center font-mono text-sm text-zinc-100 tabular-nums focus-visible:border-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
            />
          </div>
        </div>

        {error ? (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              DeepSeek V4.1 1017
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              Nemotron 3.5 Decision 8B
            </span>
            <span className="inline-flex items-center gap-1">
              <Mic className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              ElevenLabs Voice
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            {submitting ? "Deploying…" : "Deploy Agent Fleet"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overscroll-contain"
        role="dialog"
        aria-modal="true"
      >
        {formCard}
      </div>
    );
  }

  return (
    <main
      id="main-content"
      className="min-h-screen bg-zinc-950 vt-grid-bg flex flex-col items-center justify-center px-4 py-12"
    >
      {formCard}
    </main>
  );
}

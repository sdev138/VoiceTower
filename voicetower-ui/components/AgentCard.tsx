"use client";

import {
  AlertTriangle,
  Eye,
  Pause,
  Play,
  Send,
  Zap,
} from "lucide-react";
import type { AgentSummary } from "@/lib/types";
import { formatCount, formatScore } from "@/lib/format";
import { ScoreSparkline, getScoreTone } from "./ScoreSparkline";

function statusBadgeClasses(status: string): {
  label: string;
  cls: string;
  dot: string;
  edge: string;
} {
  switch (status) {
    case "working":
      return {
        label: "Working",
        cls: "border-emerald-400/25 bg-emerald-500/10 text-emerald-300",
        dot: "bg-emerald-400",
        edge: "bg-emerald-400",
      };
    case "drifting":
      return {
        label: "Drifting",
        cls: "border-rose-400/35 bg-rose-500/15 text-rose-300",
        dot: "bg-rose-400",
        edge: "bg-rose-400",
      };
    case "paused":
      return {
        label: "Paused",
        cls: "border-amber-400/25 bg-amber-500/10 text-amber-300",
        dot: "bg-amber-400",
        edge: "bg-amber-400",
      };
    case "stopped":
      return {
        label: "Stopped",
        cls: "border-white/[0.08] bg-white/[0.04] text-slate-400",
        dot: "bg-slate-500",
        edge: "bg-slate-600",
      };
    default:
      return {
        label: status,
        cls: "border-sky-400/25 bg-sky-500/10 text-sky-300",
        dot: "bg-sky-400",
        edge: "bg-sky-400",
      };
  }
}

function formatDriftReason(reason: string | null): string {
  if (!reason) return "Unscored";
  return reason.replaceAll("_", " ");
}

export function AgentCard({
  agent,
  selected,
  driftThreshold,
  onInspect,
  onRedirect,
  onTogglePause,
  onSimulateDrift,
}: {
  agent: AgentSummary;
  selected: boolean;
  driftThreshold?: number;
  onInspect: () => void;
  onRedirect: () => void;
  onTogglePause: () => void;
  onSimulateDrift: () => void;
}) {
  const badge = statusBadgeClasses(agent.status);
  const scoreTone = getScoreTone(agent.latest_score);
  const isPaused = agent.status === "paused";
  const isStopped = agent.status === "stopped";
  const isDrifting = agent.status === "drifting";

  return (
    <article
      className={`vt-panel group relative flex flex-col overflow-hidden rounded-2xl p-4 transition-[border-color,background-color] ${
        selected
          ? "border-sky-400/55! bg-[#0F1521]! ring-1! ring-sky-400/25"
          : isDrifting
            ? "border-rose-400/40! bg-[#140B11]/90! hover:border-rose-400/60!"
            : "hover:border-white/[0.14]!"
      }`}
    >
      <span
        className={`absolute inset-y-3 left-0 w-0.5 rounded-full ${badge.edge}`}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/[0.06] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 tabular-nums">
              #{agent.index_num}
            </span>
            <h3 className="truncate font-display text-[15px] font-semibold tracking-[-0.015em] text-slate-50">
              {agent.name}
            </h3>
          </div>
          <p className="mt-1 truncate text-xs text-slate-400">{agent.role}</p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.cls}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
          {badge.label}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#070A10]/85 px-3.5 py-2.5">
        <div className="min-w-0">
          <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
            LDM Alignment
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`font-display text-2xl font-semibold leading-none tabular-nums ${scoreTone.text}`}
            >
              {formatScore(agent.latest_score)}
            </span>
            <span className="truncate text-[11px] capitalize text-slate-400">
              {formatDriftReason(agent.latest_drift_reason)}
            </span>
          </div>
        </div>
        <ScoreSparkline scores={agent.score_history} threshold={driftThreshold} />
      </div>

      <div className="mt-3.5 min-w-0 flex-1 space-y-2.5">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Current Action · Step {formatCount(agent.step_count)}
          </span>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-200">
            {agent.current_action}
          </p>
        </div>

        {agent.latest_changelog_line ? (
          <div className="flex min-w-0 items-baseline gap-2 border-l border-white/[0.08] pl-2.5">
            <span
              translate="no"
              className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-slate-500"
            >
              CHANGELOG.md
            </span>
            <p className="min-w-0 truncate font-mono text-[11px] text-slate-400">
              {agent.latest_changelog_line.replaceAll("**", "")}
            </p>
          </div>
        ) : null}

        {agent.drift_injected ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300">
            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
            Drift scenario active — run audit to score
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onInspect}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#121824] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/[0.18] hover:bg-[#161d2b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Inspect
          </button>

          <button
            type="button"
            onClick={onRedirect}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.06] bg-transparent px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/30 hover:bg-sky-500/10 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Redirect
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {!isStopped ? (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? `Resume ${agent.name}` : `Pause ${agent.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#080B12] text-slate-300 transition-colors hover:border-white/[0.16] hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          ) : null}

          {!isStopped ? (
            <button
              type="button"
              onClick={onSimulateDrift}
              aria-label={`Simulate drift on ${agent.name}`}
              aria-pressed={agent.drift_injected}
              title="Inject an off-task diversion to demo LDM drift detection"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                agent.drift_injected
                  ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                  : "border-white/[0.08] bg-[#080B12] text-slate-400 hover:border-amber-400/30 hover:text-amber-300"
              }`}
            >
              <Zap className="h-3 w-3" aria-hidden="true" />
              Drift
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

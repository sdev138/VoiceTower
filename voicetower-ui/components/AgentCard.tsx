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
import { ScoreSparkline, getScoreTone } from "./ScoreSparkline";

function statusBadgeClasses(status: string): { label: string; cls: string; dot: string } {
  switch (status) {
    case "working":
      return {
        label: "Working",
        cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
        dot: "bg-emerald-400",
      };
    case "drifting":
      return {
        label: "Drifting",
        cls: "border-rose-500/40 bg-rose-500/15 text-rose-300",
        dot: "bg-rose-400",
      };
    case "paused":
      return {
        label: "Paused",
        cls: "border-amber-500/30 bg-amber-500/10 text-amber-300",
        dot: "bg-amber-400",
      };
    case "stopped":
      return {
        label: "Stopped",
        cls: "border-zinc-700 bg-zinc-800/80 text-zinc-400",
        dot: "bg-zinc-500",
      };
    default:
      return {
        label: status,
        cls: "border-sky-500/30 bg-sky-500/10 text-sky-300",
        dot: "bg-sky-400",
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
  onInspect,
  onRedirect,
  onTogglePause,
  onSimulateDrift,
}: {
  agent: AgentSummary;
  selected: boolean;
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
      className={`group flex flex-col rounded-2xl border p-4 transition-colors ${
        selected
          ? "border-sky-500/60 bg-zinc-900/95 ring-1 ring-sky-500/25"
          : isDrifting
            ? "border-rose-500/45 bg-rose-950/15 hover:border-rose-500/70"
            : "border-zinc-800/90 bg-zinc-900/65 hover:border-zinc-700"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-300 tabular-nums">
              #{agent.index_num}
            </span>
            <h3 className="truncate text-sm font-semibold text-zinc-100">
              {agent.name}
            </h3>
          </div>
          <p className="mt-1 truncate text-xs text-zinc-400">{agent.role}</p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.cls}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
          {badge.label}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-3 py-2.5">
        <div>
          <span className="block text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            LDM Alignment
          </span>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl font-semibold leading-none tabular-nums ${scoreTone.text}`}
            >
              {agent.latest_score !== null ? agent.latest_score.toFixed(2) : "—"}
            </span>
            <span className="text-[11px] capitalize text-zinc-400">
              {formatDriftReason(agent.latest_drift_reason)}
            </span>
          </div>
        </div>
        <ScoreSparkline scores={agent.score_history} />
      </div>

      <div className="mt-3.5 min-w-0 flex-1 space-y-2">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Current Action · Step {agent.step_count}
          </span>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-200">
            {agent.current_action}
          </p>
        </div>

        {agent.latest_changelog_line ? (
          <div className="rounded-lg border border-zinc-800/70 bg-zinc-950/50 px-2.5 py-1.5">
            <span className="block font-mono text-[10px] text-zinc-500">
              CHANGELOG.md
            </span>
            <p className="mt-0.5 line-clamp-1 font-mono text-[11px] text-zinc-400">
              {agent.latest_changelog_line.replaceAll("**", "")}
            </p>
          </div>
        ) : null}

        {agent.drift_injected ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300">
            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
            Drift scenario active — run audit to score
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-zinc-800/70 pt-3">
        <button
          type="button"
          onClick={onInspect}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700/90 bg-zinc-800/60 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Inspect
        </button>

        <button
          type="button"
          onClick={onRedirect}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/80 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-sky-500/40 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Redirect
        </button>

        {!isStopped ? (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? `Resume ${agent.name}` : `Pause ${agent.name}`}
            className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/80 p-1.5 text-zinc-300 transition-colors hover:border-zinc-600 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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
            title="Inject an off-task diversion to demo LDM drift detection"
            aria-label={`Simulate drift on ${agent.name}`}
            className={`ml-auto inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              agent.drift_injected
                ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                : "border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:border-amber-500/35 hover:text-amber-300"
            }`}
          >
            <Zap className="h-3 w-3" aria-hidden="true" />
            Drift
          </button>
        ) : null}
      </div>
    </article>
  );
}

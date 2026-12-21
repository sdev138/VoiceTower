"use client";

import { Plus, Radio, RefreshCw, Square } from "lucide-react";
import type { Mission } from "@/lib/types";
import { getScoreTone } from "./ScoreSparkline";

export function TelemetryHeader({
  mission,
  secondsToAudit,
  streamConnected,
  auditing,
  onAuditNow,
  onNewMission,
  onStopMission,
}: {
  mission: Mission;
  secondsToAudit: number | null;
  streamConnected: boolean;
  auditing: boolean;
  onAuditNow: () => void;
  onNewMission: () => void;
  onStopMission: () => void;
}) {
  const tone = getScoreTone(mission.fleet_score);
  const workingCount = mission.agents.filter((a) => a.status === "working").length;
  const driftingCount = mission.agents.filter((a) => a.status === "drifting").length;
  const pausedCount = mission.agents.filter((a) => a.status === "paused").length;

  const formattedCountdown = (() => {
    if (mission.status !== "running") return "Stopped";
    if (secondsToAudit === null) return "—";
    const s = Math.max(0, secondsToAudit);
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  })();

  const progressPct =
    mission.status === "running" && secondsToAudit !== null && mission.audit_interval_seconds > 0
      ? Math.max(
          0,
          Math.min(
            100,
            ((mission.audit_interval_seconds - secondsToAudit) /
              mission.audit_interval_seconds) *
              100
          )
        )
      : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Radio className="h-4.5 w-4.5" aria-hidden="true" />
            {streamConnected && mission.status === "running" ? (
              <span
                className="vt-pulse-ring pointer-events-none absolute inset-0 rounded-xl border border-sky-400/50"
                aria-hidden="true"
              />
            ) : null}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-zinc-100">
                VoiceTower
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                  streamConnected
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25"
                    : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    streamConnected ? "bg-emerald-400" : "bg-zinc-500"
                  }`}
                  aria-hidden="true"
                />
                {streamConnected ? "Live" : "Syncing"}
              </span>
            </div>
            <p
              className="truncate text-xs text-zinc-400"
              title={mission.task}
            >
              {mission.task}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800/90 bg-zinc-900/70 px-3 py-1.5">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Fleet Score
              </p>
              <p className={`font-mono text-lg font-semibold leading-tight tabular-nums ${tone.text}`}>
                {mission.fleet_score !== null ? mission.fleet_score.toFixed(2) : "—"}
              </p>
            </div>
            <div className="h-7 w-px bg-zinc-800" aria-hidden="true" />
            <div className="text-[11px] font-mono tabular-nums leading-snug">
              <div className="text-emerald-400">{workingCount} active</div>
              <div className={driftingCount > 0 ? "text-rose-400 font-semibold" : "text-zinc-500"}>
                {driftingCount} drifting
              </div>
            </div>
            {pausedCount > 0 ? (
              <div className="text-[11px] font-mono tabular-nums text-amber-400">
                {pausedCount} paused
              </div>
            ) : null}
          </div>

          <div className="min-w-[126px] rounded-xl border border-zinc-800/90 bg-zinc-900/70 px-3 py-1.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Next Agent Inspection
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-200 tabular-nums">
                {formattedCountdown}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-sky-400 transition-[width] duration-700 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAuditNow}
              disabled={auditing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-200 transition-colors hover:bg-sky-500/25 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${auditing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {auditing ? "Auditing…" : "Audit Now"}
            </button>

            <button
              type="button"
              onClick={onNewMission}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Mission
            </button>

            {mission.status === "running" ? (
              <button
                type="button"
                onClick={onStopMission}
                aria-label="Stop mission fleet"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                Stop Fleet
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

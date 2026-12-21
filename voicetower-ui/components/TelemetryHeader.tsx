"use client";

import { Plus, Radio, RefreshCw, Square } from "lucide-react";
import type { Mission } from "@/lib/types";
import { formatCount, formatScore } from "@/lib/format";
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

  const rawProgress =
    mission.status === "running" && secondsToAudit !== null && mission.audit_interval_seconds > 0
      ? (mission.audit_interval_seconds - secondsToAudit) / mission.audit_interval_seconds
      : 0;
  const progressRatio = Number.isFinite(rawProgress)
    ? Math.max(0, Math.min(1, rawProgress))
    : 0;

  return (
    <header className="vt-panel-glass sticky top-0 z-30 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 pb-3 sm:gap-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-gradient-to-br from-sky-500/20 to-cyan-400/5 text-sky-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <Radio className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1
                translate="no"
                className="font-display text-sm font-semibold tracking-[-0.02em] text-slate-50"
              >
                VoiceTower
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                  streamConnected
                    ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
                    : "border-white/[0.08] bg-white/[0.03] text-slate-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    streamConnected ? "bg-emerald-400" : "bg-slate-500"
                  }`}
                  aria-hidden="true"
                />
                {streamConnected ? "Live" : "Syncing"}
              </span>
            </div>
            <p className="min-w-0 truncate text-xs text-slate-400" title={mission.task}>
              {mission.task}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex max-w-full flex-wrap items-center gap-3 rounded-xl border border-white/[0.08] bg-[#080B12]/90 px-3 py-1.5">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Fleet Score
                </p>
                <p
                  className={`font-display text-lg font-semibold leading-tight tabular-nums ${tone.text}`}
                >
                  {formatScore(mission.fleet_score)}
                </p>
              </div>
              <div className="font-mono text-[11px] leading-snug tabular-nums">
                <div className="text-emerald-400">{formatCount(workingCount)} active</div>
                <div
                  className={
                    driftingCount > 0 ? "font-semibold text-rose-400" : "text-slate-500"
                  }
                >
                  {formatCount(driftingCount)} drifting
                </div>
                {pausedCount > 0 ? (
                  <div className="text-amber-400">{formatCount(pausedCount)} paused</div>
                ) : null}
              </div>
            </div>

            <div className="hidden h-9 w-px bg-white/[0.08] sm:block" aria-hidden="true" />

            <div className="min-w-0 flex-1 sm:min-w-[144px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Next Agent Inspection
                </span>
                <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                  {formattedCountdown}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                <div
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-transform duration-700 ease-linear motion-reduce:transition-none"
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAuditNow}
              disabled={auditing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-100 transition-colors hover:border-sky-400/45 hover:bg-sky-500/25 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${auditing ? "animate-spin motion-reduce:animate-none" : ""}`}
                aria-hidden="true"
              />
              {auditing ? "Auditing…" : "Audit Now"}
            </button>

            <button
              type="button"
              onClick={onNewMission}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#121824] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/[0.18] hover:bg-[#171f2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Mission
            </button>

            {mission.status === "running" ? (
              <button
                type="button"
                onClick={onStopMission}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:border-rose-400/40 hover:bg-rose-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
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

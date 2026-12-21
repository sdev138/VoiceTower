"use client";

import { useId } from "react";

export interface ScoreTone {
  text: string;
  stroke: string;
  fillStart: string;
  bg: string;
  border: string;
  edge: string;
  label: string;
}

export function getScoreTone(score: number | null): ScoreTone {
  if (score === null || !Number.isFinite(score)) {
    return {
      text: "text-slate-400",
      stroke: "#94a3b8",
      fillStart: "#64748b",
      bg: "bg-slate-800/70",
      border: "border-slate-700/80",
      edge: "bg-slate-600",
      label: "Pending",
    };
  }
  if (score >= 0.75) {
    return {
      text: "text-emerald-400",
      stroke: "#34d399",
      fillStart: "#34d399",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      edge: "bg-emerald-400",
      label: "On Task",
    };
  }
  if (score >= 0.45) {
    return {
      text: "text-amber-400",
      stroke: "#fbbf24",
      fillStart: "#fbbf24",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      edge: "bg-amber-400",
      label: "Watch",
    };
  }
  return {
    text: "text-rose-400",
    stroke: "#fb7185",
    fillStart: "#fb7185",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
    edge: "bg-rose-400",
    label: "Drifting",
  };
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function ScoreSparkline({
  scores,
  width = 104,
  height = 28,
  threshold = 0.6,
}: {
  scores: number[];
  width?: number;
  height?: number;
  threshold?: number;
}) {
  const rawId = useId();
  const gradId = `vt-spark-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (scores.length === 0) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-md border border-dashed border-white/10 bg-[#070A10]/60 font-mono text-[10px] text-slate-500"
        style={{ width, height }}
      >
        Awaiting Audit
      </div>
    );
  }

  const latest = scores[scores.length - 1] ?? null;
  const tone = getScoreTone(latest);
  const pad = 3;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const baseline = pad + innerH;

  const pts =
    scores.length === 1
      ? [
          { x: pad, y: pad + innerH * (1 - clamp01(scores[0])) },
          { x: pad + innerW, y: pad + innerH * (1 - clamp01(scores[0])) },
        ]
      : scores.map((s, idx) => ({
          x: pad + (idx / (scores.length - 1)) * innerW,
          y: pad + innerH * (1 - clamp01(s)),
        }));

  const polyline = pts
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const first = pts[0];
  const last = pts[pts.length - 1];
  const areaPath = [
    `M ${first.x.toFixed(1)} ${baseline.toFixed(1)}`,
    ...pts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`),
    `L ${last.x.toFixed(1)} ${baseline.toFixed(1)}`,
    "Z",
  ].join(" ");
  const thresholdY = pad + innerH * (1 - clamp01(threshold));

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-label={`Alignment score trend across ${scores.length} checks`}
      role="img"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone.fillStart} stopOpacity="0.22" />
          <stop offset="100%" stopColor={tone.fillStart} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <line
        x1={pad.toFixed(1)}
        y1={thresholdY.toFixed(1)}
        x2={(pad + innerW).toFixed(1)}
        y2={thresholdY.toFixed(1)}
        stroke="rgba(148, 163, 184, 0.25)"
        strokeDasharray="2 3"
        strokeWidth="1"
      />
      <polyline
        fill="none"
        stroke={tone.stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polyline}
      />
      <circle
        cx={last.x.toFixed(1)}
        cy={last.y.toFixed(1)}
        r="4.5"
        fill={tone.stroke}
        fillOpacity="0.18"
      />
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="2.4" fill={tone.stroke} />
    </svg>
  );
}

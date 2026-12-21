"use client";

export function getScoreTone(score: number | null) {
  if (score === null || Number.isNaN(score)) {
    return {
      text: "text-zinc-400",
      stroke: "#71717a",
      bg: "bg-zinc-800/70",
      border: "border-zinc-700/80",
      label: "Pending",
    };
  }
  if (score >= 0.75) {
    return {
      text: "text-emerald-400",
      stroke: "#34d399",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      label: "On Task",
    };
  }
  if (score >= 0.45) {
    return {
      text: "text-amber-400",
      stroke: "#fbbf24",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      label: "Watch",
    };
  }
  return {
    text: "text-rose-400",
    stroke: "#fb7185",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
    label: "Drifting",
  };
}

export function ScoreSparkline({
  scores,
  width = 104,
  height = 28,
}: {
  scores: number[];
  width?: number;
  height?: number;
}) {
  if (scores.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded border border-dashed border-zinc-800 text-[10px] font-mono text-zinc-500"
        style={{ width, height }}
      >
        awaiting audit
      </div>
    );
  }

  const latest = scores[scores.length - 1] ?? null;
  const tone = getScoreTone(latest);
  const pad = 3;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const pts =
    scores.length === 1
      ? [
          { x: pad, y: pad + innerH * (1 - Math.max(0, Math.min(1, scores[0]))) },
          { x: pad + innerW, y: pad + innerH * (1 - Math.max(0, Math.min(1, scores[0]))) },
        ]
      : scores.map((s, idx) => ({
          x: pad + (idx / (scores.length - 1)) * innerW,
          y: pad + innerH * (1 - Math.max(0, Math.min(1, s))),
        }));

  const polyline = pts
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const last = pts[pts.length - 1];
  const thresholdY = pad + innerH * (1 - 0.6);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-label={`Alignment score trend across ${scores.length} checks`}
      role="img"
    >
      <line
        x1={pad}
        y1={thresholdY}
        x2={pad + innerW}
        y2={thresholdY}
        stroke="#3f3f46"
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
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="2.6" fill={tone.stroke} />
    </svg>
  );
}

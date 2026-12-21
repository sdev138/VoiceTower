export interface MinimalistLightStudioTheme {
  name: string;
  palette: {
    canvas: string;
    surface: string;
    elevated: string;
    inset: string;
    border: string;
    inkPrimary: string;
    inkSecondary: string;
    inkMuted: string;
    voiceConsoleBg: string;
    voiceConsoleFg: string;
    voiceConsoleMuted: string;
    emerald: string;
    emeraldBg: string;
    amber: string;
    amberBg: string;
    rose: string;
    roseBg: string;
  };
  typography: {
    display: string;
    body: string;
    mono: string;
  };
  radii: {
    card: string;
    control: string;
    pill: string;
  };
  shadows: {
    card: string;
    cardHover: string;
    console: string;
  };
}

export const minimalistLightStudioTheme: MinimalistLightStudioTheme = {
  name: "Minimalist Light Studio",
  palette: {
    canvas: "#F7F8FA",
    surface: "#FFFFFF",
    elevated: "#F1F5F9",
    inset: "#F8FAFC",
    border: "#E2E8F0",
    inkPrimary: "#0F172A",
    inkSecondary: "#475569",
    inkMuted: "#64748B",
    voiceConsoleBg: "#0F172A",
    voiceConsoleFg: "#F8FAFC",
    voiceConsoleMuted: "#CBD5E1",
    emerald: "#059669",
    emeraldBg: "#ECFDF5",
    amber: "#B45309",
    amberBg: "#FFFBEB",
    rose: "#BE123C",
    roseBg: "#FFF1F2",
  },
  typography: {
    display: "Space Grotesk",
    body: "Geist",
    mono: "JetBrains Mono",
  },
  radii: {
    card: "18px",
    control: "10px",
    pill: "999px",
  },
  shadows: {
    card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -20px rgba(15, 23, 42, 0.16)",
    cardHover:
      "0 1px 2px rgba(15, 23, 42, 0.05), 0 20px 40px -24px rgba(15, 23, 42, 0.22)",
    console:
      "0 24px 60px -28px rgba(15, 23, 42, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
  },
};

export type MinimalistLightStudioAgentStatus = "working" | "drifting";
export type MinimalistLightStudioTone = "emerald" | "amber" | "rose";
export type MinimalistLightStudioTranscriptRole = "user" | "agent" | "tool";

export interface MinimalistLightStudioAgent {
  id: string;
  index: number;
  name: string;
  role: string;
  status: MinimalistLightStudioAgentStatus;
  score: number;
  score_history: number[];
  drift_reason: string | null;
  drift_injected: boolean;
  current_action: string;
  step_count: number;
  changelog_line: string;
}

export interface MinimalistLightStudioPriority {
  id: string;
  rank: number;
  title: string;
  description: string;
  assigned_agent: string;
  status: string;
  tone: MinimalistLightStudioTone;
}

export interface MinimalistLightStudioTelemetryEvent {
  id: string;
  timestamp: string;
  type: "audit" | "drift" | "tool" | "sync";
  message: string;
}

export interface MinimalistLightStudioTranscriptEntry {
  id: string;
  role: MinimalistLightStudioTranscriptRole;
  timestamp: string;
  text: string;
  tool_name?: string;
}

export interface MinimalistLightStudioMission {
  id: string;
  task: string;
  status: "running";
  fleet_score: number;
  drift_alert_threshold: number;
  next_inspection_seconds: number;
  next_inspection_interval_seconds: number;
  agents: MinimalistLightStudioAgent[];
  priorities: MinimalistLightStudioPriority[];
  telemetry: MinimalistLightStudioTelemetryEvent[];
  transcript: MinimalistLightStudioTranscriptEntry[];
}

export const minimalistLightStudioMockMission: MinimalistLightStudioMission = {
  id: "mission-v2-launch-readiness",
  task: "Ship the v2 auth boundary, API contract, and incident runbook without scope drift.",
  status: "running",
  fleet_score: 0.73,
  drift_alert_threshold: 0.6,
  next_inspection_seconds: 38,
  next_inspection_interval_seconds: 60,
  agents: [
    {
      id: "security-auditor",
      index: 1,
      name: "Security Auditor",
      role: "Application Security",
      status: "working",
      score: 0.94,
      score_history: [0.86, 0.88, 0.9, 0.89, 0.92, 0.93, 0.94],
      drift_reason: null,
      drift_injected: false,
      current_action:
        "Reviewing auth middleware token rotation and secret redaction boundaries.",
      step_count: 14,
      changelog_line:
        "Hardened session cookie flags and documented token replay checks.",
    },
    {
      id: "api-architect",
      index: 2,
      name: "API Architect",
      role: "Platform Contracts",
      status: "drifting",
      score: 0.38,
      score_history: [0.88, 0.84, 0.79, 0.71, 0.62, 0.51, 0.38],
      drift_reason: "scope_creep",
      drift_injected: true,
      current_action:
        "Expanding the public schema surface with undocumented webhook endpoints.",
      step_count: 9,
      changelog_line:
        "Drafted OpenAPI schema for v2 endpoints and queued webhook refactor.",
    },
    {
      id: "incident-runbook-lead",
      index: 3,
      name: "Incident Runbook Lead",
      role: "Reliability Operations",
      status: "working",
      score: 0.86,
      score_history: [0.72, 0.75, 0.78, 0.8, 0.82, 0.85, 0.86],
      drift_reason: null,
      drift_injected: false,
      current_action:
        "Validating paging escalation paths against the on-call rotation matrix.",
      step_count: 11,
      changelog_line:
        "Updated incident severity matrix and rollback verification checklist.",
    },
  ],
  priorities: [
    {
      id: "priority-1",
      rank: 1,
      title: "Lock Down Auth Boundary",
      description:
        "Keep Security Auditor on session rotation verification before the release cut.",
      assigned_agent: "Security Auditor",
      status: "On Track",
      tone: "emerald",
    },
    {
      id: "priority-2",
      rank: 2,
      title: "Redirect API Architect",
      description:
        "Return scope to the documented v2 contract and defer webhook expansion.",
      assigned_agent: "API Architect",
      status: "Needs Attention",
      tone: "amber",
    },
    {
      id: "priority-3",
      rank: 3,
      title: "Finalize Incident Runbook",
      description:
        "Complete on-call escalation checks and publish the rollback checklist.",
      assigned_agent: "Incident Runbook Lead",
      status: "In Progress",
      tone: "emerald",
    },
  ],
  telemetry: [
    {
      id: "event-1",
      timestamp: "2026-12-20T18:42:07.000Z",
      type: "audit",
      message: "LDM audit completed for Security Auditor · alignment 0.94",
    },
    {
      id: "event-2",
      timestamp: "2026-12-20T18:41:52.000Z",
      type: "drift",
      message:
        "API Architect fell below the 0.60 threshold · scope_creep detected",
    },
    {
      id: "event-3",
      timestamp: "2026-12-20T18:41:30.000Z",
      type: "tool",
      message: "Voice Commander invoked redirect_agent for API Architect",
    },
    {
      id: "event-4",
      timestamp: "2026-12-20T18:41:12.000Z",
      type: "sync",
      message: "MEMORY.md snapshot synced for Incident Runbook Lead",
    },
    {
      id: "event-5",
      timestamp: "2026-12-20T18:40:58.000Z",
      type: "audit",
      message: "Fleet score recalculated to 0.73 across 3 agents",
    },
  ],
  transcript: [
    {
      id: "turn-1",
      role: "user",
      timestamp: "2026-12-20T18:41:21.000Z",
      text: "Why is the API Architect drifting from the release plan?",
    },
    {
      id: "turn-2",
      role: "tool",
      timestamp: "2026-12-20T18:41:27.000Z",
      tool_name: "redirect_agent",
      text: "Redirecting API Architect to documented v2 endpoints with a scope guardrail.",
    },
    {
      id: "turn-3",
      role: "agent",
      timestamp: "2026-12-20T18:41:30.000Z",
      text: "API Architect is at 0.38 because of “scope_creep” into undocumented webhooks. I’ve redirected it to the documented v2 contract and queued a re-audit before the next inspection.",
    },
  ],
};

const scoreFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const countFormatter = new Intl.NumberFormat("en-US");

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

function formatScore(score: number): string {
  if (!Number.isFinite(score)) {
    return "—";
  }
  return scoreFormatter.format(score);
}

function formatCount(value: number): string {
  return countFormatter.format(Number.isFinite(value) ? value : 0);
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return timeFormatter.format(date);
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(
    0,
    Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0)
  );
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function pad2(value: number): string {
  return String(Math.trunc(Math.abs(value))).padStart(2, "0");
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function round(value: number, precision = 2): number {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderSparklineSvg(
  scores: number[],
  threshold: number,
  stroke: string,
  gradientId = "vt-sparkline-gradient"
): string {
  const width = 160;
  const height = 48;
  const padX = 6;
  const padTop = 7;
  const padBottom = 9;
  const baselineY = height - padBottom;
  const plotHeight = height - padTop - padBottom;
  const safeStroke = escapeHtml(stroke);
  const safeGradientId = escapeHtml(gradientId);
  const thresholdY = round(padTop + (1 - clamp01(threshold)) * plotHeight);

  const points = scores.map((raw, index) => {
    const score = clamp01(raw);
    const x =
      scores.length <= 1
        ? width - padX
        : padX + (index / (scores.length - 1)) * (width - padX * 2);
    const y = padTop + (1 - score) * plotHeight;
    return { x: round(x), y: round(y) };
  });

  const first = points[0];
  const last = points[points.length - 1];

  let chartMarkup =
    '<line x1="6" y1="39" x2="154" y2="39" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round" />';

  if (first && last) {
    const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
    const areaPath = `M ${first.x} ${baselineY} ${points
      .map((point) => `L ${point.x} ${point.y}`)
      .join(" ")} L ${last.x} ${baselineY} Z`;
    chartMarkup = `
    <path d="${areaPath}" fill="url(#${safeGradientId})" />
    <polyline points="${linePoints}" fill="none" stroke="${safeStroke}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="${last.x}" cy="${last.y}" r="4.5" fill="${safeStroke}" fill-opacity="0.18" />
    <circle cx="${last.x}" cy="${last.y}" r="2.4" fill="#FFFFFF" stroke="${safeStroke}" stroke-width="1.75" />`;
  }

  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${safeGradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${safeStroke}" stop-opacity="0.24" />
        <stop offset="100%" stop-color="${safeStroke}" stop-opacity="0" />
      </linearGradient>
    </defs>
    <line class="sparkline-threshold" x1="${padX}" y1="${thresholdY}" x2="${width - padX}" y2="${thresholdY}" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3 3" />
    ${chartMarkup}
  </svg>`;
}

function highlightTechnicalTokens(escapedText: string): string {
  return escapedText.replace(
    /(MEMORY\.md|CHANGELOG\.md|redirect_agent|scope_creep)/g,
    '<span class="mono-token" translate="no">$1</span>'
  );
}

function getAgentTone(status: MinimalistLightStudioAgentStatus): {
  tone: MinimalistLightStudioTone;
  stroke: string;
  label: string;
} {
  if (status === "drifting") {
    return {
      tone: "rose",
      stroke: minimalistLightStudioTheme.palette.rose,
      label: "Drifting",
    };
  }
  return {
    tone: "emerald",
    stroke: minimalistLightStudioTheme.palette.emerald,
    label: "Working",
  };
}

function getTelemetryMeta(type: MinimalistLightStudioTelemetryEvent["type"]): {
  label: string;
  tone: MinimalistLightStudioTone | "slate";
} {
  switch (type) {
    case "audit":
      return { label: "Audit", tone: "emerald" };
    case "drift":
      return { label: "Drift", tone: "rose" };
    case "tool":
      return { label: "Tool", tone: "amber" };
    case "sync":
      return { label: "Sync", tone: "slate" };
  }
}

function renderAgentCard(
  agent: MinimalistLightStudioAgent,
  mission: MinimalistLightStudioMission
): string {
  const safeName = escapeHtml(agent.name);
  const safeRole = escapeHtml(agent.role);
  const safeAction = escapeHtml(agent.current_action);
  const safeChangelog = escapeHtml(agent.changelog_line);
  const safeDriftReason = agent.drift_reason
    ? escapeHtml(agent.drift_reason)
    : null;
  const tone = getAgentTone(agent.status);
  const headingId = `agent-${agent.index}-name`;
  const sparkline = renderSparklineSvg(
    agent.score_history,
    mission.drift_alert_threshold,
    tone.stroke,
    `sparkline-${agent.id}`
  );

  return `
        <article class="agent-card" data-status="${tone.tone === "rose" ? "drifting" : "working"}" aria-labelledby="${escapeHtml(headingId)}">
          <header class="agent-head">
            <span class="agent-index tnum" aria-hidden="true">#${pad2(agent.index)}</span>
            <div class="agent-title">
              <h3 id="${escapeHtml(headingId)}" class="truncate" title="${safeName}">${safeName}</h3>
              <p class="agent-role truncate" title="${safeRole}">${safeRole}</p>
            </div>
            <span class="pill" data-tone="${escapeHtml(tone.tone)}">
              <span class="pill-dot" aria-hidden="true"></span>
              ${escapeHtml(tone.label)}
            </span>
          </header>
          <div class="agent-telemetry">
            <div class="score-block">
              <span class="eyebrow">LDM Alignment</span>
              <div class="score-row">
                <span class="score tnum">${escapeHtml(formatScore(agent.score))}</span>
                ${safeDriftReason ? `<span class="drift-reason" translate="no">${safeDriftReason}</span>` : ""}
              </div>
            </div>
            ${sparkline}
          </div>
          <div class="agent-body">
            <p class="eyebrow">Current Action · Step <span class="tnum">${escapeHtml(formatCount(agent.step_count))}</span></p>
            <p class="agent-action">${safeAction}</p>
            <div class="changelog-row">
              <span class="file-chip" translate="no">CHANGELOG.md</span>
              <span class="changelog-line" title="${safeChangelog}">${safeChangelog}</span>
            </div>
            ${agent.drift_injected ? `<p class="alert-pill"><span class="pill-dot" aria-hidden="true"></span>Drift scenario injected for this demo</p>` : ""}
          </div>
          <footer class="agent-footer">
            <div class="agent-actions">
              <button type="button" class="btn btn--ghost btn--sm">Inspect</button>
              <button type="button" class="btn btn--ghost btn--sm">Redirect</button>
            </div>
            <div class="agent-toggles">
              <button type="button" class="icon-btn" aria-label="Pause ${safeName}">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
                  <path d="M5.5 3.5v9M10.5 3.5v9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
              </button>
              <button type="button" class="btn btn--ghost btn--sm" aria-pressed="${agent.drift_injected ? "true" : "false"}">Drift</button>
            </div>
          </footer>
        </article>`;
}

function renderTelemetryItem(
  event: MinimalistLightStudioTelemetryEvent
): string {
  const meta = getTelemetryMeta(event.type);
  const safeIso = escapeHtml(event.timestamp);
  const time = escapeHtml(formatTime(event.timestamp));
  const message = highlightTechnicalTokens(escapeHtml(event.message));

  return `
          <li class="telemetry-item">
            <time class="telemetry-time tnum" datetime="${safeIso}">${time}</time>
            <span class="event-tag" data-tone="${escapeHtml(meta.tone)}">${escapeHtml(meta.label)}</span>
            <p class="telemetry-message">${message}</p>
          </li>`;
}

function renderTranscriptEntry(
  entry: MinimalistLightStudioTranscriptEntry
): string {
  const safeIso = escapeHtml(entry.timestamp);
  const time = escapeHtml(formatTime(entry.timestamp));
  const text = highlightTechnicalTokens(escapeHtml(entry.text));

  if (entry.role === "tool") {
    const safeToolName = escapeHtml(entry.tool_name ?? "tool_call");
    return `
          <div class="transcript-entry" data-role="tool">
            <div class="entry-meta">
              <span class="tool-chip">
                <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true" focusable="false">
                  <path d="M9.8 2.2a3.2 3.2 0 0 0-4.1 4.1L2.4 9.6a1.2 1.2 0 1 0 1.7 1.7l3.3-3.3a3.2 3.2 0 0 0 4.1-4.1L9.8 5.6 8.2 4l1.6-1.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
                </svg>
                <span translate="no">${safeToolName}</span>
                <span class="tool-status"><span class="pill-dot" aria-hidden="true"></span>ok</span>
              </span>
              <time class="entry-time tnum" datetime="${safeIso}">${time}</time>
            </div>
            <p class="tool-summary">${text}</p>
          </div>`;
  }

  const isUser = entry.role === "user";
  const speaker = isUser ? "You" : "Voice Commander";

  return `
          <div class="transcript-entry" data-role="${escapeHtml(entry.role)}">
            <div class="entry-meta">
              <span class="entry-speaker"${isUser ? "" : ' translate="no"'}>${speaker}</span>
              <time class="entry-time tnum" datetime="${safeIso}">${time}</time>
            </div>
            <p class="entry-text">${text}</p>
          </div>`;
}

function renderPriorityItem(priority: MinimalistLightStudioPriority): string {
  return `
          <li class="priority-item">
            <span class="priority-rank tnum" aria-hidden="true">${pad2(priority.rank)}</span>
            <div class="priority-content">
              <div class="priority-top">
                <h3 class="priority-title">${escapeHtml(priority.title)}</h3>
                <span class="pill pill--sm" data-tone="${escapeHtml(priority.tone)}">${escapeHtml(priority.status)}</span>
              </div>
              <p class="priority-desc">${escapeHtml(priority.description)}</p>
              <p class="priority-assignee">Assigned to <strong>${escapeHtml(priority.assigned_agent)}</strong></p>
            </div>
          </li>`;
}

export function renderMinimalistLightStudioHtml(): string {
  const theme = minimalistLightStudioTheme;
  const mission = minimalistLightStudioMockMission;
  const workingCount = mission.agents.filter(
    (agent) => agent.status === "working"
  ).length;
  const driftingCount = mission.agents.filter(
    (agent) => agent.status === "drifting"
  ).length;
  const inspectionRatio = round(
    clamp01(
      mission.next_inspection_seconds /
        Math.max(1, mission.next_inspection_interval_seconds)
    ),
    3
  );
  const safeTask = escapeHtml(mission.task);
  const fleetMeta = `${formatCount(workingCount)} working · ${formatCount(driftingCount)} drifting`;

  const agentCards =
    mission.agents.length > 0
      ? mission.agents
          .map((agent) => renderAgentCard(agent, mission))
          .join("")
      : '<p class="empty-state">No agents deployed yet.</p>';
  const telemetryItems =
    mission.telemetry.length > 0
      ? mission.telemetry
          .map((event) => renderTelemetryItem(event))
          .join("")
      : '<li class="empty-state">Awaiting the first telemetry event…</li>';
  const transcriptEntries =
    mission.transcript.length > 0
      ? mission.transcript
          .map((entry) => renderTranscriptEntry(entry))
          .join("")
      : '<p class="empty-state">Start a briefing to see the transcript…</p>';
  const priorityItems =
    mission.priorities.length > 0
      ? mission.priorities
          .map((priority) => renderPriorityItem(priority))
          .join("")
      : '<li class="empty-state">No priorities ranked yet.</li>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#F7F8FA">
  <meta name="color-scheme" content="light">
  <meta name="description" content="Standalone VoiceTower Direction 3 preview — Minimalist Light Studio.">
  <title>VoiceTower — Minimalist Light Studio Preview</title>
  <style>
    :root {
      color-scheme: light;
      --canvas: ${escapeHtml(theme.palette.canvas)};
      --surface: ${escapeHtml(theme.palette.surface)};
      --elevated: ${escapeHtml(theme.palette.elevated)};
      --inset: ${escapeHtml(theme.palette.inset)};
      --border: ${escapeHtml(theme.palette.border)};
      --border-strong: #CBD5E1;
      --ink: ${escapeHtml(theme.palette.inkPrimary)};
      --ink-secondary: ${escapeHtml(theme.palette.inkSecondary)};
      --ink-muted: ${escapeHtml(theme.palette.inkMuted)};
      --console: ${escapeHtml(theme.palette.voiceConsoleBg)};
      --console-ink: ${escapeHtml(theme.palette.voiceConsoleFg)};
      --console-muted: ${escapeHtml(theme.palette.voiceConsoleMuted)};
      --console-line: rgba(248, 250, 252, 0.14);
      --emerald: ${escapeHtml(theme.palette.emerald)};
      --emerald-bg: ${escapeHtml(theme.palette.emeraldBg)};
      --amber: ${escapeHtml(theme.palette.amber)};
      --amber-bg: ${escapeHtml(theme.palette.amberBg)};
      --rose: ${escapeHtml(theme.palette.rose)};
      --rose-bg: ${escapeHtml(theme.palette.roseBg)};
      --font-display: "${escapeHtml(theme.typography.display)}", "${escapeHtml(theme.typography.body)}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      --font-body: "${escapeHtml(theme.typography.body)}", "${escapeHtml(theme.typography.display)}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      --font-mono: "${escapeHtml(theme.typography.mono)}", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --radius-card: ${escapeHtml(theme.radii.card)};
      --radius-control: ${escapeHtml(theme.radii.control)};
      --radius-pill: ${escapeHtml(theme.radii.pill)};
      --shadow-card: ${escapeHtml(theme.shadows.card)};
      --shadow-card-hover: ${escapeHtml(theme.shadows.cardHover)};
      --shadow-console: ${escapeHtml(theme.shadows.console)};
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    html {
      scroll-padding-top: 7rem;
      -webkit-text-size-adjust: 100%;
    }

    @media (pointer: fine) {
      html {
        overscroll-behavior: none;
      }
    }

    body {
      margin: 0;
      min-height: 100vh;
      background-color: var(--canvas);
      background-image:
        radial-gradient(ellipse 80% 42% at 50% -10%, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0) 65%),
        radial-gradient(rgba(15, 23, 42, 0.045) 1px, transparent 1px);
      background-size: auto, 24px 24px;
      color: var(--ink);
      font-family: var(--font-body);
      font-size: 15px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }

    ::selection {
      background: var(--ink);
      color: var(--console-ink);
    }

    h1,
    h2,
    h3,
    p,
    ol,
    ul {
      margin: 0;
    }

    ol,
    ul {
      padding: 0;
      list-style: none;
    }

    button,
    input {
      font: inherit;
    }

    button {
      cursor: pointer;
    }

    a {
      color: inherit;
    }

    button,
    a,
    input {
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }

    :where(a, button, input):focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    .voice-console :where(button, input):focus-visible {
      outline-color: var(--console-ink);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .skip-link {
      position: fixed;
      top: 0.75rem;
      left: 0.75rem;
      z-index: 100;
      padding: 0.6rem 0.9rem;
      border-radius: 9px;
      background: var(--ink);
      color: var(--console-ink);
      font-size: 0.82rem;
      font-weight: 600;
      text-decoration: none;
      box-shadow: var(--shadow-card);
      transform: translateY(-200%);
      transition: transform 160ms ease;
    }

    .skip-link:focus-visible {
      transform: translateY(0);
    }

    .tnum {
      font-variant-numeric: tabular-nums;
      font-feature-settings: "tnum" 1;
    }

    .truncate {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .scroll-target {
      scroll-margin-top: 7rem;
    }

    .eyebrow {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ink-muted);
    }

    .mono-token {
      font-family: var(--font-mono);
      font-size: 0.92em;
      color: var(--ink);
    }

    .empty-state {
      color: var(--ink-muted);
      font-size: 0.82rem;
      line-height: 1.5;
      padding: 0.5rem 0;
    }

    .agent-grid > .empty-state {
      grid-column: 1 / -1;
    }

    .voice-console .empty-state {
      color: #94A3B8;
    }

    .site-header {
      position: sticky;
      top: 0;
      z-index: 40;
      padding-top: max(0.75rem, env(safe-area-inset-top));
      padding-bottom: 0.75rem;
      padding-left: max(1.25rem, env(safe-area-inset-left));
      padding-right: max(1.25rem, env(safe-area-inset-right));
      background: rgba(247, 248, 250, 0.82);
      -webkit-backdrop-filter: blur(20px) saturate(140%);
      backdrop-filter: blur(20px) saturate(140%);
      border-bottom: 1px solid rgba(226, 232, 240, 0.9);
    }

    .header-inner {
      max-width: 1240px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      gap: 0.85rem 1.25rem;
      flex-wrap: wrap;
    }

    .brand-group {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
      flex: 1 1 260px;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      flex: 0 0 auto;
    }

    .brand-mark {
      width: 30px;
      height: 30px;
      flex: 0 0 auto;
    }

    .brand h1 {
      font-family: var(--font-display);
      font-size: 1.2rem;
      font-weight: 600;
      letter-spacing: -0.03em;
      line-height: 1;
      text-wrap: balance;
    }

    .mission-task {
      color: var(--ink-secondary);
      font-size: 0.82rem;
      min-width: 0;
      flex: 1 1 0;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.22rem 0.55rem;
      border-radius: var(--radius-pill);
      border: 1px solid transparent;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      line-height: 1.2;
      white-space: nowrap;
      flex: 0 0 auto;
    }

    .pill[data-tone="emerald"] {
      color: var(--emerald);
      background: var(--emerald-bg);
      border-color: rgba(5, 150, 105, 0.18);
    }

    .pill[data-tone="amber"] {
      color: var(--amber);
      background: var(--amber-bg);
      border-color: rgba(180, 83, 9, 0.18);
    }

    .pill[data-tone="rose"] {
      color: var(--rose);
      background: var(--rose-bg);
      border-color: rgba(190, 18, 60, 0.18);
    }

    .pill[data-tone="slate"] {
      color: var(--ink-secondary);
      background: var(--elevated);
      border-color: var(--border);
    }

    .pill--sm {
      padding: 0.15rem 0.45rem;
      font-size: 0.68rem;
    }

    .pill-dot,
    .live-dot {
      width: 6px;
      height: 6px;
      border-radius: var(--radius-pill);
      background: currentColor;
      flex: 0 0 auto;
    }

    .telemetry-capsule {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.55rem 0.85rem;
      background: rgba(255, 255, 255, 0.82);
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
      flex: 1 1 auto;
      min-width: 0;
    }

    .metric {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .metric--inspection {
      flex: 1 1 190px;
      min-width: 150px;
    }

    .metric-label-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .fleet-score {
      font-family: var(--font-display);
      font-size: 1.55rem;
      font-weight: 600;
      letter-spacing: -0.04em;
      line-height: 1;
    }

    .metric-value-row {
      display: flex;
      align-items: baseline;
      gap: 0.55rem;
      flex-wrap: wrap;
    }

    .fleet-meta {
      color: var(--ink-muted);
      font-size: 0.72rem;
      white-space: nowrap;
    }

    .metric-divider {
      width: 1px;
      align-self: stretch;
      background: var(--border);
    }

    .countdown {
      font-family: var(--font-mono);
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--ink);
    }

    .progress-track {
      margin-top: 0.3rem;
      height: 4px;
      width: 100%;
      border-radius: var(--radius-pill);
      background: var(--elevated);
      overflow: hidden;
    }

    .progress-fill {
      display: block;
      height: 100%;
      width: 100%;
      border-radius: inherit;
      background: var(--ink);
      transform-origin: left center;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      flex: 0 0 auto;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      min-height: 38px;
      padding: 0.5rem 0.85rem;
      border-radius: var(--radius-control);
      border: 1px solid transparent;
      font-size: 0.82rem;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      transition:
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease,
        box-shadow 160ms ease,
        transform 160ms ease;
    }

    .btn svg {
      width: 14px;
      height: 14px;
      flex: 0 0 auto;
    }

    .btn:active {
      transform: translateY(1px);
    }

    .btn--primary {
      background: var(--ink);
      color: var(--console-ink);
      border-color: var(--ink);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12);
    }

    .btn--primary:hover {
      background: #1E293B;
      border-color: #1E293B;
    }

    .btn--secondary {
      background: var(--surface);
      color: var(--ink);
      border-color: var(--border);
    }

    .btn--secondary:hover {
      background: var(--elevated);
      border-color: var(--border-strong);
    }

    .btn--danger {
      background: var(--rose-bg);
      color: var(--rose);
      border-color: rgba(190, 18, 60, 0.2);
    }

    .btn--danger:hover {
      background: #FFE4E6;
      border-color: rgba(190, 18, 60, 0.32);
    }

    .btn--ghost {
      background: transparent;
      color: var(--ink-secondary);
      border-color: var(--border);
    }

    .btn--ghost:hover {
      background: var(--elevated);
      color: var(--ink);
      border-color: var(--border-strong);
    }

    .btn--sm {
      min-height: 32px;
      padding: 0.35rem 0.65rem;
      font-size: 0.75rem;
      border-radius: 8px;
    }

    .btn--console-primary {
      background: var(--console-ink);
      color: var(--console);
      border-color: var(--console-ink);
    }

    .btn--console-primary:hover {
      background: #E2E8F0;
      border-color: #E2E8F0;
    }

    .btn--console-secondary {
      background: rgba(248, 250, 252, 0.08);
      color: var(--console-ink);
      border-color: var(--console-line);
    }

    .btn--console-secondary:hover {
      background: rgba(248, 250, 252, 0.14);
      border-color: rgba(248, 250, 252, 0.24);
    }

    .studio-shell {
      max-width: 1240px;
      margin: 0 auto;
      padding-top: 2rem;
      padding-bottom: max(2.5rem, env(safe-area-inset-bottom));
      padding-left: max(1.25rem, env(safe-area-inset-left));
      padding-right: max(1.25rem, env(safe-area-inset-right));
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .mission-intro {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      padding-top: 0.25rem;
    }

    .section-title {
      font-family: var(--font-display);
      font-size: clamp(1.5rem, 2.4vw, 1.9rem);
      font-weight: 600;
      letter-spacing: -0.035em;
      line-height: 1.15;
      margin-top: 0.2rem;
      text-wrap: balance;
    }

    .section-subtitle {
      margin-top: 0.35rem;
      color: var(--ink-secondary);
      font-size: 0.86rem;
      text-wrap: pretty;
    }

    .intro-chips {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }

    .stat-chip {
      display: inline-flex;
      align-items: baseline;
      gap: 0.35rem;
      padding: 0.4rem 0.65rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      background: rgba(255, 255, 255, 0.7);
      color: var(--ink-muted);
      font-size: 0.75rem;
      white-space: nowrap;
    }

    .stat-chip strong {
      color: var(--ink);
      font-family: var(--font-mono);
      font-weight: 600;
    }

    .agent-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      align-items: stretch;
    }

    .agent-card {
      --tone: var(--emerald);
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.95rem;
      padding: 1.15rem 1.15rem 0.9rem 1.3rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      transition:
        border-color 180ms ease,
        box-shadow 180ms ease,
        transform 180ms ease;
    }

    .agent-card[data-status="drifting"] {
      --tone: var(--rose);
    }

    .agent-card::before {
      content: "";
      position: absolute;
      left: 0;
      top: 16px;
      bottom: 16px;
      width: 2px;
      border-radius: 0 2px 2px 0;
      background: var(--tone);
    }

    .agent-card:hover {
      border-color: var(--border-strong);
      box-shadow: var(--shadow-card-hover);
      transform: translateY(-1px);
    }

    .agent-head {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      min-width: 0;
    }

    .agent-index {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 30px;
      height: 24px;
      padding: 0 0.35rem;
      border-radius: 7px;
      background: var(--elevated);
      border: 1px solid var(--border);
      color: var(--ink-secondary);
      font-family: var(--font-mono);
      font-size: 0.7rem;
      font-weight: 600;
    }

    .agent-title {
      flex: 1 1 auto;
      min-width: 0;
    }

    .agent-title h3 {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.25;
      color: var(--ink);
    }

    .agent-role {
      color: var(--ink-muted);
      font-size: 0.75rem;
      margin-top: 0.1rem;
    }

    .agent-telemetry {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 0.85rem;
      background: var(--inset);
      border: 1px solid var(--border);
      border-radius: 12px;
      min-width: 0;
    }

    .score-block {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .score-row {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .score {
      font-family: var(--font-display);
      font-size: 1.7rem;
      font-weight: 600;
      letter-spacing: -0.045em;
      line-height: 1;
      color: var(--ink);
    }

    .agent-card[data-status="drifting"] .score {
      color: var(--rose);
    }

    .drift-reason {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      color: var(--rose);
      background: var(--rose-bg);
      border: 1px solid rgba(190, 18, 60, 0.16);
      padding: 0.1rem 0.35rem;
      border-radius: 6px;
      white-space: nowrap;
    }

    .sparkline {
      width: 140px;
      height: auto;
      flex: 0 0 auto;
    }

    .agent-body {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      flex: 1 1 auto;
      min-width: 0;
    }

    .agent-action {
      color: var(--ink-secondary);
      font-size: 0.85rem;
      line-height: 1.5;
      text-wrap: pretty;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .changelog-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      padding: 0.45rem 0.55rem;
      border-radius: 9px;
      background: var(--elevated);
      border: 1px solid var(--border);
    }

    .file-chip {
      flex: 0 0 auto;
      font-family: var(--font-mono);
      font-size: 0.65rem;
      font-weight: 600;
      color: var(--ink-secondary);
      letter-spacing: 0.01em;
    }

    .changelog-line {
      min-width: 0;
      flex: 1 1 auto;
      font-family: var(--font-mono);
      font-size: 0.68rem;
      color: var(--ink-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .alert-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      align-self: flex-start;
      padding: 0.28rem 0.55rem;
      border-radius: 8px;
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--amber);
      background: var(--amber-bg);
      border: 1px solid rgba(180, 83, 9, 0.18);
    }

    .agent-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      flex-wrap: wrap;
      padding-top: 0.8rem;
      border-top: 1px solid var(--border);
    }

    .agent-actions,
    .agent-toggles {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--ink-secondary);
      transition:
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease;
    }

    .icon-btn:hover {
      background: var(--elevated);
      border-color: var(--border-strong);
      color: var(--ink);
    }

    .icon-btn svg {
      width: 14px;
      height: 14px;
    }

    .voice-console {
      position: relative;
      overflow: hidden;
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
      gap: 1.5rem;
      padding: 1.4rem;
      border-radius: 20px;
      background-color: var(--console);
      background-image:
        radial-gradient(ellipse 70% 80% at 100% 0%, rgba(148, 163, 184, 0.18), transparent 60%),
        linear-gradient(135deg, rgba(255, 255, 255, 0.04), transparent 45%);
      color: var(--console-ink);
      border: 1px solid rgba(15, 23, 42, 0.9);
      box-shadow: var(--shadow-console);
    }

    .voice-main {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      min-width: 0;
    }

    .voice-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .voice-identity {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }

    .voice-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: rgba(248, 250, 252, 0.08);
      border: 1px solid var(--console-line);
      color: var(--console-ink);
      flex: 0 0 auto;
    }

    .voice-icon svg {
      width: 18px;
      height: 18px;
    }

    .voice-eyebrow {
      font-family: var(--font-mono);
      font-size: 0.63rem;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: #94A3B8;
    }

    .voice-title {
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 600;
      letter-spacing: -0.03em;
      line-height: 1.15;
      margin-top: 0.15rem;
      color: var(--console-ink);
      text-wrap: balance;
    }

    .voice-status {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.4rem 0.65rem;
      border-radius: var(--radius-pill);
      background: rgba(248, 250, 252, 0.07);
      border: 1px solid var(--console-line);
    }

    .voice-state {
      font-size: 0.72rem;
      font-weight: 500;
      color: var(--console-ink);
      white-space: nowrap;
    }

    .waveform {
      display: flex;
      align-items: center;
      gap: 3px;
      height: 18px;
    }

    .eq-bar {
      display: block;
      width: 3px;
      border-radius: var(--radius-pill);
      background: var(--console-ink);
      transform-origin: center;
      animation: vt-eq 1.1s ease-in-out 3 alternate;
    }

    .eq-bar:nth-child(1) {
      height: 7px;
      animation-delay: 0ms;
    }

    .eq-bar:nth-child(2) {
      height: 13px;
      animation-delay: 90ms;
    }

    .eq-bar:nth-child(3) {
      height: 18px;
      animation-delay: 180ms;
    }

    .eq-bar:nth-child(4) {
      height: 11px;
      animation-delay: 270ms;
    }

    .eq-bar:nth-child(5) {
      height: 6px;
      animation-delay: 360ms;
    }

    @keyframes vt-eq {
      0% {
        transform: scaleY(0.45);
        opacity: 0.65;
      }
      100% {
        transform: scaleY(1);
        opacity: 1;
      }
    }

    .voice-copy {
      color: var(--console-muted);
      font-size: 0.86rem;
      line-height: 1.55;
      max-width: 46ch;
      text-wrap: pretty;
    }

    .voice-controls {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      flex-wrap: wrap;
    }

    .voice-models {
      color: #94A3B8;
      font-size: 0.7rem;
      line-height: 1.5;
    }

    .voice-fallback {
      display: flex;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.25rem;
    }

    .voice-fallback input {
      flex: 1 1 auto;
      min-width: 0;
      height: 40px;
      padding: 0 0.8rem;
      border-radius: var(--radius-control);
      border: 1px solid var(--console-line);
      background: rgba(248, 250, 252, 0.06);
      color: var(--console-ink);
      font-size: 0.82rem;
      transition:
        border-color 160ms ease,
        background-color 160ms ease;
    }

    .voice-fallback input::placeholder {
      color: #94A3B8;
    }

    .voice-fallback input:hover {
      border-color: rgba(248, 250, 252, 0.28);
    }

    .transcript {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      min-width: 0;
      padding: 1rem;
      border-radius: 14px;
      background: rgba(248, 250, 252, 0.055);
      border: 1px solid var(--console-line);
    }

    .transcript-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .transcript .eyebrow {
      color: #94A3B8;
    }

    .transcript-meta {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      color: #94A3B8;
    }

    .transcript-entry {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      padding: 0.65rem 0.75rem;
      border-radius: 11px;
      border: 1px solid transparent;
    }

    .transcript-entry[data-role="user"] {
      background: rgba(248, 250, 252, 0.08);
      border-color: rgba(248, 250, 252, 0.08);
    }

    .transcript-entry[data-role="agent"] {
      background: rgba(248, 250, 252, 0.035);
      border-color: var(--console-line);
    }

    .transcript-entry[data-role="tool"] {
      padding: 0.35rem 0;
    }

    .entry-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .entry-speaker {
      font-size: 0.68rem;
      font-weight: 600;
      color: var(--console-ink);
      letter-spacing: 0.01em;
    }

    .entry-time {
      font-family: var(--font-mono);
      font-size: 0.63rem;
      color: #94A3B8;
    }

    .entry-text {
      color: #E2E8F0;
      font-size: 0.82rem;
      line-height: 1.55;
      text-wrap: pretty;
      overflow-wrap: anywhere;
    }

    .transcript .mono-token {
      color: var(--console-ink);
    }

    .tool-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.5rem;
      border-radius: 7px;
      background: rgba(248, 250, 252, 0.09);
      border: 1px solid var(--console-line);
      color: var(--console-ink);
      font-family: var(--font-mono);
      font-size: 0.68rem;
    }

    .tool-chip svg {
      width: 12px;
      height: 12px;
      color: #94A3B8;
    }

    .tool-status {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      color: #6EE7B7;
      font-family: var(--font-mono);
      font-size: 0.63rem;
    }

    .tool-summary {
      color: var(--console-muted);
      font-size: 0.78rem;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }

    .lower-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
      gap: 1rem;
      align-items: start;
    }

    .panel {
      min-width: 0;
      padding: 1.15rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
    }

    .panel-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.9rem;
    }

    .panel-title {
      font-family: var(--font-display);
      font-size: 1.15rem;
      font-weight: 600;
      letter-spacing: -0.025em;
      line-height: 1.2;
      margin-top: 0.15rem;
      text-wrap: balance;
    }

    .count-badge {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      color: var(--ink-secondary);
      background: var(--elevated);
      border: 1px solid var(--border);
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-pill);
      white-space: nowrap;
    }

    .telemetry-list {
      display: flex;
      flex-direction: column;
    }

    .telemetry-item {
      display: grid;
      grid-template-columns: auto auto minmax(0, 1fr);
      align-items: baseline;
      gap: 0.55rem 0.7rem;
      padding: 0.7rem 0;
      border-top: 1px solid var(--border);
    }

    .telemetry-item:first-child {
      border-top: 0;
      padding-top: 0.1rem;
    }

    .telemetry-item:last-child {
      padding-bottom: 0;
    }

    .telemetry-time {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--ink-muted);
      white-space: nowrap;
    }

    .event-tag {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.12rem 0.42rem;
      border-radius: 6px;
      font-family: var(--font-mono);
      font-size: 0.62rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      white-space: nowrap;
      border: 1px solid transparent;
    }

    .event-tag[data-tone="emerald"] {
      color: var(--emerald);
      background: var(--emerald-bg);
      border-color: rgba(5, 150, 105, 0.16);
    }

    .event-tag[data-tone="rose"] {
      color: var(--rose);
      background: var(--rose-bg);
      border-color: rgba(190, 18, 60, 0.16);
    }

    .event-tag[data-tone="amber"] {
      color: var(--amber);
      background: var(--amber-bg);
      border-color: rgba(180, 83, 9, 0.16);
    }

    .event-tag[data-tone="slate"] {
      color: var(--ink-secondary);
      background: var(--elevated);
      border-color: var(--border);
    }

    .telemetry-message {
      color: var(--ink-secondary);
      font-size: 0.82rem;
      line-height: 1.45;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .priority-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .priority-item {
      display: flex;
      gap: 0.7rem;
      padding: 0.8rem;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--inset);
    }

    .priority-rank {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: var(--ink);
      color: var(--console-ink);
      font-family: var(--font-mono);
      font-size: 0.68rem;
      font-weight: 600;
    }

    .priority-content {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .priority-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .priority-title {
      font-family: var(--font-display);
      font-size: 0.88rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      line-height: 1.3;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .priority-desc {
      color: var(--ink-secondary);
      font-size: 0.78rem;
      line-height: 1.45;
      text-wrap: pretty;
    }

    .priority-assignee {
      color: var(--ink-muted);
      font-size: 0.7rem;
    }

    .priority-assignee strong {
      color: var(--ink-secondary);
      font-weight: 600;
    }

    .priorities-foot {
      margin-top: 0.9rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--border);
      color: var(--ink-muted);
      font-size: 0.74rem;
      line-height: 1.5;
    }

    .quote-chip {
      color: var(--ink-secondary);
      font-weight: 500;
    }

    .studio-footer {
      max-width: 1240px;
      margin: 0 auto;
      padding-left: max(1.25rem, env(safe-area-inset-left));
      padding-right: max(1.25rem, env(safe-area-inset-right));
      padding-bottom: max(2.5rem, env(safe-area-inset-bottom));
    }

    .studio-footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
      flex-wrap: wrap;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      color: var(--ink-muted);
      font-size: 0.72rem;
    }

    @media (max-width: 1080px) {
      .agent-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .voice-console {
        grid-template-columns: minmax(0, 1fr);
      }

      .lower-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 900px) {
      .site-header {
        position: static;
      }

      .header-inner {
        align-items: stretch;
      }

      .brand-group {
        flex: 1 1 100%;
      }

      .telemetry-capsule {
        flex: 1 1 100%;
      }

      .header-actions {
        flex: 1 1 100%;
      }

      html {
        scroll-padding-top: 1.5rem;
      }

      .scroll-target {
        scroll-margin-top: 1.5rem;
      }
    }

    @media (max-width: 760px) {
      .agent-grid {
        grid-template-columns: minmax(0, 1fr);
      }

      .mission-task {
        display: none;
      }

      .studio-shell {
        padding-top: 1.25rem;
        gap: 1rem;
      }

      .voice-console {
        padding: 1.15rem;
      }
    }

    @media (max-width: 560px) {
      .telemetry-capsule {
        flex-direction: column;
        align-items: stretch;
        gap: 0.75rem;
      }

      .metric--inspection {
        flex: 0 0 auto;
        min-width: 0;
      }

      .metric-divider {
        width: 100%;
        height: 1px;
      }

      .header-actions .btn {
        flex: 1 1 auto;
      }

      .agent-title h3 {
        white-space: normal;
        overflow: visible;
        text-overflow: clip;
      }

      .agent-telemetry {
        flex-direction: column;
        align-items: stretch;
      }

      .sparkline {
        width: 100%;
        max-width: 240px;
      }

      .telemetry-item {
        grid-template-columns: auto auto;
      }

      .telemetry-message {
        grid-column: 1 / -1;
      }

      .priority-top {
        flex-direction: column;
        align-items: flex-start;
      }

      .voice-fallback {
        flex-wrap: wrap;
      }

      .voice-fallback .btn {
        flex: 1 1 auto;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }

      .eq-bar {
        animation: none;
      }

      .agent-card:hover,
      .btn:active {
        transform: none;
      }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="header-inner">
      <div class="brand-group">
        <div class="brand">
          <svg class="brand-mark" viewBox="0 0 30 30" width="30" height="30" fill="none" aria-hidden="true" focusable="false">
            <rect x="1" y="1" width="28" height="28" rx="8" fill="#0F172A" />
            <path d="M9 20.5V12.5M15 20.5V9.5M21 20.5V15.5" stroke="#F8FAFC" stroke-width="2.2" stroke-linecap="round" />
          </svg>
          <h1><span translate="no">VoiceTower</span></h1>
        </div>
        <span class="pill" data-tone="emerald">
          <span class="live-dot" aria-hidden="true"></span>
          Live
        </span>
        <p class="mission-task truncate" title="${safeTask}">${safeTask}</p>
      </div>

      <div class="telemetry-capsule" role="group" aria-label="Fleet telemetry summary">
        <div class="metric">
          <span class="eyebrow">Fleet Score</span>
          <div class="metric-value-row">
            <span class="fleet-score tnum">${escapeHtml(formatScore(mission.fleet_score))}</span>
            <span class="fleet-meta tnum">${escapeHtml(fleetMeta)}</span>
          </div>
        </div>
        <div class="metric-divider" aria-hidden="true"></div>
        <div class="metric metric--inspection">
          <div class="metric-label-row">
            <span class="eyebrow">Next Agent Inspection</span>
            <span class="countdown tnum">${escapeHtml(formatCountdown(mission.next_inspection_seconds))}</span>
          </div>
          <div class="progress-track" role="progressbar" aria-label="Time remaining until next agent inspection" aria-valuemin="0" aria-valuemax="${mission.next_inspection_interval_seconds}" aria-valuenow="${mission.next_inspection_seconds}">
            <span class="progress-fill" style="transform: scaleX(${inspectionRatio.toFixed(3)})"></span>
          </div>
        </div>
      </div>

      <div class="header-actions">
        <button type="button" class="btn btn--primary">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
            <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v2.7h-2.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          Audit Now
        </button>
        <button type="button" class="btn btn--secondary">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
            <path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          New Mission
        </button>
        <button type="button" class="btn btn--danger">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
            <rect x="4.2" y="4.2" width="7.6" height="7.6" rx="1.4" stroke="currentColor" stroke-width="1.5" />
          </svg>
          Stop Fleet
        </button>
      </div>
    </div>
  </header>

  <main id="main-content" class="studio-shell">
    <section class="mission-intro" aria-labelledby="fleet-heading">
      <div>
        <p class="eyebrow">Release Readiness Mission · ${escapeHtml(formatCount(mission.agents.length))} agents</p>
        <h2 id="fleet-heading" class="section-title scroll-target">Agent Fleet</h2>
        <p class="section-subtitle">Audited by <span translate="no">DeepSeek V4.1</span> · drift threshold <span class="tnum">${escapeHtml(formatScore(mission.drift_alert_threshold))}</span> · cadence every <span class="tnum">${escapeHtml(formatCount(mission.next_inspection_interval_seconds))}&nbsp;s</span>.</p>
      </div>
      <div class="intro-chips">
        <span class="stat-chip">Drift threshold <strong class="tnum">${escapeHtml(formatScore(mission.drift_alert_threshold))}</strong></span>
        <span class="stat-chip">Audit cadence <strong class="tnum">${escapeHtml(formatCount(mission.next_inspection_interval_seconds))}&nbsp;s</strong></span>
      </div>
    </section>

    <section class="agent-grid" aria-label="Agent fleet cards">${agentCards}
    </section>

    <section class="voice-console scroll-target" aria-labelledby="voice-heading">
      <div class="voice-main">
        <div class="voice-top">
          <div class="voice-identity">
            <span class="voice-icon" aria-hidden="true">
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" focusable="false">
                <rect x="7" y="2.5" width="6" height="10" rx="3" stroke="currentColor" stroke-width="1.5" />
                <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5M7.5 17.5h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </span>
            <div>
              <p class="voice-eyebrow">Hands-free orchestration</p>
              <h2 id="voice-heading" class="voice-title">Voice Commander</h2>
            </div>
          </div>
          <div class="voice-status">
            <div class="waveform" aria-hidden="true">
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
            </div>
            <span class="voice-state">Speaking briefing…</span>
          </div>
        </div>

        <p class="voice-copy">Ask for a fleet audit, reprioritize work, or redirect a drifting agent without leaving the cockpit.</p>

        <div class="voice-controls">
          <button type="button" class="btn btn--console-primary">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
              <path d="M6 3.5 3.5 6v4L6 12.5M3.5 8h3l2.5 2.5v-5L6.5 8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Mute
          </button>
          <button type="button" class="btn btn--console-secondary">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
              <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
            End Briefing
          </button>
          <span class="voice-models"><span translate="no">ElevenLabs</span> voice · <span translate="no">DeepSeek</span> audit · <span translate="no">Nemotron</span> LDM</span>
        </div>

        <div class="voice-fallback">
          <label class="sr-only" for="voice-command-input">Ask the Voice Commander…</label>
          <input id="voice-command-input" name="voiceCommand" type="text" autocomplete="off" placeholder="Ask the Commander…">
          <button type="button" class="btn btn--console-secondary">Send</button>
        </div>
      </div>

      <div class="transcript" role="log" aria-live="polite" aria-label="Voice Commander transcript">
        <div class="transcript-head">
          <span class="eyebrow">Transcript</span>
          <span class="transcript-meta tnum">${escapeHtml(formatCount(mission.transcript.length))} turns</span>
        </div>${transcriptEntries}
      </div>
    </section>

    <div class="lower-grid">
      <section class="panel scroll-target" aria-labelledby="telemetry-heading">
        <header class="panel-head">
          <div>
            <p class="eyebrow">Mission stream</p>
            <h2 id="telemetry-heading" class="panel-title">Live Telemetry Log</h2>
          </div>
          <span class="pill" data-tone="emerald">
            <span class="live-dot" aria-hidden="true"></span>
            Streaming
          </span>
        </header>
        <ul class="telemetry-list" aria-live="polite">${telemetryItems}
        </ul>
      </section>

      <section class="panel scroll-target" aria-labelledby="priorities-heading">
        <header class="panel-head">
          <div>
            <p class="eyebrow">Ranked intent</p>
            <h2 id="priorities-heading" class="panel-title">Mission Priorities</h2>
          </div>
          <span class="count-badge tnum">${escapeHtml(formatCount(mission.priorities.length))} ranked</span>
        </header>
        <ol class="priority-list">${priorityItems}
        </ol>
        <footer class="priorities-foot">
          <p>Say <span class="quote-chip">“Reprioritize the fleet…”</span> to the Voice Commander.</p>
        </footer>
      </section>
    </div>

  </main>

  <footer class="studio-footer">
    <div class="studio-footer-inner">
      <p>Direction 3 preview · Minimalist Light Studio · <span translate="no">VoiceTower</span> standalone showcase</p>
      <p>Model stack: <span translate="no">DeepSeek</span> · <span translate="no">Nemotron</span> · <span translate="no">ElevenLabs</span></p>
    </div>
  </footer>
</body>
</html>`;
}

export const MINIMALIST_LIGHT_STUDIO_HTML = renderMinimalistLightStudioHtml();

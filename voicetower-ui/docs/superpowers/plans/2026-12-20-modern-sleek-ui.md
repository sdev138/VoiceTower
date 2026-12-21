# VoiceTower Modern Sleek UI & Web Guidelines Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `voicetower-ui` into the **Obsidian Precision Cockpit (Direction 1)** with full `@web-design-guidelines` compliance and 100% functional parity, plus create a standalone Direction 3 showcase at `demo/Minimalist-Light-Studio-Demo.ts`.

**Architecture:** Extract shared `Intl`-based formatting helpers (`lib/format.ts`), overhaul global design tokens and self-hosted fonts (`Space Grotesk` display, `Geist` UI sans, `JetBrains Mono` telemetry) in `app/layout.tsx` and `app/globals.css`, then update all 9 components across disjoint parallel lanes implemented by **DeepSeek V4.1 Flash 1214** (`nexus-fireworks/accounts/fireworks/models/deepseek-v4p1-flash-1214`) and reviewed by **Gemini 4 Neon**. A standalone strict TypeScript module in `demo/Minimalist-Light-Studio-Demo.ts` provides a complete Direction 3 (Minimalist Light Studio) token system and self-contained HTML preview without adding any Next.js route.

**Tech Stack:** Next.js 16.5.3 (`cacheComponents`, `partialPrefetching`, `next/font/google`), React 19.3.1, Tailwind CSS 4.3.3, TypeScript 5 (`strict: true`), `lucide-react`, `@elevenlabs/react`, `node:test` + `node:assert/strict` executed via Bun 1.3.14 (`bun test`).

**Spec:** `docs/superpowers/specs/2026-12-20-modern-sleek-ui-design.md`

---

## Global Constraints

- Preserve 100% of existing functionality: `lib/api.ts`, `lib/types.ts`, SSE listeners, URL query state (`?agent=&tab=`), all 7 ElevenLabs client tools, mission launcher presets, agent controls, inspector tabs, priorities CRUD, and confirmation/redirect modals.
- Preserve the exact header label `"Next Agent Inspection"` in `components/TelemetryHeader.tsx`.
- Do NOT edit anything under `voicetower-backend/`.
- Do NOT install new npm dependencies.
- Zero `transition: all` / `transition-all` anywhere in CSS or TSX — always list transitioned properties explicitly.
- Animate compositor properties (`transform`, `opacity`) only; guard all spinning/pulsing/equalizer animations with `prefers-reduced-motion` (`motion-reduce:animate-none` and `@media (prefers-reduced-motion: reduce)`).
- Never use bare `outline-none` without a visible `focus-visible:ring-*` replacement.
- Use `…` (Unicode ellipsis), curly quotes `“` `”`, `tabular-nums` for numbers/timestamps, `translate="no"` for brand names (`VoiceTower`, `DeepSeek`, `Nemotron`, `ElevenLabs`), filenames (`MEMORY.md`, `CHANGELOG.md`, artifact names), and tool identifiers.
- Every file must compile cleanly under `bunx tsc --noEmit`, `bun run lint`, and `bun run build`.
- Working branch: `build-voicetower-mvp-antigravity-gemini-modern-sleek-ui` (commits stay here until final verified merge into `build-voicetower-mvp-antigravity`; never touch `main`).
- Implementor subagent model: `nexus-fireworks/accounts/fireworks/models/deepseek-v4p1-flash-1214`.

## Review Focus

1. **Invalid or extreme telemetry values (`null`, `NaN`, negative latencies/bytes, malformed ISO timestamps):** `lib/format.ts` helpers must return `"—"` or safe clamped values without throwing or rendering `"NaN"`, and `ScoreSparkline` must clamp scores to `[0, 1]`. *(Pinned by unit tests in Task 1 and visual guard in Task 3.)*
2. **SVG gradient ID collision across multiple `AgentCard` instances:** Multiple cards rendering `ScoreSparkline` simultaneously must use React `useId()` for `<linearGradient>` IDs so area fills never break when one card unmounts or filters. *(Pinned in Task 3.)*
3. **Stacked overlay `Escape` key collision:** Pressing `Escape` when `RedirectModal`, `ConfirmDialog`, or modal `MissionLauncher` is open above `AgentInspector` must dismiss ONLY the topmost modal, keeping `AgentInspector` open (`disableEscape` prop). *(Pinned in Task 4 and Task 5.)*
4. **Priority deletion undo timer & rapid-action safety:** Deleting a priority, triggering Undo, deleting another priority before 6 seconds elapse, or unmounting mid-window must cleanly clear prior timers and restore the exact item at its previous rank without duplicating IDs. *(Pinned in Task 4.)*
5. **HTML safety & strict TS/Next.js prerender compliance for Direction 3 demo:** `demo/Minimalist-Light-Studio-Demo.ts` must HTML-escape dynamic text, include `color-scheme: light` and `prefers-reduced-motion`, add no Next.js route, and pass `bun test`, `tsc --noEmit`, `eslint`, and `next build`. *(Pinned by unit tests in Task 2 and full build/smoke check in Task 5.)*

---

## Execution Schedule (Disjoint Parallel Waves)

- **Wave 1 (Parallel):** Task 1 (`lib/format.ts`, `app/*`) + Task 2 (`demo/Minimalist-Light-Studio-Demo.ts`)
- **Wave 2 (Parallel, after Wave 1):** Task 3 (`ScoreSparkline`, `TelemetryHeader`, `AgentCard`) + Task 4 (`AgentInspector`, `VoiceDock`, `PrioritiesPanel`)
- **Wave 3 (Sequential, after Wave 2):** Task 5 (`MissionLauncher`, `Modals`, `MissionControl`) + Full Verification & Local Smoke Test

---

### Task 1: Shared Formatters & Obsidian Precision Cockpit Foundation (Lane A)

**Files:**
- Create: `lib/format.ts`
- Create: `lib/__tests__/format.test.ts`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `next/font/google` (`Geist`, `JetBrains_Mono`, `Space_Grotesk`), `components/MissionControl`
- Produces:
  - `lib/format.ts`:
    - `export function formatScore(score: number | null | undefined): string`
    - `export function formatEventTime(iso: string): string`
    - `export function formatCount(value: number): string`
    - `export function formatBytes(bytes: number): string`
    - `export function formatLatencyMs(ms: number | null | undefined): string`
    - `export function formatModelLabel(modelId?: string | null): string`
  - `app/globals.css` classes & variables:
    - CSS vars: `--vt-bg`, `--vt-surface`, `--vt-surface-elevated`, `--vt-surface-inset`, `--vt-border`, `--vt-border-strong`, `--vt-ink`, `--vt-ink-secondary`, `--vt-ink-muted`, `--vt-accent`, `--vt-ok`, `--vt-warn`, `--vt-danger`
    - Theme fonts: `--font-display`, `--font-sans`, `--font-mono`
    - Classes: `.vt-canvas`, `.vt-panel`, `.vt-panel-glass`, `.vt-scroll`, `.vt-scroll-target`, `.vt-eq-bar`

- [ ] **Step 1: Write failing unit tests for `lib/format.ts`**

Create `lib/__tests__/format.test.ts`:

```ts
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatBytes,
  formatCount,
  formatEventTime,
  formatLatencyMs,
  formatModelLabel,
  formatScore,
} from "../format";

describe("lib/format", () => {
  it("formats alignment scores with 2 decimals and handles null/NaN", () => {
    assert.equal(formatScore(0.9), "0.90");
    assert.equal(formatScore(1), "1.00");
    assert.equal(formatScore(0.456), "0.46");
    assert.equal(formatScore(null), "—");
    assert.equal(formatScore(undefined), "—");
    assert.equal(formatScore(Number.NaN), "—");
  });

  it("formats latency in milliseconds with non-breaking space and handles invalid inputs", () => {
    assert.equal(formatLatencyMs(245), "245\u00A0ms");
    assert.equal(formatLatencyMs(1250), "1,250\u00A0ms");
    assert.equal(formatLatencyMs(null), "—");
    assert.equal(formatLatencyMs(-10), "—");
    assert.equal(formatLatencyMs(Number.NaN), "—");
  });

  it("formats byte sizes with non-breaking space and clamps negatives", () => {
    assert.equal(formatBytes(0), "0\u00A0B");
    assert.equal(formatBytes(-42), "0\u00A0B");
    assert.equal(formatBytes(512), "512\u00A0B");
    assert.equal(formatBytes(2048), "2.0\u00A0KB");
    assert.equal(formatBytes(1_572_864), "1.5\u00A0MB");
  });

  it("formats counts using Intl.NumberFormat", () => {
    assert.equal(formatCount(8), "8");
    assert.equal(formatCount(1200), "1,200");
  });

  it("formats valid ISO timestamps and safely handles invalid strings", () => {
    const out = formatEventTime("2026-12-20T18:03:33.000Z");
    assert.ok(out.length >= 5 && out !== "Invalid Date");
    assert.equal(formatEventTime("not-a-date"), "");
  });

  it("formats Fireworks model IDs cleanly with sensible fallback", () => {
    assert.equal(
      formatModelLabel("accounts/fireworks/models/deepseek-v4p1-flash-1017"),
      "DeepSeek V4.1 Flash 1017"
    );
    assert.equal(
      formatModelLabel("accounts/fireworks/models/deepseek-v4p1-flash-1214"),
      "DeepSeek V4.1 Flash 1214"
    );
    assert.equal(formatModelLabel(null), "DeepSeek V4.1");
    assert.equal(formatModelLabel(""), "DeepSeek V4.1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test lib/__tests__/format.test.ts`
Expected: FAIL with module-not-found for `../format`.

- [ ] **Step 3: Implement `lib/format.ts`**

Create `lib/format.ts`:

```ts
const scoreFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const intFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 0,
});

const oneDecimalFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || !Number.isFinite(score)) {
    return "—";
  }
  return scoreFormatter.format(score);
}

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return intFormatter.format(value);
}

export function formatLatencyMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) {
    return "—";
  }
  return `${intFormatter.format(Math.round(ms))}\u00A0ms`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0\u00A0B";
  }
  if (bytes < 1024) {
    return `${intFormatter.format(Math.round(bytes))}\u00A0B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${oneDecimalFormatter.format(kb)}\u00A0KB`;
  }
  const mb = kb / 1024;
  return `${oneDecimalFormatter.format(mb)}\u00A0MB`;
}

export function formatEventTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  try {
    return timeFormatter.format(date);
  } catch {
    return "";
  }
}

export function formatModelLabel(modelId?: string | null): string {
  if (!modelId || !modelId.trim()) {
    return "DeepSeek V4.1";
  }
  const slug = modelId.trim().split("/").pop() ?? modelId.trim();
  const normalized = slug
    .replace(/^deepseek-v(\d+)p(\d+)/i, "DeepSeek V$1.$2")
    .replaceAll("-", " ")
    .replace(/\bflash\b/gi, "Flash")
    .replace(/\bpro\b/gi, "Pro")
    .replace(/\binstruct\b/gi, "Instruct")
    .replace(/\s+/g, " ")
    .trim();
  return normalized || "DeepSeek V4.1";
}
```

- [ ] **Step 4: Run `lib/__tests__/format.test.ts` to verify pass**

Run: `bun test lib/__tests__/format.test.ts`
Expected: PASS (all 6 test cases green).

- [ ] **Step 5: Update `app/globals.css`, `app/layout.tsx`, and `app/page.tsx`**

Update `app/globals.css`:

```css
@import "tailwindcss";

:root {
  color-scheme: dark;
  --vt-bg: #06080c;
  --vt-surface: #0b0f17;
  --vt-surface-elevated: #121824;
  --vt-surface-inset: #080b12;
  --vt-border: #1e2636;
  --vt-border-strong: #2c374d;
  --vt-ink: #f1f5f9;
  --vt-ink-secondary: #94a3b8;
  --vt-ink-muted: #64748b;
  --vt-accent: #38bdf8;
  --vt-ok: #34d399;
  --vt-warn: #fbbf24;
  --vt-danger: #fb7185;
}

@theme inline {
  --color-background: var(--vt-bg);
  --color-foreground: var(--vt-ink);
  --font-display: var(--font-space-grotesk), var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace;
}

html {
  scroll-padding-top: 5.5rem;
}

@media (pointer: fine) {
  html {
    overscroll-behavior: none;
  }
}

body {
  background-color: var(--vt-bg);
  color: var(--vt-ink);
  font-family: var(--font-sans);
  overflow-x: hidden;
}

button,
a,
[role="tab"] {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

.vt-scroll-target {
  scroll-margin-top: 5.5rem;
}

.vt-canvas {
  background-color: var(--vt-bg);
  background-image:
    radial-gradient(ellipse 70% 42% at 50% -8%, rgba(56, 189, 248, 0.075), transparent 65%),
    radial-gradient(rgba(148, 163, 184, 0.09) 1px, transparent 1px);
  background-size: 100% 100%, 28px 28px;
}

.vt-panel {
  background-color: rgba(11, 15, 23, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.12);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.055),
    0 10px 28px -18px rgba(0, 0, 0, 0.72);
}

.vt-panel-glass {
  background-color: rgba(8, 11, 18, 0.82);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: inset 0 -1px 0 rgba(148, 163, 184, 0.12);
}

.vt-scroll::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.vt-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.vt-scroll::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}

.vt-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.7);
}

@keyframes vt-eq {
  0%, 100% {
    transform: scaleY(0.32);
    opacity: 0.6;
  }
  50% {
    transform: scaleY(1);
    opacity: 1;
  }
}

.vt-eq-bar {
  transform-origin: center;
  animation: vt-eq 0.9s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .vt-eq-bar {
    animation: none;
  }
}
```

Update `app/layout.tsx`:

```tsx
import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VoiceTower — AI Agent Mission Control",
  description:
    "Monitor autonomous DeepSeek agent fleets, score on-task alignment every minute with NVIDIA Nemotron 3.5 Decision 8B, and steer operations by voice with ElevenLabs.",
};

export const viewport: Viewport = {
  themeColor: "#06080c",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${geistSans.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#06080c] text-slate-100 font-sans selection:bg-sky-400/30 selection:text-sky-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sky-400 focus:px-3.5 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06080c]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
```

Update `app/page.tsx`:

```tsx
import { Suspense } from "react";
import { MissionControl } from "@/components/MissionControl";

function LoadingFallback() {
  return (
    <div className="vt-canvas flex min-h-screen items-center justify-center px-6">
      <div
        role="status"
        aria-live="polite"
        className="vt-panel flex items-center gap-3 rounded-2xl px-5 py-3.5 text-sm text-slate-300"
      >
        <span
          className="h-2 w-2 rounded-full bg-sky-400"
          aria-hidden="true"
        />
        <span>
          Loading <span translate="no">VoiceTower</span> Mission Control…
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <MissionControl />
    </Suspense>
  );
}
```

- [ ] **Step 6: Verify Task 1**

Run: `bun test lib/__tests__/format.test.ts && bunx tsc --noEmit && bun run lint`
Expected: All pass with 0 errors.

- [ ] **Step 7: Commit Task 1**

```bash
git add lib/format.ts lib/__tests__/format.test.ts app/globals.css app/layout.tsx app/page.tsx
git commit -m "feat(ui): add obsidian precision foundation and Intl format helpers"
```

---

### Task 2: Standalone Direction 3 Showcase — `demo/Minimalist-Light-Studio-Demo.ts` (Lane E)

**Files:**
- Create: `demo/Minimalist-Light-Studio-Demo.ts`
- Create: `demo/__tests__/minimalist-light-studio-demo.test.ts`

**Interfaces:**
- Consumes: None (self-contained pure TypeScript module; adds no Next.js route)
- Produces:
  - `export interface MinimalistLightStudioTheme`
  - `export const minimalistLightStudioTheme: MinimalistLightStudioTheme`
  - `export const minimalistLightStudioMockMission`
  - `export function renderMinimalistLightStudioHtml(): string`
  - `export const MINIMALIST_LIGHT_STUDIO_HTML: string`

- [ ] **Step 1: Write failing unit tests for `demo/Minimalist-Light-Studio-Demo.ts`**

Create `demo/__tests__/minimalist-light-studio-demo.test.ts`:

```ts
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MINIMALIST_LIGHT_STUDIO_HTML,
  minimalistLightStudioMockMission,
  minimalistLightStudioTheme,
  renderMinimalistLightStudioHtml,
} from "../Minimalist-Light-Studio-Demo";

describe("demo/Minimalist-Light-Studio-Demo", () => {
  it("exports Direction 3 porcelain/alabaster palette and ink contrast tokens", () => {
    assert.equal(minimalistLightStudioTheme.name, "Minimalist Light Studio");
    assert.equal(minimalistLightStudioTheme.palette.canvas, "#F7F8FA");
    assert.equal(minimalistLightStudioTheme.palette.surface, "#FFFFFF");
    assert.equal(minimalistLightStudioTheme.palette.inkPrimary, "#0F172A");
    assert.equal(minimalistLightStudioTheme.palette.voiceConsoleBg, "#0F172A");
  });

  it("provides realistic 3-agent mock mission including a drifting agent", () => {
    assert.equal(minimalistLightStudioMockMission.agents.length, 3);
    assert.ok(
      minimalistLightStudioMockMission.agents.some((a) => a.status === "drifting")
    );
    assert.ok(minimalistLightStudioMockMission.priorities.length >= 3);
  });

  it("renders a valid standalone light-mode HTML5 preview adhering to web design guidelines", () => {
    const html = renderMinimalistLightStudioHtml();
    assert.equal(html, MINIMALIST_LIGHT_STUDIO_HTML);
    assert.ok(html.startsWith("<!DOCTYPE html>"));
    assert.ok(html.includes('name="theme-color" content="#F7F8FA"'));
    assert.ok(html.includes("color-scheme: light"));
    assert.ok(html.includes("prefers-reduced-motion: reduce"));
    assert.ok(html.includes("Next Agent Inspection"));
    assert.ok(html.includes("Voice Commander"));
    assert.ok(html.includes("tabular-nums"));
    assert.ok(html.includes('translate="no"'));
    assert.ok(html.includes("<svg"));
    assert.ok(!html.includes("transition: all"));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test demo/__tests__/minimalist-light-studio-demo.test.ts`
Expected: FAIL with module-not-found for `../Minimalist-Light-Studio-Demo`.

- [ ] **Step 3: Implement `demo/Minimalist-Light-Studio-Demo.ts`**

Create `demo/Minimalist-Light-Studio-Demo.ts` containing:
- Strict typed `minimalistLightStudioTheme` (`#F7F8FA` alabaster porcelain canvas, `#FFFFFF` architectural cards, `#F1F5F9` elevated tint, `#E2E8F0` hairline borders, `#0F172A` primary graphite ink, `#475569` secondary slate, `#64748B` muted slate, `#0F172A` high-contrast Voice Commander console with `#F8FAFC` foreground, refined emerald/amber/rose light-mode semantic surfaces, `Space Grotesk` / `Geist` / `JetBrains Mono`).
- `minimalistLightStudioMockMission` with 3 realistic agents (Security Auditor `0.94` Working, API Architect `0.38` Drifting, Incident Runbook Lead `0.86` Working), score sparkline arrays, `CHANGELOG.md` snippets, 3 ranked priorities, telemetry log events, and a Voice Commander transcript showing a user turn, tool call chip (`redirect_agent`), and commander response.
- Pure HTML escaping helper `escapeHtml(value: string): string` and pure SVG sparkline renderer `renderSparklineSvg(scores: number[], threshold: number, stroke: string): string` (with inline gradient area wash, dashed threshold line, and endpoint circle).
- `renderMinimalistLightStudioHtml()` returning a complete standalone responsive HTML5 + CSS showcase faithfully visualizing VoiceTower in Direction 3 (Porcelain frosted sticky header with `<h1>` `VoiceTower`, Fleet Score `0.73`, `"Next Agent Inspection"` `00:38` `scaleX` progress bar, 3 white architectural Agent Cards, Live Telemetry Log, high-contrast dark-ink `#0F172A` Voice Commander console with 5-bar waveform, and Mission Priorities). Includes `color-scheme: light`, `<meta name="theme-color" content="#F7F8FA">`, `prefers-reduced-motion: reduce`, `tabular-nums`, `focus-visible`, `translate="no"`, and zero `transition: all`.
- `export const MINIMALIST_LIGHT_STUDIO_HTML = renderMinimalistLightStudioHtml();`.

- [ ] **Step 4: Verify Task 2**

Run: `bun test demo/__tests__/minimalist-light-studio-demo.test.ts && bunx tsc --noEmit && bun run lint`
Expected: All pass with 0 errors.

- [ ] **Step 5: Commit Task 2**

```bash
git add demo/Minimalist-Light-Studio-Demo.ts demo/__tests__/minimalist-light-studio-demo.test.ts
git commit -m "feat(demo): add standalone Minimalist Light Studio UI showcase"
```

---

### Task 3: Core Telemetry — `ScoreSparkline`, `TelemetryHeader`, `AgentCard` (Lane B)

**Files:**
- Modify: `components/ScoreSparkline.tsx`
- Modify: `components/TelemetryHeader.tsx`
- Modify: `components/AgentCard.tsx`

**Interfaces:**
- Consumes:
  - `lib/format.ts`: `formatScore`, `formatCount`
  - `lib/types.ts`: `AgentSummary`, `Mission`
  - `app/globals.css`: `.vt-panel`, `.vt-panel-glass`
- Produces:
  - `components/ScoreSparkline.tsx`:
    - `export function getScoreTone(score: number | null): { text: string; stroke: string; fillStart: string; bg: string; border: string; edge: string; label: string }`
    - `export function ScoreSparkline(props: { scores: number[]; width?: number; height?: number; threshold?: number })`
  - `components/TelemetryHeader.tsx`:
    - `export function TelemetryHeader(props: { mission: Mission; secondsToAudit: number | null; streamConnected: boolean; auditing: boolean; onAuditNow: () => void; onNewMission: () => void; onStopMission: () => void })`
  - `components/AgentCard.tsx`:
    - `export function AgentCard(props: { agent: AgentSummary; selected: boolean; driftThreshold?: number; onInspect: () => void; onRedirect: () => void; onTogglePause: () => void; onSimulateDrift: () => void })`

- [ ] **Step 1: Upgrade `components/ScoreSparkline.tsx`**

Key implementation requirements:
- Use `useId()` from React to generate a collision-free SVG `<linearGradient id={gradId}>` per mounted sparkline.
- Clamp every score to `[0, 1]` and clamp `threshold` (default `0.6`) to `[0, 1]` before computing SVG Y coordinates.
- Render:
  - Subtle vertical gradient polygon wash (`<path>` or `<polygon>`) from `tone.fillStart` (`0.22` opacity) to transparent beneath the polyline.
  - Dashed hairline threshold line at `thresholdY` (`stroke="rgba(148, 163, 184, 0.25)"`).
  - Crisp polyline (`stroke={tone.stroke}`, `strokeWidth="1.75"`, round caps/joins).
  - Subtle outer halo circle (`r="4.5"`, `fillOpacity="0.18"`) + solid terminal point (`r="2.4"`) on the last point.
- Update `getScoreTone(score)` to return obsidian-calibrated tones including `fillStart` (hex/rgba) and `edge` (2px left status rail class like `"bg-emerald-400"`, `"bg-amber-400"`, `"bg-rose-400"`, `"bg-slate-600"`).
- Empty state: sleek dashed baseline pill `"Awaiting Audit"` in `font-mono text-[10px] text-slate-500`.

- [ ] **Step 2: Upgrade `components/TelemetryHeader.tsx`**

Key implementation requirements:
- Sticky `.vt-panel-glass` header with safe-area padding (`pt-[max(0.75rem,env(safe-area-inset-top))]`, `pl-[max(1rem,env(safe-area-inset-left))]`, `pr-[max(1rem,env(safe-area-inset-right))]`).
- Render a real `<h1>` for the brand wordmark (`font-display text-sm font-semibold tracking-[-0.02em] text-slate-50`, `translate="no"`) beside a sleek static brand emblem (NO infinite `.vt-pulse-ring` autoplay loop!) and crisp `Live` / `Syncing` status pill.
- Truncated mission task underneath (`min-w-0 truncate text-xs text-slate-400`, `title={mission.task}`).
- Unified obsidian segmented telemetry capsule (`rounded-xl border border-white/[0.08] bg-[#080B12]/90`):
  - **Fleet Score** using `formatScore(mission.fleet_score)` in `font-display text-lg font-semibold tabular-nums` + `formatCount` for active/drifting/paused counts.
  - Vertical hairline divider (`bg-white/[0.08]`).
  - **Next Agent Inspection** (exact label preserved!) + `mm:ss` countdown (`tabular-nums`) + **compositor-only progress bar**:
    ```tsx
    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
      <div
        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-transform duration-700 ease-linear"
        style={{ transform: `scaleX(${progressRatio})` }}
      />
    </div>
    ```
    where `progressRatio` is clamped `0..1`.
- Action buttons:
  - `Audit Now`: refined sky-tinted primary button with `RefreshCw` (`animate-spin motion-reduce:animate-none` when `auditing`), `focus-visible:ring-2 focus-visible:ring-sky-400`.
  - `New Mission`: sleek elevated obsidian button (`border-white/[0.1] bg-[#121824]`).
  - `Stop Fleet`: restrained rose button when `mission.status === "running"`, visible label `"Stop Fleet"` (no mismatched `aria-label`).
- Zero `transition-all`.

- [ ] **Step 3: Upgrade `components/AgentCard.tsx`**

Key implementation requirements:
- Accept `driftThreshold?: number` and forward `threshold={driftThreshold}` to `<ScoreSparkline />`.
- `.vt-panel` card with `relative overflow-hidden rounded-2xl p-4 transition-[border-color,background-color,box-shadow]` + crisp **2px left semantic edge rail** (`absolute inset-y-3 left-0 w-0.5 rounded-full`) reflecting status (`drifting` → `bg-rose-400`, `working` → `bg-emerald-400`, `paused` → `bg-amber-400`, `stopped` → `bg-slate-600`, else `bg-sky-400`).
- Selected state: crisp sky hairline + subtle outer ring (`border-sky-400/55 ring-1 ring-sky-400/25 bg-[#0F1521]`); drifting state: subtle rose edge highlight (`border-rose-400/40 bg-[#140B11]/90 hover:border-rose-400/60`).
- Header: `#index` mono pill, `font-display text-[15px] font-semibold tracking-[-0.015em] text-slate-50 truncate` `<h3>`, role subtitle (`text-xs text-slate-400 truncate`), and refined status pill.
- Inset telemetry band (`rounded-xl border border-white/[0.06] bg-[#070A10]/85 px-3.5 py-2.5`): `LDM Alignment` eyebrow, `font-display text-2xl font-semibold tabular-nums` score via `formatScore(agent.latest_score)`, drift reason pill/label, and `<ScoreSparkline scores={agent.score_history} threshold={driftThreshold} />`.
- Body: `Current Action · Step {formatCount(agent.step_count)}` + 2-line clamped text; sleek single-line `CHANGELOG.md` (`translate="no"`) entry separated cleanly without excessive box nesting; amber drift-injected badge when active.
- Footer toolbar (`border-t border-white/[0.06] pt-3`): `Inspect` (clean elevated trigger) and `Redirect` on left; compact `Pause`/`Resume` icon button (`aria-label`) + `Drift` button on right (clean accessible labels, explicit `transition-colors`, `focus-visible:ring-2`).

- [ ] **Step 4: Verify Task 3**

Run: `bunx tsc --noEmit && bun run lint`
Expected: 0 errors, 0 warnings.

- [ ] **Step 5: Commit Task 3**

```bash
git add components/ScoreSparkline.tsx components/TelemetryHeader.tsx components/AgentCard.tsx
git commit -m "feat(ui): polish TelemetryHeader, AgentCard, and gradient ScoreSparkline"
```

---

### Task 4: Deep Inspection & Live Controls — `AgentInspector`, `VoiceDock`, `PrioritiesPanel` (Lane C)

**Files:**
- Modify: `components/AgentInspector.tsx`
- Modify: `components/VoiceDock.tsx`
- Modify: `components/PrioritiesPanel.tsx`

**Interfaces:**
- Consumes:
  - `lib/format.ts`: `formatBytes`, `formatCount`, `formatEventTime`, `formatLatencyMs`, `formatScore`
  - `components/ScoreSparkline.tsx`: `getScoreTone`
  - `lib/api.ts`, `lib/types.ts`, `@elevenlabs/react`
- Produces:
  - `components/AgentInspector.tsx`:
    - `export type InspectorTab = "activity" | "memory" | "changelog" | "artifacts" | "audits"`
    - `export function AgentInspector(props: { detail: AgentDetail | null; loading: boolean; activeTab: InspectorTab; disableEscape?: boolean; onTabChange: (tab: InspectorTab) => void; onClose: () => void; onSendDirective: (agentId: string, instruction: string) => Promise<void> })`
  - `components/VoiceDock.tsx`:
    - `export function VoiceDock(props: { missionId: string | null; elevenlabsConfigured: boolean; onDataMutated: (kind?: "priorities" | "agents" | "audit") => void })`
  - `components/PrioritiesPanel.tsx`:
    - `export function PrioritiesPanel(props: { priorities: PriorityItem[]; highlight: boolean; onReplace: (next: Array<{ id?: string; title: string; description?: string; status?: "pending" | "active" | "done" }>) => Promise<void> })`

- [ ] **Step 1: Upgrade `components/AgentInspector.tsx`**

Key implementation requirements:
- Accept `disableEscape = false` prop; only bind/trigger the window `Escape` close listener when `!disableEscape`.
- `.vt-panel` elevated obsidian drawer (`overscroll-contain`) with refined sticky header, `font-display` agent name, tabular score badge (`formatScore`), and close button (`aria-label="Close inspector"`).
- Inline directive form:
  - `directiveInputRef` for focusing on validation error.
  - Submit button stays enabled until `sending` starts (so clicking Submit on empty input focuses the input and shows an inline field-adjacent error message `"Enter a directive to redirect this agent."` with `role="alert"`).
  - Show inline error if `onSendDirective` rejects.
  - Render `<Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />` while `sending`.
  - `autoComplete="off"` on input, placeholder ending in `…`.
- Full WAI-ARIA tablist (`Activity`, `MEMORY.md`, `CHANGELOG.md`, `Artifacts`, `LDM Audits`):
  - Each tab button has `id={`inspector-tab-${tab.id}`}`, `aria-controls={`inspector-panel-${tab.id}`}`, `tabIndex={active ? 0 : -1}`, and `onKeyDown` handling `ArrowLeft`, `ArrowRight`, `Home`, `End` (updating active tab and moving focus to the newly selected tab button via refs).
  - Wrap `MEMORY.md` and `CHANGELOG.md` tab labels + headings/filenames with `translate="no"`.
  - Content area uses `role="tabpanel"`, `id={`inspector-panel-${activeTab}`}`, `aria-labelledby={`inspector-tab-${activeTab}`}`, `tabIndex={0}`.
- Use `formatEventTime`, `formatBytes`, `formatLatencyMs`, and `formatScore` across Activity, Artifacts, and LDM Audits tabs.

- [ ] **Step 2: Upgrade `components/VoiceDock.tsx`**

Key implementation requirements:
- Preserve 100% of `ConversationProvider`, `useConversation`, `getVoiceSignedUrl`, `startSession`, `endSession`, `setMuted`, `sendUserMessage`, and all 7 `clientTools` (`get_fleet_status`, `get_agent_detail`, `redirect_agent`, `control_agent`, `list_priorities`, `update_priorities`, `run_alignment_check`) unchanged in behavior.
- Frosted obsidian Acoustic Console (`.vt-panel`) with sleek top indicator header, `font-display` `<h2>` (`Voice Commander`), live connection status text, and a **5-bar precision voice waveform** (`[0, 1, 2, 3, 4]` with varied heights) using `.vt-eq-bar` ONLY when `isConnected && (conversation.isSpeaking || !conversation.isMuted)` (stopped under `prefers-reduced-motion`).
- Primary standby button: luminous sky-400/500 full-width CTA (`Start Voice Briefing`) with `<Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />` when `isConnecting`.
- Auto-scroll transcript container (`transcriptEndRef` or scroll container `scrollTo`) whenever `transcript.length` increases, checking `window.matchMedia("(prefers-reduced-motion: reduce)").matches` for `"auto"` vs `"smooth"`.
- Tool call entries display crisp sky-tinted chips with `<span translate="no">` around `item.toolName`.
- Retain curly quotes `“` `”`, `…` placeholders, `aria-live="polite"`, and `autoComplete="off"`.

- [ ] **Step 3: Upgrade `components/PrioritiesPanel.tsx`**

Key implementation requirements:
- Sleek `.vt-panel` card with sky highlight border when `highlight` is true, `font-display` `<h2>` (`Mission Priorities`), and `formatCount(priorities.length)` count chip.
- Clean accessible `aria-label`s on Up/Down/Remove buttons without raw straight double-quotes (e.g., `Move ${p.title} up`, `Move ${p.title} down`, `Remove ${p.title}`).
- **Safe Destructive Removal with 6-second Undo Banner:**
  - Maintain `pendingUndo: { item: PriorityItem; index: number } | null` and a ref `undoTimerRef` (cleared on unmount, on Undo, on new remove, or on add/reorder).
  - When user clicks Remove on item at index `idx`:
    - Store `{ item, index: idx }` in `pendingUndo`, start a 6000ms timeout to clear `pendingUndo`, and call `onReplace(...)` removing the item.
    - Render a compact inline banner (`role="status"`, `aria-live="polite"`) showing `Removed ${pendingUndo.item.title}` with an `Undo` button (`type="button"`).
    - Clicking `Undo` clears the timer, clears `pendingUndo`, and reinserts `item` at `Math.min(index, priorities.length)` (filtering out duplicate `id` defensively) via `onReplace`.
- Add-priority form:
  - Keep submit button clickable until `saving` starts; if empty on submit, focus input (`inputRef.current?.focus()`) and render inline error `"Enter a priority title before adding."` (`role="alert"`).
  - Render inline error if `onReplace` throws, and `<Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />` inside the add button while `saving`.

- [ ] **Step 4: Verify Task 4**

Run: `bunx tsc --noEmit && bun run lint`
Expected: 0 errors, 0 warnings.

- [ ] **Step 5: Commit Task 4**

```bash
git add components/AgentInspector.tsx components/VoiceDock.tsx components/PrioritiesPanel.tsx
git commit -m "feat(ui): upgrade AgentInspector ARIA tabs, VoiceDock console, and Priorities undo flow"
```

---

### Task 5: Launchers, Modals, Orchestration Shell & Full Verification (Lane D)

**Files:**
- Modify: `components/MissionLauncher.tsx`
- Modify: `components/Modals.tsx`
- Modify: `components/MissionControl.tsx`

**Interfaces:**
- Consumes:
  - `lib/format.ts`: `formatCount`, `formatEventTime`, `formatModelLabel`, `formatScore`
  - `components/AgentCard.tsx` (`driftThreshold` prop)
  - `components/AgentInspector.tsx` (`disableEscape` prop)
  - `components/TelemetryHeader.tsx`, `components/VoiceDock.tsx`, `components/PrioritiesPanel.tsx`
- Produces:
  - Complete modern sleek VoiceTower application ready for production build and local smoke test.

- [ ] **Step 1: Upgrade `components/MissionLauncher.tsx`**

Key implementation requirements:
- Render `<h1>` when standalone (`!isModal`) and `<h2>` when `isModal`, both with `id="launcher-heading"`, `font-display text-balance`.
- When `isModal`: wrap in backdrop (`overscroll-contain`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="launcher-heading"`, `aria-describedby="launcher-description"`), handle `Escape` key to close, and close when clicking directly on the backdrop (`e.target === e.currentTarget`).
- Sleek `.vt-panel` console with specular top edge.
- Mission Objective `<textarea>` (`ref={textareaRef}`, `autoComplete="off"`, placeholder ending in `…`):
  - Place inline field-adjacent validation error directly underneath `<textarea>` (with `aria-invalid={Boolean(fieldError)}` and `aria-describedby` linking to the error message when present).
  - On submit with `< 10` characters, set `fieldError` and call `textareaRef.current?.focus()`.
  - Keep submit error (network/API failure) in a clean `role="alert"` banner above the CTA.
- Refined 3 preset quick-select buttons displaying preset title + small mono agent-count pill (`3 agents`, `4 agents`).
- Sleek segmented 1–8 agent selector buttons synced with the numeric `<input>`.
- Model stack strip wraps `DeepSeek V4.1`, `Nemotron 3.5 Decision 8B`, and `ElevenLabs` in `translate="no"`.
- Primary `Deploy Agent Fleet` CTA renders `<Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />` while `submitting`.

- [ ] **Step 2: Upgrade `components/Modals.tsx`**

Key implementation requirements:
- **`RedirectModal`:**
  - Backdrop click closes modal (`e.target === e.currentTarget`), `Escape` closes modal, `overscroll-contain`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="redirect-modal-title"`, `aria-describedby="redirect-modal-desc"`.
  - `.vt-panel` surface, `font-display` heading.
  - `<textarea>` gets `ref={textareaRef}`, `autoComplete="off"`, `aria-invalid={Boolean(error)}`, inline error + focus-on-error on invalid submit, `translate="no"` on `MEMORY.md` and `CHANGELOG.md`.
  - Submit button shows `<Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />` while `saving`.
- **`ConfirmDialog`:**
  - Backdrop click closes modal (`e.target === e.currentTarget`), `Escape` closes modal, `overscroll-contain`, `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby="confirm-dialog-title"`, `aria-describedby="confirm-dialog-desc"`.
  - `.vt-panel` surface, `font-display` heading, `Loader2` spinner while `busy`.

- [ ] **Step 3: Upgrade `components/MissionControl.tsx`**

Key implementation requirements:
- Replace `bg-zinc-950 vt-grid-bg` with `vt-canvas`.
- Use `formatEventTime`, `formatCount`, `formatModelLabel`, and `formatScore` from `@/lib/format`.
- Pass `driftThreshold={mission.drift_alert_threshold}` to each `<AgentCard />`.
- Pass `disableEscape={showNewModal || Boolean(redirectTarget) || confirmStop}` to `<AgentInspector />`.
- Fleet heading (`#fleet-heading`) and Telemetry Log heading (`#events-heading`) get `.vt-scroll-target` and `font-display`.
- Display dynamic model label `<span translate="no">{formatModelLabel(health?.fireworks_model)}</span>` + `Threshold {formatScore(mission.drift_alert_threshold)}`.
- Add `aria-live="polite"` to the Live Telemetry Log `<ul>`, and style log items cleanly inside a `.vt-panel` card with crisp status pills and `title={evt.message}` on truncated messages.
- Keep `MEMORY.md` / `CHANGELOG.md` / `voicetower-backend/.env` / `FIREWORKS_API_KEY` / `OPENROUTER_API_KEY` marked with `translate="no"`.
- Preserve EVERY state hook, SSE event listener, and callback identically.

- [ ] **Step 4: Run full unit tests, typecheck, lint, and production build**

Run:
```bash
bun test lib/__tests__/format.test.ts demo/__tests__/minimalist-light-studio-demo.test.ts && bunx tsc --noEmit && bun run lint && bun run build
```
Expected: All unit tests pass, 0 TypeScript errors, 0 ESLint errors/warnings, Next.js 16.5.3 static prerender + production build exits 0.

- [ ] **Step 5: Run `@web-design-guidelines` audit & local production smoke test**

1. Audit all modified/created files against `/home/samarthdev/.agents/skills/web-design-guidelines/references/command.md` (zero `transition-all`, zero `outline-none` without focus-visible replacement, proper headings, ARIA, reduced motion, `Intl.*`, `translate="no"`, safe areas, `overscroll-contain`).
2. Start local production server (`bun run start --port 3000` in background or timed check), verify `curl -fsS http://127.0.0.1:3000/` returns HTTP 200 and includes `#06080c` theme color, `Skip to main content`, and `VoiceTower`, then **immediately terminate the local server** cleanly and confirm port 3000 is closed.

- [ ] **Step 6: Commit Task 5, update `MEMORY.md`, and merge branch**

1. Commit Task 5 changes on `build-voicetower-mvp-antigravity-gemini-modern-sleek-ui`.
2. Prepend dated summary entry with `---` separator to `/home/samarthdev/Software_Engineering/Hackathons/FireworksAI/VoiceTower/MEMORY.md` and commit.
3. Switch to `build-voicetower-mvp-antigravity`, merge `build-voicetower-mvp-antigravity-gemini-modern-sleek-ui` cleanly (never touching `main`), verify `git status` and final checks, and delete `build-voicetower-mvp-antigravity-gemini-modern-sleek-ui`.

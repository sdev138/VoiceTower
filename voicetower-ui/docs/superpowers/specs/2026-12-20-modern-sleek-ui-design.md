# VoiceTower UI Modernization & Web Guidelines Spec

**Date:** 2026-12-20
**Branch:** `build-voicetower-mvp-antigravity-gemini-modern-sleek-ui` (merges back to `build-voicetower-mvp-antigravity`)
**Roles:**
- **Planner / Orchestrator / Reviewer:** Gemini 4 Neon (`google-ai-plan/gemini-4-neon`)
- **Implementor Subagents:** DeepSeek V4.1 Flash 1214 on Nexus Fireworks (`nexus-fireworks/accounts/fireworks/models/deepseek-v4p1-flash-1214`)

---

## 1. Objective & Hard Constraints

Transform `voicetower-ui` into a modern, sleek, precision-crafted interface adhering strictly to Vercel's **Web Interface Guidelines** (`@web-design-guidelines`), while also delivering a standalone single-file visual preview of the alternative light aesthetic.

### Non-Negotiable Preservation Rules
- **100% functional parity:** Keep all API calls (`lib/api.ts`), types (`lib/types.ts`), SSE streaming events, URL query state (`?agent=<id>&tab=<tab>`), ElevenLabs `ConversationProvider` + 7 `clientTools`, mission launcher presets, agent controls, inspector tabs, priorities CRUD, and modals working identically.
- **Preserve user customizations:** Keep `"Next Agent Inspection"` in `TelemetryHeader.tsx`.
- **No backend edits:** `voicetower-backend/` stays untouched.
- **No new npm packages:** Use installed Next.js 16.5.3 (`next/font/google`), React 19, Tailwind CSS v4, `lucide-react`, and `@elevenlabs/react`.
- **Next.js 16.5.3 compatibility:** Keep `cacheComponents: true` and `partialPrefetching: true` compiling cleanly with static prerender and zero hydration mismatches.

---

## 2. Direction 1 Design System — Obsidian Precision Cockpit (Live App)

### 2.1 Color Tokens (`app/globals.css` & `app/layout.tsx`)
| Token | Hex / Value | Role |
|---|---|---|
| `--vt-bg` | `#06080C` | Primary obsidian canvas (`viewport.themeColor`) |
| `--vt-surface` | `#0B0F17` | Primary card & panel surface |
| `--vt-surface-elevated` | `#121824` | Elevated controls, active tabs, hovered surfaces |
| `--vt-surface-inset` | `#080B12` | Inset telemetry strips, code blocks, log rows |
| `--vt-border` | `#1E2636` | Crisp 1px structural hairline border |
| `--vt-border-strong` | `#2C374D` | Hovered/focused borders & dividers |
| `--vt-ink` | `#F1F5F9` | Primary high-contrast foreground text |
| `--vt-ink-secondary` | `#94A3B8` | Secondary copy, roles, metadata |
| `--vt-ink-muted` | `#64748B` | Quiet eyebrows, timestamps, empty states |
| `--vt-accent` | `#38BDF8` | Primary interactive & live telemetry cyan |
| `--vt-ok` | `#34D399` | Working / On-Task alignment (`>= 0.75`) |
| `--vt-warn` | `#FBBF24` | Watch / Paused (`0.45–0.74`) |
| `--vt-danger` | `#FB7185` | Drifting (`< 0.45`) & destructive actions |

### 2.2 Typography (`app/layout.tsx` + `app/globals.css`)
Loaded via `next/font/google` (self-hosted, zero layout shift):
- **Display (`Space_Grotesk`, `--font-display`):** Restricted to `<h1>`, the `VoiceTower` wordmark, hero Fleet Score, and `AgentCard` alignment numerals (`letter-spacing: -0.025em`).
- **UI Body (`Geist`, `--font-geist-sans`):** Primary interface copy, buttons, labels, transcripts, directives.
- **Telemetry Mono (`JetBrains_Mono`, `--font-jetbrains-mono`):** Scores, countdowns, timestamps, step counts, tool pills, `MEMORY.md`, `CHANGELOG.md`, artifacts (`font-variant-numeric: tabular-nums`).

### 2.3 Atmospheric Surface & Layout Utilities (`app/globals.css`)
- **`.vt-canvas`:** `#06080C` background with a single soft overhead skylight (`radial-gradient(ellipse 70% 42% at 50% -8%, rgba(56, 189, 248, 0.075), transparent 65%)`) and an understated architectural micro-dot lattice (`28px × 28px`, `rgba(148, 163, 184, 0.08)`). Replaces the heavy 44px zinc grid.
- **`.vt-panel`:** `background: rgba(11, 15, 23, 0.88)`, `border: 1px solid rgba(148, 163, 184, 0.11)`, specular top-edge catchlight (`box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.055), 0 8px 24px -16px rgba(0, 0, 0, 0.65)`).
- **`.vt-panel-glass`:** Frosted sticky header & modal glass (`rgba(8, 11, 18, 0.82)` + `backdrop-filter: blur(20px)` + specular top hairline).
- **Sticky clearance & interaction baseline:**
  - `html { scroll-padding-top: 5.5rem; }` and `.vt-scroll-target { scroll-margin-top: 5.5rem; }`
  - `@media (pointer: fine) { html { overscroll-behavior: none; } }`
  - `button, a, [role="tab"] { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }`
  - `@media (prefers-reduced-motion: reduce)` halts `.vt-eq-bar` keyframes and respects Tailwind `motion-reduce:animate-none`.
  - Remove perpetual `.vt-pulse-ring` infinite autoplay loop.

---

## 3. Shared Formatting Utilities (`lib/format.ts`)

Create a focused formatting module using `Intl` APIs so every number, timestamp, latency, and file size satisfies `@web-design-guidelines`:
- `formatScore(score: number | null): string` — `Intl.NumberFormat` with 2 fraction digits; `"—"` when `null`/NaN.
- `formatEventTime(iso: string): string` — `Intl.DateTimeFormat` (`HH:MM:SS`).
- `formatCount(value: number): string` — `Intl.NumberFormat`.
- `formatBytes(bytes: number): string` — `Intl.NumberFormat` with non-breaking space (`\u00A0B`, `\u00A0KB`, `\u00A0MB`).
- `formatLatencyMs(ms: number | null): string` — `Intl.NumberFormat` with `\u00A0ms`; `"—"` when `null`.
- `formatModelLabel(modelId?: string | null): string` — clean human-readable model label from backend `health.fireworks_model` (fallback `"DeepSeek V4.1"`).

---

## 4. Component Architecture & `@web-design-guidelines` Upgrades

### 4.1 `app/layout.tsx` & `app/page.tsx`
- Load `Space_Grotesk`, `Geist`, and `JetBrains_Mono` with CSS variables on `<html>`.
- Set `viewport.themeColor = "#06080C"` and `colorScheme = "dark"`.
- Keep skip-to-content link with explicit `focus-visible:ring-2`.
- Update `app/page.tsx` `LoadingFallback` to `.vt-canvas` + `.vt-panel`, `translate="no"` on `VoiceTower`, and `Loading…` typography.

### 4.2 `components/ScoreSparkline.tsx`
- Accept `threshold?: number` (default `0.6`) instead of hardcoding `0.6`.
- Render a subtle linear-gradient area fill under the sparkline (scoped with React `useId()` to prevent SVG gradient ID collisions across cards), hairline dashed threshold line at `threshold`, crisp `1.75px` stroke, and subtle beacon ring + core dot on the latest data point.
- Export obsidian-calibrated `getScoreTone(score)` returning `text`, `stroke`, `fillStart`, `bg`, `border`, `edge`, and `label`.
- Empty state displays a sleek minimal baseline track labeled `Awaiting Audit`.

### 4.3 `components/TelemetryHeader.tsx`
- Sticky `.vt-panel-glass` header with safe-area padding (`pt-[max(0.75rem,env(safe-area-inset-top))]`, `pl-[max(1rem,env(safe-area-inset-left))]`, `pr-[max(1rem,env(safe-area-inset-right))]`).
- Render `<h1>` for the `VoiceTower` wordmark (`font-display`, `translate="no"`) alongside a crisp status pill (`Live` / `Syncing`, static semantic dot — no infinite autoplay ring) and truncated mission task (`min-w-0`, `title={mission.task}`).
- Unified segmented telemetry capsule:
  - **Fleet Score** (`font-display`, `tabular-nums`, `formatScore(mission.fleet_score)`) + active / drifting / paused counts.
  - **Next Agent Inspection** (exact label preserved) with `mm:ss` countdown and a **compositor-only progress bar** using `style={{ transform: \`scaleX(${progressRatio})\` }}` with `origin-left transition-transform duration-700 ease-linear` (no `transition-[width]`).
- Actions:
  - `Audit Now` (sky-accent button, `RefreshCw` with `motion-reduce:animate-none` when auditing).
  - `New Mission` (subtle elevated button).
  - `Stop Fleet` (restrained rose destructive button when `mission.status === "running"`, visible label matches accessible name).

### 4.4 `components/AgentCard.tsx`
- Accept optional `driftThreshold?: number` (passed `mission.drift_alert_threshold` from `MissionControl`).
- Precision obsidian card (`.vt-panel`) with a **2px left vertical semantic rail** colored by agent status/alignment, replacing heavy nested box borders.
- Header: mono `#index` badge (`tabular-nums`), `font-display` `<h3>` agent name (`truncate`), muted role (`truncate`), and refined status pill.
- Inset telemetry band (`bg-[#080B12]/90 border-white/[0.06]`): `LDM Alignment` eyebrow, large `font-display` tabular score, formatted drift reason, and `<ScoreSparkline scores={agent.score_history} threshold={driftThreshold} />`.
- Body: `Current Action · Step N` + 2-line clamped description; sleek hairline `CHANGELOG.md` (`translate="no"`) mono row when present; crisp amber alert pill when `drift_injected` is active.
- Footer toolbar separated by subtle hairline (`border-white/[0.06]`): `Inspect` + `Redirect` on left; compact `Pause/Resume` icon button (`aria-label`) + subtle `Drift` toggle on right. Explicit `transition-[border-color,background-color,box-shadow,color]` (no `transition-all`).

### 4.5 `components/AgentInspector.tsx`
- Accept `disableEscape?: boolean` prop so global Escape handler pauses whenever a modal (`MissionLauncher`, `RedirectModal`, `ConfirmDialog`) is open above the inspector.
- Elevated `.vt-panel` drawer (`overscroll-contain`) with crisp header, alignment score pill, and close button (`aria-label="Close inspector"`).
- Assigned Subtask section + inline directive form:
  - `autoComplete="off"`, placeholder ending in `…`, submit button stays clickable for validation feedback and shows inline error next to field + focuses input on invalid submit, plus `<Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" />` while `sending`.
- Full WAI-ARIA tablist (`Activity`, `MEMORY.md`, `CHANGELOG.md`, `Artifacts`, `LDM Audits`):
  - `id`, `aria-controls`, `tabIndex={active ? 0 : -1}`, keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`) moving focus & selection across tabs.
  - Matching `role="tabpanel"` with `id` and `aria-labelledby`.
- Use `formatEventTime`, `formatBytes`, `formatLatencyMs`, `formatScore`, and `translate="no"` on `MEMORY.md`, `CHANGELOG.md`, and artifact filenames.

### 4.6 `components/VoiceDock.tsx`
- Frosted obsidian Acoustic Console (`.vt-panel`) housing the ElevenLabs Voice Commander.
- Crisp header with status icon, `<h2>` (`Voice Commander`), live state text (`Speaking briefing…`, `Listening live…`, `Mic muted`, `Connecting…`, `ElevenLabs standby`), and a **5-bar precision voice equalizer** using compositor-only `scaleY`/`opacity` (`.vt-eq-bar` active only while connected & speaking/unmuted; halted under `prefers-reduced-motion`).
- Primary action: full-width sky-accent `Start Voice Briefing` with `<Loader2>` spinner during `isConnecting`; connected state renders clean `Mute`/`Unmute` + `End Briefing` buttons.
- Transcript box (`aria-live="polite"`) auto-scrolls to newest entry when `transcript.length` increases (instant scroll under `prefers-reduced-motion`). Tool call rows show clean `Wrench` chips with `translate="no"` on `item.toolName`.
- Text fallback input retains `autoComplete="off"` and `…` placeholder. All 7 `clientTools` remain functionally identical.

### 4.7 `components/PrioritiesPanel.tsx`
- Sleek `.vt-panel` ranked priorities card with sky highlight border when updated by voice/SSE.
- Ranked items with mono rank chip, title/description, and Up/Down/Remove icon buttons with clean accessible `aria-label`s (no raw straight quotes).
- **Safe destructive deletion (Undo window):** Removing a priority invokes `onReplace` and displays an inline **6-second Undo banner** (`role="status"`, `aria-live="polite"`) showing the removed title and an `Undo` button that immediately restores the item at its previous rank via `onReplace` (clearing timer cleanly on unmount or subsequent edits).
- Add-priority form includes inline error display, focus-on-error, `autoComplete="off"`, and `Loader2` spinner while saving.

### 4.8 `components/MissionLauncher.tsx`
- Full-page view renders `<h1>` inside `.vt-canvas`; `isModal` renders `<h2>` inside a frosted backdrop (`overscroll-contain`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="launcher-heading"`, Escape handler, and backdrop-click close).
- Sleek `.vt-panel` launch card with top specular catchlight, Mission Objective `<textarea>` with **inline field-adjacent validation error + focus-on-error** (`textareaRef.current?.focus()`), clickable Preset cards showing preset name + agent count badge, segmented 1–8 agent selector synced with numeric `<input>`, quiet model-stack strip (`translate="no"` on `DeepSeek`, `Nemotron`, `ElevenLabs`), and primary `Deploy Agent Fleet` button with `Loader2` spinner while submitting.

### 4.9 `components/Modals.tsx`
- **`RedirectModal`:** `.vt-panel` dialog with backdrop click close, Escape close, `overscroll-contain`, `aria-labelledby`, `aria-describedby`, `autoComplete="off"`, inline validation error with focus-on-error on the textarea, `Loader2` spinner during `saving`, and `translate="no"` on `MEMORY.md` & `CHANGELOG.md`.
- **`ConfirmDialog`:** `.vt-panel` alertdialog with backdrop click close, Escape close, `overscroll-contain`, `aria-labelledby`, `aria-describedby`, and `Loader2` spinner during `busy`.

### 4.10 `components/MissionControl.tsx`
- Root container uses `.vt-canvas`.
- Passes `driftThreshold={mission.drift_alert_threshold}` into each `<AgentCard />`.
- Passes `disableEscape={showNewModal || Boolean(redirectTarget) || confirmStop}` into `<AgentInspector />`.
- Fleet section header displays dynamic model name via `formatModelLabel(health?.fireworks_model)` wrapped in `translate="no"`, plus `formatScore(mission.drift_alert_threshold)`.
- Live Telemetry Log `<ul>` includes `aria-live="polite"` and uses `formatEventTime` from `lib/format.ts`.
- Section headings carry `.vt-scroll-target`.

---

## 5. Direction 3 Preview — `demo/Minimalist-Light-Studio-Demo.ts`

Single standalone TypeScript module at `voicetower-ui/demo/Minimalist-Light-Studio-Demo.ts` (adds **no** Next.js route; compiles cleanly under `strict: true` and passes `eslint`).

### Exports
1. **`minimalistLightStudioTheme`** — Complete Direction 3 token specification:
   - Canvas `#F7F8FA` (alabaster porcelain), Card `#FFFFFF`, Elevated `#F1F5F9`, Hairline Border `#E2E8F0`, Primary Ink `#0F172A`, Secondary Ink `#475569`, Muted Ink `#64748B`, High-Contrast Voice Console `#0F172A` with `#F8FAFC` ink, Semantic light pills (Emerald `#059669`/`#ECFDF5`, Amber `#B45309`/`#FFFBEB`, Rose `#BE123C`/`#FFF1F2`), Typography (`Space Grotesk`, `Geist`, `JetBrains Mono`).
2. **`minimalistLightStudioMockMission`** — Realistic 3-agent VoiceTower snapshot (Security Auditor `0.94` Working, API Architect `0.38` Drifting, Incident Runbook Lead `0.86` Working), sparkline histories, 3 mission priorities, telemetry log entries, and Voice Commander transcript.
3. **`renderMinimalistLightStudioHtml(): string`** & **`MINIMALIST_LIGHT_STUDIO_HTML: string`** — Complete, self-contained, responsive HTML5 + CSS document rendering the full Direction 3 Minimalist Light Studio VoiceTower cockpit (sticky porcelain glass header with `"Next Agent Inspection"`, 3 crisp white architectural agent cards with SVG sparklines, Live Telemetry Log, high-contrast obsidian-ink Voice Commander dock, and Mission Priorities) with full accessibility, `tabular-nums`, `prefers-reduced-motion`, and `color-scheme: light`.

---

## 6. Subagent Orchestration & Verification

### Disjoint Implementation Lanes (DeepSeek V4.1 Flash 1214)
1. **Lane A (Foundation & Utilities):** `lib/format.ts`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`.
2. **Lane B (Core Fleet Telemetry & Header):** `components/ScoreSparkline.tsx`, `components/TelemetryHeader.tsx`, `components/AgentCard.tsx`.
3. **Lane C (Inspector, Voice & Priorities):** `components/AgentInspector.tsx`, `components/VoiceDock.tsx`, `components/PrioritiesPanel.tsx`.
4. **Lane D (Launchers, Modals & Orchestration Shell):** `components/MissionLauncher.tsx`, `components/Modals.tsx`, `components/MissionControl.tsx`.
5. **Lane E (Direction 3 Standalone Preview):** `demo/Minimalist-Light-Studio-Demo.ts`.

### Review & Verification Gates (Gemini 4 Neon)
- Inspect every subagent diff against this spec and `@web-design-guidelines` (`references/command.md`).
- Run `bun run lint` and `bun run build` (must exit 0 with zero errors/warnings).
- Run a local server smoke test (`bun run start`), verify HTTP 200 and rendered HTML markers, and shut down the server cleanly.
- Update `/home/samarthdev/Software_Engineering/Hackathons/FireworksAI/VoiceTower/MEMORY.md` at the top with date + separator.
- Commit all changes on `build-voicetower-mvp-antigravity-gemini-modern-sleek-ui`, merge into `build-voicetower-mvp-antigravity`, and delete the temporary branch.

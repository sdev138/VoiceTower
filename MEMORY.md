# VoiceTower Memory Log

## 2026-12-20 — Click-to-Select Agent Cards & Race-Free Center Inspector
- Clicking any agent card in the left Agent Fleet now selects it: card is highlighted (sky ring, `Viewing` button, `aria-pressed`) and the center `AgentInspector` shows that agent with the same full logic as Agent 1 (Activity, MEMORY.md, CHANGELOG.md, Artifacts, LDM Audits, subtask, redirect form).
- `AgentCard.tsx`: `Inspect` button stretches over the whole card via `after:inset-0` (only `<article>` is `relative`); Redirect/Pause/Drift are `relative z-10` so they don't trigger selection.
- `AgentInspector.tsx`: new optional `summary` prop renders header/subtask/form/tabs instantly (live-synced with SSE) while `detail` loads; shows a spinner/error in the tabpanel when `detail` is missing.
- `MissionControl.tsx`: URL sync uses `window.history.replaceState(null, ...)` (Next 16 patches it so `useSearchParams` updates; first arg must be `null`); `?agent=` validated against `mission.agents`; per-agent detail cache (`agentDetailsById`) avoids switch/SSE races; defaults to Agent 1 only on initial hydration + new mission launch (Close/Escape still work); inspector column is `xl:sticky`; pause/resume refreshes selected agent detail.
- Tests: `components/__tests__/agent-selection.test.tsx`. Verified: `tsc`, `bun run lint`, `bun test` (15/15), `bun run build`, local `bun run start` smoke test (HTTP 200), server stopped. Not verified in a real browser (none available) — manual click-through recommended.

---

## 2026-12-20 — ElevenLabs Functional Test Suite Added & Verified Live (Merged to `build-voicetower-mvp-antigravity`)
- Added `voicetower-backend/tests/test_elevenlabs_functional.py` with 5 tests covering both deterministic contract behavior and live ElevenLabs API verification:
  - Missing `ELEVENLABS_AGENT_ID` → `/api/health` reports `elevenlabs_configured=False` and `/api/voice/signed-url` returns HTTP 503.
  - HTTP API path (`GET https://api.elevenlabs.io/v1/convai/conversation/get-signed-url` with `xi-api-key` and stripped `agent_id`).
  - CLI fallback path (`elevenlabs agents conversations get_signed_url`) on HTTP failure + combined diagnostic errors when both fail.
  - **Live end-to-end test:** Unmocked FastAPI `GET /api/health` + `GET /api/voice/signed-url` minted a real `wss://api.elevenlabs.io/...` signed URL for `agent_6801mab3zthder2a4b7wt6g37dk6`, opened a live TLS WebSocket connection via `websockets`, sent `conversation_initiation_client_data`, received live `conversation_initiation_metadata` with a valid `conversation_id` and `agent_output_audio_format`, and closed cleanly.
  - **Live tool contract test:** Verified all 7 `VoiceDock.tsx` client tools (`get_fleet_status`, `get_agent_detail`, `redirect_agent`, `control_agent`, `list_priorities`, `update_priorities`, `run_alignment_check`) are registered as `type: "client"` on live agent `VoiceTower Commander`.
- Verified: `uv run pytest -v` in `voicetower-backend/` — 9/9 passed.

---

## 2026-12-20 — Obsidian Precision Cockpit UI Overhaul & Direction 3 Demo (Merged to `build-voicetower-mvp-antigravity`)
- Planned & orchestrated by **Gemini 4 Neon** (`google-ai-plan/gemini-4-neon`); implemented across 5 SDD tasks + review polish waves by **DeepSeek V4.1 Flash 1214** on Nexus Fireworks (`nexus-fireworks/accounts/fireworks/models/deepseek-v4p1-flash-1214`), with per-task and whole-branch Gemini 4 Neon reviews.
- **Direction 1 Live UI (`voicetower-ui/`):**
  - Overhauled global visual system (`app/globals.css`, `app/layout.tsx`, `app/page.tsx`) with Obsidian Precision Cockpit tokens (`#06080C` canvas/theme-color, `@layer components` `.vt-canvas`/`.vt-panel`/`.vt-panel-glass`, specular hairlines, micro-dot lattice) and self-hosted `Space Grotesk` + `Geist` + `JetBrains Mono`.
  - Added `lib/format.ts` (`Intl.NumberFormat`/`Intl.DateTimeFormat` with non-breaking spaces and NaN/negative guards) + unit tests (`lib/__tests__/format.test.ts`).
  - Upgraded all 9 components (`ScoreSparkline`, `TelemetryHeader`, `AgentCard`, `AgentInspector`, `VoiceDock`, `PrioritiesPanel`, `MissionLauncher`, `Modals`, `MissionControl`) preserving 100% of existing API/SSE/URL-sync/ElevenLabs 7-tool behavior and the `"Next Agent Inspection"` header label.
  - Resolved `@web-design-guidelines` gaps: proper `<h1>` hierarchy, `useId()` SVG sparkline gradients + live `drift_alert_threshold`, GPU-composited `scaleX` inspection bar, `motion-reduce:animate-none`, WAI-ARIA arrow-key tabs + `role="tabpanel"` + stacked-modal `disableEscape`, 6-second Undo banner on priority removal, inline field errors + focus-on-error + button spinners, `overflow-y-auto` scrollable modals, 360px responsive wrapping, `translate="no"`, and safe-area insets.
- **Direction 3 Standalone Preview (`voicetower-ui/demo/Minimalist-Light-Studio-Demo.ts`):**
  - Added single-file strict TypeScript showcase exporting `minimalistLightStudioTheme`, `minimalistLightStudioMockMission`, `renderMinimalistLightStudioHtml()`, and `MINIMALIST_LIGHT_STUDIO_HTML` (no extra Next.js route) + unit tests (`demo/__tests__/minimalist-light-studio-demo.test.ts`).
- **Verified:**
  - `bun test lib/__tests__/format.test.ts demo/__tests__/minimalist-light-studio-demo.test.ts`: 10/10 passed.
  - `bunx tsc --noEmit && bun run lint && bun run build`: 0 errors, 0 warnings, 4/4 static pages clean.
  - Local `bun run start` smoke test: HTTP 200, `#06080c` theme color, skip link, and `VoiceTower` verified; server cleanly shut down.
- Spec & Plan saved in `voicetower-ui/docs/superpowers/specs/2026-12-20-modern-sleek-ui-design.md` and `voicetower-ui/docs/superpowers/plans/2026-12-20-modern-sleek-ui.md`.

---

## 2026-12-20 — MVP Implemented & Verified on `build-voicetower-mvp-antigravity`
- Built full FastAPI backend (`voicetower-backend/src/voicetower_backend/`) with SQLite persistence (`db.py`), SSE broadcaster (`events.py`), sandboxed per-agent file workspace (`services/workspace.py`), Fireworks DeepSeek V4.1 Flash 1017 worker client (`services/fireworks.py`), OpenRouter Nemotron 3.5 Decision 8B LDM auditor (`services/ldm_auditor.py`), 60s orchestrator (`services/orchestrator.py`), and ElevenLabs signed URL helper (`services/elevenlabs.py`).
- Provisioned ElevenLabs **VoiceTower Commander** agent and 7 client tools via `elevenlabs` CLI:
  - Agent ID: `agent_6801mab3zthder2a4b7wt6g37dk6` (saved in `voicetower-backend/.env` as `ELEVENLABS_AGENT_ID`).
  - Tools: `get_fleet_status`, `get_agent_detail`, `redirect_agent`, `control_agent`, `list_priorities`, `update_priorities`, `run_alignment_check`.
- Built modern dark-mode SaaS Next.js 16.5.3 frontend (`voicetower-ui/`) with `@elevenlabs/react` `ConversationProvider` + `useConversation`, live SSE telemetry, `0.00–1.00` score sparklines, `MEMORY.md`/`CHANGELOG.md`/Artifacts/LDM Audits inspector, Priorities panel, Redirect & Stop confirmation modals, and Voice Commander dock with text fallback.
- Verified:
  - `uv run pytest -v`: 4/4 passed.
  - `bun run lint && bun run build`: 0 errors, static prerender clean with `cacheComponents` + `partialPrefetching`.
  - Local full-stack smoke test: `/api/health` 200, `/api/voice/signed-url` returned live `wss://` URL, `http://127.0.0.1:3000/` 200; both servers cleanly shut down.
- Pending user action: add `FIREWORKS_API_KEY` and `OPENROUTER_API_KEY` to `voicetower-backend/.env` to run live DeepSeek worker steps and live Nemotron 3.5 Decision 8B audits.

---

## 2026-12-20 — MVP Architecture & Initial Setup
- Branch: `build-voicetower-mvp-antigravity` (forked from `main`)
- Backend: Python 3.12+ FastAPI in `voicetower-backend/` (`uv`, `aiosqlite`, `httpx`, `pydantic-settings`).
- Frontend: Next.js 16.5.3 + React 19 + Tailwind CSS 4 in `voicetower-ui/` (`bun`, `@elevenlabs/react`, `lucide-react`).
- Models:
  - Worker agents: Fireworks AI `accounts/fireworks/models/deepseek-v4p1-flash-1017` via OpenAI-compatible Chat Completions with tool calling.
  - Alignment LDM: OpenRouter `nvidia/nemotron-3.5-decision-8b` via `POST https://openrouter.ai/api/v1/decisions` (`noul` for 0.00–1.00 score, `score` for alignment tier, `choice` for drift reason).
  - Voice Commander: ElevenLabs Conversational AI agent with 7 client tools executing live actions against FastAPI (`get_fleet_status`, `get_agent_detail`, `redirect_agent`, `control_agent`, `list_priorities`, `update_priorities`, `run_alignment_check`).
- Sandboxed workspace: `voicetower-backend/workspaces/<mission_id>/<agent_id>/` holding `MEMORY.md`, `CHANGELOG.md`, and `artifacts/`.
- Do NOT commit `.env`, `*.db`, `workspaces/`, or `voicetower-backend/skills/`.

---

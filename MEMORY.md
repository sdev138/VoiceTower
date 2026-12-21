# VoiceTower Memory Log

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

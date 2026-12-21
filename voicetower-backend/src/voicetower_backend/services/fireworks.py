from __future__ import annotations

import json
import re
from typing import Any

import httpx


class MissingAPIKeyError(RuntimeError):
    """Raised when an API key required for live execution is not configured."""


AGENT_TOOLS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "write_artifact",
            "description": "Write or update a concrete deliverable file in your sandboxed artifacts directory.",
            "parameters": {
                "type": "object",
                "properties": {
                    "filename": {
                        "type": "string",
                        "description": "Simple filename like architecture.md or checklist.md (no slashes).",
                    },
                    "content": {
                        "type": "string",
                        "description": "Complete text/markdown content to save.",
                    },
                },
                "required": ["filename", "content"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "read_artifact",
            "description": "Read a file previously written inside your sandboxed artifacts directory.",
            "parameters": {
                "type": "object",
                "properties": {
                    "filename": {"type": "string", "description": "Artifact filename to read."},
                },
                "required": ["filename"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "update_memory",
            "description": "Append a concise finding, decision, or state update to your MEMORY.md file.",
            "parameters": {
                "type": "object",
                "properties": {
                    "section": {
                        "type": "string",
                        "description": "Section heading such as Working Notes, Key Decisions, or Active Risks.",
                    },
                    "note": {
                        "type": "string",
                        "description": "Concise bullet note capturing what you learned or decided.",
                    },
                },
                "required": ["section", "note"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "append_changelog",
            "description": "Log a concrete change or work item completed in your CHANGELOG.md file.",
            "parameters": {
                "type": "object",
                "properties": {
                    "action": {
                        "type": "string",
                        "description": "Short label such as Drafted, Analyzed, Updated, or Verified.",
                    },
                    "detail": {
                        "type": "string",
                        "description": "Specific summary of what changed or was produced.",
                    },
                },
                "required": ["action", "detail"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "report_status",
            "description": "Update your one-line live status shown on the mission control dashboard.",
            "parameters": {
                "type": "object",
                "properties": {
                    "status_line": {
                        "type": "string",
                        "description": "Concise present-tense description of current activity.",
                    },
                },
                "required": ["status_line"],
            },
        },
    },
]


DEFAULT_ROLES = [
    ("Lead Architect", "Design the overall structure, core contracts, and technical strategy."),
    ("Systems Analyst", "Break down edge cases, dependencies, risks, and operational requirements."),
    ("Implementation Specialist", "Produce concrete specs, templates, code sketches, or playbooks."),
    ("Security & QA Reviewer", "Audit deliverables for vulnerabilities, gaps, and verification criteria."),
    ("Data & Metrics Strategist", "Define measurable KPIs, observability signals, and scoring rubrics."),
    ("Integration Coordinator", "Ensure cross-component alignment, handoffs, and API consistency."),
    ("Documentation Editor", "Synthesize clear executive summaries, guides, and decision records."),
    ("Execution Planner", "Build phased milestones, owners, and risk mitigation checklists."),
]


def _extract_json_object(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", cleaned)
    if fence_match:
        cleaned = fence_match.group(1).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("No JSON object found in model output.")
    return json.loads(cleaned[start : end + 1])


def fallback_decomposition(
    task: str, agent_count: int, custom_roles: list[str] | None = None
) -> dict[str, Any]:
    agents: list[dict[str, str]] = []
    for idx in range(agent_count):
        default_role, default_focus = DEFAULT_ROLES[idx % len(DEFAULT_ROLES)]
        role = (
            custom_roles[idx].strip()
            if custom_roles and idx < len(custom_roles) and custom_roles[idx].strip()
            else default_role
        )
        agents.append(
            {
                "name": f"Agent {idx + 1}",
                "role": role,
                "subtask": f"{default_focus} Mission context: {task}",
            }
        )
    priorities = [
        {"title": "Deliver core architecture & plan", "description": f"Address primary goal: {task[:140]}"},
        {"title": "Maintain verifiable progress logs", "description": "Keep MEMORY.md and CHANGELOG.md accurate every step."},
        {"title": "Resolve risks & edge cases", "description": "Identify blockers, security concerns, and validation criteria."},
    ]
    return {"agents": agents, "priorities": priorities}


class FireworksClient:
    """Async client for Fireworks AI OpenAI-compatible Chat Completions."""

    def __init__(
        self,
        *,
        api_key: str,
        base_url: str = "https://api.fireworks.ai/inference/v1",
        model: str = "accounts/fireworks/models/deepseek-v4p1-flash-1017",
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.model = model
        self._transport = transport

    def _ensure_key(self) -> None:
        if not self.api_key.strip():
            raise MissingAPIKeyError(
                "FIREWORKS_API_KEY is not set. Add it to voicetower-backend/.env to run DeepSeek worker agents."
            )

    async def decompose_mission(
        self, task: str, agent_count: int, custom_roles: list[str] | None = None
    ) -> dict[str, Any]:
        if not self.api_key.strip():
            return fallback_decomposition(task, agent_count, custom_roles)

        roles_hint = (
            f"\nPreferred roles in order: {', '.join(r for r in custom_roles if r.strip())}"
            if custom_roles
            else ""
        )
        system_prompt = (
            "You are a mission planner for VoiceTower, an AI agent command center. "
            "Decompose the user's mission into distinct, non-overlapping agent roles and subtasks, "
            "plus 3 to 5 ordered mission priorities. Respond with ONLY valid JSON matching: "
            '{"agents":[{"name":"Agent 1","role":"...","subtask":"..."}],'
            '"priorities":[{"title":"...","description":"..."}]}.'
        )
        user_prompt = (
            f"Mission objective:\n{task}\n\n"
            f"Number of agents: {agent_count}{roles_hint}\n"
            "Return exact JSON with precisely the requested number of agents."
        )
        try:
            async with httpx.AsyncClient(timeout=45.0, transport=self._transport) as client:
                resp = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key.strip()}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        "temperature": 0.4,
                        "max_tokens": 1200,
                    },
                )
                resp.raise_for_status()
                content = resp.json()["choices"][0]["message"]["content"]
            parsed = _extract_json_object(content)
            raw_agents = parsed.get("agents") or []
            raw_priorities = parsed.get("priorities") or []
            if len(raw_agents) < agent_count:
                fb = fallback_decomposition(task, agent_count, custom_roles)
                raw_agents = raw_agents + fb["agents"][len(raw_agents) :]
            normalized_agents = [
                {
                    "name": str(a.get("name") or f"Agent {i + 1}").strip()[:40],
                    "role": str(a.get("role") or DEFAULT_ROLES[i % len(DEFAULT_ROLES)][0]).strip()[:80],
                    "subtask": str(a.get("subtask") or task).strip()[:600],
                }
                for i, a in enumerate(raw_agents[:agent_count])
            ]
            normalized_priorities = [
                {
                    "title": str(p.get("title") or "").strip()[:200],
                    "description": str(p.get("description") or "").strip()[:400],
                }
                for p in raw_priorities
                if str(p.get("title") or "").strip()
            ][:5]
            if not normalized_priorities:
                normalized_priorities = fallback_decomposition(task, agent_count)["priorities"]
            return {"agents": normalized_agents, "priorities": normalized_priorities}
        except Exception:
            return fallback_decomposition(task, agent_count, custom_roles)

    async def run_agent_turn(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
        temperature: float = 0.5,
        max_tokens: int = 1200,
    ) -> dict[str, Any]:
        self._ensure_key()
        payload: dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if tools:
            payload["tools"] = tools
            payload["tool_choice"] = "auto"

        async with httpx.AsyncClient(timeout=60.0, transport=self._transport) as client:
            resp = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key.strip()}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()
        return data["choices"][0]["message"]

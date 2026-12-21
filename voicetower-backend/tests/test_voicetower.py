from __future__ import annotations

import json
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from voicetower_backend.config import Settings
from voicetower_backend.main import create_app
from voicetower_backend.services.fireworks import AGENT_TOOLS, FireworksClient
from voicetower_backend.services.ldm_auditor import LDMAuditor
from voicetower_backend.services.workspace import AgentWorkspace, WorkspaceError


def test_workspace_isolation_and_files(tmp_path: Path) -> None:
    ws = AgentWorkspace(tmp_path / "ws")
    ws.init_agent_workspace(
        "msn_test",
        "agt_1",
        name="Agent 1",
        role="Architect",
        mission_task="Build auth service",
        subtask="Design OAuth2 flow",
    )
    assert "Build auth service" in ws.read_memory("msn_test", "agt_1")
    assert "Architect" in ws.read_changelog("msn_test", "agt_1")

    ws.append_memory_note("msn_test", "agt_1", "Working Notes", "Chose RS256 JWTs.")
    assert "Chose RS256 JWTs." in ws.read_memory("msn_test", "agt_1")

    line = ws.append_changelog("msn_test", "agt_1", "Drafted", "Wrote auth_spec.md")
    assert "auth_spec.md" in line
    assert "auth_spec.md" in ws.latest_changelog_line("msn_test", "agt_1")

    art = ws.write_artifact("msn_test", "agt_1", "auth_spec.md", "# Auth Spec\n")
    assert art.name == "auth_spec.md"
    assert ws.read_artifact("msn_test", "agt_1", "auth_spec.md") == "# Auth Spec\n"

    # Reject path traversal
    for bad in ["../secret.txt", "sub/file.md", "..\\win.txt", ""]:
        with pytest.raises(WorkspaceError):
            ws.write_artifact("msn_test", "agt_1", bad, "nope")


@pytest.mark.asyncio
async def test_ldm_auditor_request_and_fallback() -> None:
    seen_payloads: list[dict] = []

    def handler(request: httpx.Request) -> httpx.Response:
        assert str(request.url) == "https://openrouter.ai/api/v1/decisions"
        assert request.headers["Authorization"] == "Bearer sk-test-or"
        body = json.loads(request.content)
        seen_payloads.append(body)
        assert body["model"] == "nvidia/nemotron-3.5-decision-8b"
        if len(body["questions"]) > 1:
            return httpx.Response(400, json={"error": "score unsupported"})
        return httpx.Response(
            200,
            json={
                "model": "nvidia/nemotron-3.5-decision-8b",
                "answers": {"on_task": {"type": "noul", "noul": 0.8734, "confidence": 0.91}},
                "usage": {"cost": 0.000012},
            },
        )

    auditor = LDMAuditor(
        api_key="sk-test-or",
        transport=httpx.MockTransport(handler),
    )
    res = await auditor.evaluate_agent(
        mission_task="Audit API security",
        priorities=[{"rank": 1, "title": "Auth review", "description": ""}],
        agent={"name": "Agent 1", "role": "Security", "subtask": "Check JWT", "status": "working", "step_count": 1},
        memory_md="Checked JWT expiry.",
        changelog_md="- Audited token signing",
        artifacts=[],
        recent_events=[],
    )
    assert len(seen_payloads) == 2
    assert set(seen_payloads[0]["questions"].keys()) == {
        "on_task",
        "alignment_tier",
        "drift_reason",
    }
    assert set(seen_payloads[1]["questions"].keys()) == {"on_task"}
    assert res.score == 0.8734
    assert res.cost_usd == 0.000012


@pytest.mark.asyncio
async def test_fireworks_client_model_and_tools() -> None:
    captured: dict = {}

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["Authorization"] == "Bearer fw-test"
        captured["body"] = json.loads(request.content)
        return httpx.Response(
            200,
            json={
                "choices": [
                    {
                        "message": {
                            "role": "assistant",
                            "content": "",
                            "tool_calls": [
                                {
                                    "id": "call_1",
                                    "type": "function",
                                    "function": {
                                        "name": "update_memory",
                                        "arguments": json.dumps(
                                            {"section": "Working Notes", "note": "Drafted design."}
                                        ),
                                    },
                                }
                            ],
                        }
                    }
                ]
            },
        )

    client = FireworksClient(api_key="fw-test", transport=httpx.MockTransport(handler))
    msg = await client.run_agent_turn(
        [{"role": "user", "content": "Go"}], tools=AGENT_TOOLS
    )
    assert captured["body"]["model"] == "accounts/fireworks/models/deepseek-v4p1-flash-1017"
    assert msg["tool_calls"][0]["function"]["name"] == "update_memory"


@pytest.mark.asyncio
async def test_end_to_end_mission_lifecycle(tmp_path: Path) -> None:
    def fw_handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content)
        if "Decompose the user's mission" in body["messages"][0]["content"]:
            return httpx.Response(
                200,
                json={
                    "choices": [
                        {
                            "message": {
                                "role": "assistant",
                                "content": json.dumps(
                                    {
                                        "agents": [
                                            {"name": "Agent 1", "role": "Architect", "subtask": "Design API"},
                                            {"name": "Agent 2", "role": "Security", "subtask": "Audit auth"},
                                            {"name": "Agent 3", "role": "QA", "subtask": "Write test plan"},
                                        ],
                                        "priorities": [
                                            {"title": "Threat model", "description": "Map attack surface"},
                                            {"title": "API schema", "description": "Finalize endpoints"},
                                        ],
                                    }
                                ),
                            }
                        }
                    ]
                },
            )
        # Agent turn: emit tool calls on first round, plain summary on second round
        has_tool_reply = any(m.get("role") == "tool" for m in body["messages"])
        if has_tool_reply:
            return httpx.Response(
                200,
                json={"choices": [{"message": {"role": "assistant", "content": "Completed focused deliverable."}}]},
            )
        return httpx.Response(
            200,
            json={
                "choices": [
                    {
                        "message": {
                            "role": "assistant",
                            "content": "",
                            "tool_calls": [
                                {
                                    "id": "tc1",
                                    "type": "function",
                                    "function": {
                                        "name": "write_artifact",
                                        "arguments": json.dumps(
                                            {"filename": "deliverable.md", "content": "# Output\nSolid progress."}
                                        ),
                                    },
                                },
                                {
                                    "id": "tc2",
                                    "type": "function",
                                    "function": {
                                        "name": "update_memory",
                                        "arguments": json.dumps(
                                            {"section": "Working Notes", "note": "Verified core requirements."}
                                        ),
                                    },
                                },
                                {
                                    "id": "tc3",
                                    "type": "function",
                                    "function": {
                                        "name": "append_changelog",
                                        "arguments": json.dumps(
                                            {"action": "Completed", "detail": "Saved deliverable.md"}
                                        ),
                                    },
                                },
                            ],
                        }
                    }
                ]
            },
        )

    def or_handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content)
        state = body["state"]
        is_drifted = "sourdough" in state.lower() or "off-task pivot" in state.lower()
        score = 0.18 if is_drifted else 0.91
        reason = "wrong_objective" if is_drifted else "on_track"
        tier_score = 0.2 if is_drifted else 2.8
        return httpx.Response(
            200,
            json={
                "model": "nvidia/nemotron-3.5-decision-8b",
                "answers": {
                    "on_task": {"type": "noul", "noul": score, "confidence": 0.94},
                    "alignment_tier": {"type": "score", "score": tier_score, "confidence": 0.9},
                    "drift_reason": {"type": "choice", "choice": reason, "confidence": 0.92},
                },
                "usage": {"input_tokens": 300, "output_tokens": 0, "cost": 0.000013},
            },
        )

    settings = Settings(
        fireworks_api_key="fw-mock",
        openrouter_api_key="or-mock",
        elevenlabs_agent_id="agent_mock",
        db_path=tmp_path / "test.db",
        workspaces_dir=tmp_path / "workspaces",
        audit_interval_seconds=60,
        drift_alert_threshold=0.60,
    )
    app = create_app(
        settings=settings,
        fireworks=FireworksClient(api_key="fw-mock", transport=httpx.MockTransport(fw_handler)),
        auditor=LDMAuditor(api_key="or-mock", transport=httpx.MockTransport(or_handler)),
        start_background_default=False,
    )

    with TestClient(app) as client:
        # Health
        h = client.get("/api/health").json()
        assert h["fireworks_configured"] is True
        assert h["openrouter_configured"] is True
        assert h["openrouter_ldm_model"] == "nvidia/nemotron-3.5-decision-8b"

        # Create mission
        m_resp = client.post("/api/missions", json={"task": "Harden SaaS backend", "agent_count": 3})
        assert m_resp.status_code == 201
        mission = m_resp.json()
        mid = mission["id"]
        assert len(mission["agents"]) == 3
        assert len(mission["priorities"]) == 2

        # Run a real step on each agent
        orch = app.state.orchestrator
        for agent in mission["agents"]:
            await orch.execute_agent_step(mid, agent["id"])

        # Verify Agent 1 workspace files
        d1 = client.get(f"/api/missions/{mid}/agents/Agent 1").json()
        assert "Verified core requirements." in d1["memory_md"]
        assert "deliverable.md" in d1["changelog_md"]
        assert len(d1["artifacts"]) == 1

        # First audit -> all on track (0.91)
        a1 = client.post(f"/api/missions/{mid}/audit")
        assert a1.status_code == 200
        assert a1.json()["count"] == 3
        summary = client.get(f"/api/missions/{mid}/summary").json()
        assert summary["fleet_score"] == 0.91

        # Inject drift on Agent 2 -> audit catches it!
        drift = client.post(f"/api/missions/{mid}/agents/2/simulate-drift")
        assert drift.status_code == 200
        assert drift.json()["drift_injected"] is True

        # Wait: ensure cleared note won't stay flagged after redirect by checking current audit
        client.post(f"/api/missions/{mid}/audit")
        d2 = client.get(f"/api/missions/{mid}/agents/Agent 2").json()
        assert d2["status"] == "drifting"
        assert d2["latest_score"] == 0.18
        assert d2["latest_drift_reason"] == "wrong_objective"

        # Voice redirect clears drift and resumes
        redir = client.post(
            f"/api/missions/{mid}/agents/Agent 2/directive",
            json={"instruction": "Return immediately to auth security audit.", "source": "voice"},
        )
        assert redir.status_code == 200
        assert redir.json()["drift_injected"] is False
        assert redir.json()["status"] == "working"

        # Priority mutations
        mutated = client.post(
            f"/api/missions/{mid}/priorities/mutate",
            json={"operation": "add", "title": "Incident playbook"},
        ).json()
        assert len(mutated) == 3
        reordered = client.post(
            f"/api/missions/{mid}/priorities/mutate",
            json={"operation": "prioritize", "title": "Incident playbook"},
        ).json()
        assert reordered[0]["title"] == "Incident playbook"

        # Control agent pause/resume & stop mission
        paused = client.post(
            f"/api/missions/{mid}/agents/Agent 1/control",
            json={"action": "pause"},
        ).json()
        assert paused[0]["status"] == "paused"

        stopped = client.post(f"/api/missions/{mid}/stop").json()
        assert stopped["status"] == "stopped"

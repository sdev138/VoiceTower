from __future__ import annotations

import asyncio
import json
import shutil
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import httpx
import pytest
import websockets
from fastapi.testclient import TestClient

from voicetower_backend.config import Settings, get_settings
from voicetower_backend.main import create_app
from voicetower_backend.services.elevenlabs import ElevenLabsError, get_signed_url

EXPECTED_CLIENT_TOOLS = {
    "get_fleet_status",
    "get_agent_detail",
    "redirect_agent",
    "control_agent",
    "list_priorities",
    "update_priorities",
    "run_alignment_check",
}


def _live_elevenlabs_settings() -> Settings:
    get_settings.cache_clear()
    return get_settings()


def _require_live_elevenlabs() -> Settings:
    cfg = _live_elevenlabs_settings()
    if not cfg.elevenlabs_agent_id.strip():
        pytest.skip("ELEVENLABS_AGENT_ID is not configured in voicetower-backend/.env")
    if not cfg.elevenlabs_api_key.strip() and not shutil.which("elevenlabs"):
        pytest.skip("Neither ELEVENLABS_API_KEY nor elevenlabs CLI is available")
    return cfg


def test_signed_url_missing_agent_id_returns_503(tmp_path: Path) -> None:
    settings = Settings(
        _env_file=None,
        elevenlabs_api_key="",
        elevenlabs_agent_id="",
        db_path=tmp_path / "test.db",
        workspaces_dir=tmp_path / "workspaces",
    )
    app = create_app(settings=settings, start_background_default=False)

    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        health_body = health.json()
        assert health_body["elevenlabs_configured"] is False
        assert health_body["elevenlabs_agent_id"] == ""

        resp = client.get("/api/voice/signed-url")
        assert resp.status_code == 503
        assert "ELEVENLABS_AGENT_ID" in resp.json()["detail"]


@pytest.mark.asyncio
async def test_get_signed_url_http_api_path_sends_credentials(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    captured: dict[str, str] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        captured["url"] = str(request.url.copy_with(query=None))
        captured["agent_id"] = request.url.params.get("agent_id", "")
        captured["api_key"] = request.headers.get("xi-api-key", "")
        return httpx.Response(
            200,
            json={
                "signed_url": "wss://api.elevenlabs.io/v1/convai/conversation?agent_id=agent_test_123&conversation_signature=sig_abc"
            },
        )

    real_async_client = httpx.AsyncClient

    def make_client(*args, **kwargs):
        kwargs["transport"] = httpx.MockTransport(handler)
        return real_async_client(*args, **kwargs)

    monkeypatch.setattr(httpx, "AsyncClient", make_client)
    monkeypatch.setattr(shutil, "which", lambda _name: None)

    signed = await get_signed_url(agent_id="  agent_test_123  ", api_key="  xi-test-key  ")

    assert captured == {
        "url": "https://api.elevenlabs.io/v1/convai/conversation/get-signed-url",
        "agent_id": "agent_test_123",
        "api_key": "xi-test-key",
    }
    assert signed.startswith("wss://api.elevenlabs.io/v1/convai/conversation?")
    assert "conversation_signature=sig_abc" in signed


@pytest.mark.asyncio
async def test_get_signed_url_falls_back_to_cli_and_surfaces_combined_errors(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def failing_http(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(401, json={"detail": "invalid key"})

    real_async_client = httpx.AsyncClient

    def make_client(*args, **kwargs):
        kwargs["transport"] = httpx.MockTransport(failing_http)
        return real_async_client(*args, **kwargs)

    cli_args: list[str] = []

    class FakeProc:
        def __init__(self, returncode: int, stdout: bytes, stderr: bytes = b"") -> None:
            self.returncode = returncode
            self._stdout = stdout
            self._stderr = stderr

        async def communicate(self) -> tuple[bytes, bytes]:
            return self._stdout, self._stderr

    async def fake_cli_success(*args, **_kwargs):
        cli_args.extend(str(a) for a in args)
        payload = json.dumps(
            {
                "signed_url": "wss://api.elevenlabs.io/v1/convai/conversation?agent_id=agent_fallback&conversation_signature=sig_cli"
            }
        ).encode("utf-8")
        return FakeProc(0, payload)

    monkeypatch.setattr(httpx, "AsyncClient", make_client)
    monkeypatch.setattr(shutil, "which", lambda name: "/usr/bin/elevenlabs" if name == "elevenlabs" else None)
    monkeypatch.setattr(asyncio, "create_subprocess_exec", fake_cli_success)

    signed = await get_signed_url(agent_id="agent_fallback", api_key="bad-key")
    assert signed.endswith("conversation_signature=sig_cli")
    assert cli_args == [
        "elevenlabs",
        "agents",
        "conversations",
        "get_signed_url",
        "--agent-id",
        "agent_fallback",
        "--format",
        "json",
    ]

    async def fake_cli_failure(*_args, **_kwargs):
        return FakeProc(1, b"", b"unauthorized CLI profile")

    monkeypatch.setattr(asyncio, "create_subprocess_exec", fake_cli_failure)
    with pytest.raises(ElevenLabsError) as exc_info:
        await get_signed_url(agent_id="agent_fallback", api_key="bad-key")

    msg = str(exc_info.value)
    assert "HTTP API failed" in msg
    assert "unauthorized CLI profile" in msg


@pytest.mark.asyncio
async def test_live_elevenlabs_signed_url_and_websocket_handshake(tmp_path: Path) -> None:
    live_cfg = _require_live_elevenlabs()
    agent_id = live_cfg.elevenlabs_agent_id.strip()

    settings = Settings(
        _env_file=None,
        elevenlabs_api_key=live_cfg.elevenlabs_api_key,
        elevenlabs_agent_id=agent_id,
        db_path=tmp_path / "live_el.db",
        workspaces_dir=tmp_path / "workspaces",
    )
    app = create_app(settings=settings, start_background_default=False)

    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        health_body = health.json()
        assert health_body["elevenlabs_configured"] is True
        assert health_body["elevenlabs_agent_id"] == agent_id

        signed_resp = client.get("/api/voice/signed-url")
        assert signed_resp.status_code == 200, signed_resp.text
        payload = signed_resp.json()
        assert payload["agent_id"] == agent_id

        signed_url = payload["signed_url"]
        parsed = urlparse(signed_url)
        query = parse_qs(parsed.query)
        assert parsed.scheme == "wss"
        assert "elevenlabs.io" in parsed.netloc
        assert query.get("agent_id") == [agent_id]
        assert query.get("conversation_signature", [""])[0]

    # Open a real WebSocket session to the minted ElevenLabs signed URL and verify initiation metadata
    async with websockets.connect(signed_url, open_timeout=15.0, close_timeout=5.0) as ws:
        await ws.send(json.dumps({"type": "conversation_initiation_client_data"}))

        init_event: dict | None = None
        for _ in range(8):
            raw = await asyncio.wait_for(ws.recv(), timeout=15.0)
            if isinstance(raw, bytes):
                continue
            event = json.loads(raw)
            if event.get("type") == "conversation_initiation_metadata":
                init_event = event
                break

        assert init_event is not None, "Did not receive conversation_initiation_metadata from ElevenLabs"
        meta = init_event.get("conversation_initiation_metadata_event", {})
        assert isinstance(meta.get("conversation_id"), str) and meta["conversation_id"].strip()
        assert isinstance(meta.get("agent_output_audio_format"), str) and meta["agent_output_audio_format"].strip()


@pytest.mark.asyncio
async def test_live_elevenlabs_agent_has_all_voicetower_client_tools() -> None:
    live_cfg = _require_live_elevenlabs()
    agent_id = live_cfg.elevenlabs_agent_id.strip()

    agent_data: dict
    if live_cfg.elevenlabs_api_key.strip():
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"https://api.elevenlabs.io/v1/convai/agents/{agent_id}",
                headers={"xi-api-key": live_cfg.elevenlabs_api_key.strip()},
            )
            resp.raise_for_status()
            agent_data = resp.json()
    else:
        proc = await asyncio.create_subprocess_exec(
            "elevenlabs",
            "agents",
            "get",
            "--agent-id",
            agent_id,
            "--format",
            "json",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=20.0)
        assert proc.returncode == 0, stderr.decode("utf-8", errors="replace")
        agent_data = json.loads(stdout.decode("utf-8"))

    assert agent_data.get("agent_id") == agent_id
    assert isinstance(agent_data.get("name"), str) and agent_data["name"].strip()

    prompt_cfg = agent_data.get("conversation_config", {}).get("agent", {}).get("prompt", {})
    inline_tools = prompt_cfg.get("tools", [])
    registered_client_tools = {
        t.get("name")
        for t in inline_tools
        if isinstance(t, dict) and t.get("type") == "client"
    }

    missing = EXPECTED_CLIENT_TOOLS - registered_client_tools
    assert not missing, f"Missing VoiceTower client tools on ElevenLabs agent {agent_id}: {sorted(missing)}"

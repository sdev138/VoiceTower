from __future__ import annotations

import asyncio
import json
import shutil

import httpx


class ElevenLabsError(RuntimeError):
    """Raised when minting an ElevenLabs signed conversation URL fails."""


async def get_signed_url(agent_id: str, api_key: str = "") -> str:
    """Return a short-lived signed WebSocket URL for the configured ElevenLabs agent."""
    clean_agent_id = agent_id.strip()
    if not clean_agent_id:
        raise ElevenLabsError(
            "ELEVENLABS_AGENT_ID is not configured. Create an agent and set it in voicetower-backend/.env."
        )

    errors: list[str] = []

    if api_key.strip():
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.get(
                    "https://api.elevenlabs.io/v1/convai/conversation/get-signed-url",
                    params={"agent_id": clean_agent_id},
                    headers={"xi-api-key": api_key.strip()},
                )
                resp.raise_for_status()
                data = resp.json()
                signed_url = data.get("signed_url")
                if signed_url:
                    return str(signed_url)
                errors.append("ElevenLabs API returned no signed_url field.")
        except Exception as exc:
            errors.append(f"HTTP API failed: {exc}")

    if shutil.which("elevenlabs"):
        try:
            proc = await asyncio.create_subprocess_exec(
                "elevenlabs",
                "agents",
                "conversations",
                "get_signed_url",
                "--agent-id",
                clean_agent_id,
                "--format",
                "json",
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=20.0)
            if proc.returncode == 0:
                data = json.loads(stdout.decode("utf-8"))
                signed_url = data.get("signed_url")
                if signed_url:
                    return str(signed_url)
                errors.append("elevenlabs CLI output missing signed_url.")
            else:
                detail = stderr.decode("utf-8", errors="replace").strip() or stdout.decode(
                    "utf-8", errors="replace"
                ).strip()
                errors.append(f"elevenlabs CLI exited {proc.returncode}: {detail}")
        except Exception as exc:
            errors.append(f"elevenlabs CLI failed: {exc}")
    else:
        errors.append("elevenlabs CLI not installed.")

    raise ElevenLabsError(
        "Unable to generate ElevenLabs signed URL. " + " | ".join(errors)
    )

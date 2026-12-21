from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    fireworks_api_key: str = ""
    fireworks_base_url: str = "https://api.fireworks.ai/inference/v1"
    fireworks_model: str = "accounts/fireworks/models/deepseek-v4p1-flash-1017"

    openrouter_api_key: str = ""
    openrouter_decisions_url: str = "https://openrouter.ai/api/v1/decisions"
    openrouter_ldm_model: str = "nvidia/nemotron-3.5-decision-8b"

    elevenlabs_api_key: str = ""
    elevenlabs_agent_id: str = ""

    audit_interval_seconds: int = 60
    agent_step_interval_seconds: float = 8.0
    drift_alert_threshold: float = 0.60

    db_path: Path = Field(default_factory=lambda: BACKEND_ROOT / "voicetower.db")
    workspaces_dir: Path = Field(default_factory=lambda: BACKEND_ROOT / "workspaces")

    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

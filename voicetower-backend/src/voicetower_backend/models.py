from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class MissionCreate(BaseModel):
    task: str = Field(min_length=3, max_length=4000)
    agent_count: int = Field(default=3, ge=1, le=8)
    custom_roles: list[str] | None = None


class PriorityInput(BaseModel):
    id: str | None = None
    title: str = Field(min_length=1, max_length=300)
    description: str = ""
    assigned_agent_id: str | None = None
    status: Literal["pending", "active", "done"] = "active"


class PriorityItem(BaseModel):
    id: str
    rank: int
    title: str
    description: str = ""
    assigned_agent_id: str | None = None
    status: str = "active"
    updated_at: str


class PrioritiesUpdate(BaseModel):
    priorities: list[PriorityInput]


class PriorityMutation(BaseModel):
    operation: Literal["set_all", "add", "remove", "prioritize"]
    items: list[str] = Field(default_factory=list)
    title: str | None = None


class AuditScoreOut(BaseModel):
    id: str
    agent_id: str
    score: float
    alignment_tier: str | None = None
    tier_score: float | None = None
    drift_reason: str | None = None
    confidence: float | None = None
    latency_ms: int | None = None
    cost_usd: float | None = None
    checked_at: str


class AgentEventOut(BaseModel):
    id: str
    agent_id: str | None = None
    event_type: str
    message: str
    metadata: dict[str, Any] = Field(default_factory=dict)
    created_at: str


class ArtifactOut(BaseModel):
    name: str
    content: str
    updated_at: str
    size_bytes: int


class AgentOut(BaseModel):
    id: str
    mission_id: str
    index_num: int
    name: str
    role: str
    subtask: str
    status: str
    current_action: str
    latest_score: float | None = None
    latest_drift_reason: str | None = None
    drift_injected: bool = False
    step_count: int = 0
    score_history: list[float] = Field(default_factory=list)
    latest_changelog_line: str = ""
    created_at: str
    updated_at: str


class AgentDetailOut(AgentOut):
    memory_md: str = ""
    changelog_md: str = ""
    artifacts: list[ArtifactOut] = Field(default_factory=list)
    audit_history: list[AuditScoreOut] = Field(default_factory=list)
    events: list[AgentEventOut] = Field(default_factory=list)


class MissionOut(BaseModel):
    id: str
    task: str
    agent_count: int
    status: str
    fleet_score: float | None = None
    audit_interval_seconds: int
    drift_alert_threshold: float
    next_audit_at: str | None = None
    created_at: str
    updated_at: str
    agents: list[AgentOut] = Field(default_factory=list)
    priorities: list[PriorityItem] = Field(default_factory=list)
    recent_events: list[AgentEventOut] = Field(default_factory=list)


class DirectiveRequest(BaseModel):
    instruction: str = Field(min_length=2, max_length=2000)
    source: Literal["ui", "voice"] = "ui"


class AgentControlRequest(BaseModel):
    action: Literal["pause", "resume", "stop"]


class DriftSimulationRequest(BaseModel):
    topic: str | None = None


class HealthOut(BaseModel):
    status: str = "ok"
    fireworks_configured: bool
    openrouter_configured: bool
    elevenlabs_configured: bool
    elevenlabs_agent_id: str = ""
    fireworks_model: str
    openrouter_ldm_model: str
    audit_interval_seconds: int
    drift_alert_threshold: float

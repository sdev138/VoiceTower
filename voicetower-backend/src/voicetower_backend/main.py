from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from voicetower_backend.config import Settings, get_settings
from voicetower_backend.db import Database
from voicetower_backend.events import EventBus
from voicetower_backend.models import (
    AgentControlRequest,
    AgentDetailOut,
    AgentOut,
    DirectiveRequest,
    DriftSimulationRequest,
    HealthOut,
    MissionCreate,
    MissionOut,
    PrioritiesUpdate,
    PriorityItem,
    PriorityMutation,
)
from voicetower_backend.services.elevenlabs import ElevenLabsError, get_signed_url
from voicetower_backend.services.fireworks import FireworksClient
from voicetower_backend.services.ldm_auditor import LDMAuditor
from voicetower_backend.services.orchestrator import MissionOrchestrator
from voicetower_backend.services.workspace import AgentWorkspace


def create_app(
    *,
    settings: Settings | None = None,
    fireworks: FireworksClient | None = None,
    auditor: LDMAuditor | None = None,
    start_background_default: bool = True,
) -> FastAPI:
    cfg = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        db = Database(cfg.db_path)
        await db.connect()
        workspace = AgentWorkspace(cfg.workspaces_dir)
        bus = EventBus()
        fw = fireworks or FireworksClient(
            api_key=cfg.fireworks_api_key,
            base_url=cfg.fireworks_base_url,
            model=cfg.fireworks_model,
        )
        ldm = auditor or LDMAuditor(
            api_key=cfg.openrouter_api_key,
            decisions_url=cfg.openrouter_decisions_url,
            model=cfg.openrouter_ldm_model,
        )
        orchestrator = MissionOrchestrator(
            settings=cfg,
            db=db,
            workspace=workspace,
            bus=bus,
            fireworks=fw,
            auditor=ldm,
        )
        app.state.settings = cfg
        app.state.db = db
        app.state.bus = bus
        app.state.orchestrator = orchestrator
        app.state.start_background_default = start_background_default
        try:
            yield
        finally:
            await orchestrator.shutdown()
            await db.close()

    app = FastAPI(title="VoiceTower API", version="0.1.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    def _orch(req: Request) -> MissionOrchestrator:
        return req.app.state.orchestrator

    def _db(req: Request) -> Database:
        return req.app.state.db

    def _bus(req: Request) -> EventBus:
        return req.app.state.bus

    @app.get("/api/health", response_model=HealthOut)
    async def health(req: Request) -> HealthOut:
        s: Settings = req.app.state.settings
        return HealthOut(
            status="ok",
            fireworks_configured=bool(s.fireworks_api_key.strip()),
            openrouter_configured=bool(s.openrouter_api_key.strip()),
            elevenlabs_configured=bool(s.elevenlabs_agent_id.strip()),
            elevenlabs_agent_id=s.elevenlabs_agent_id.strip(),
            fireworks_model=s.fireworks_model,
            openrouter_ldm_model=s.openrouter_ldm_model,
            audit_interval_seconds=s.audit_interval_seconds,
            drift_alert_threshold=s.drift_alert_threshold,
        )

    @app.post("/api/missions", response_model=MissionOut, status_code=201)
    async def create_mission(body: MissionCreate, req: Request) -> MissionOut:
        return await _orch(req).create_and_start_mission(
            task=body.task,
            agent_count=body.agent_count,
            custom_roles=body.custom_roles,
            start_background=req.app.state.start_background_default,
        )

    @app.get("/api/missions/current", response_model=MissionOut | None)
    async def get_current_mission(req: Request) -> MissionOut | None:
        current = await _db(req).get_current_mission()
        if not current:
            return None
        return await _orch(req).get_mission_out(current["id"])

    @app.get("/api/missions/{mission_id}", response_model=MissionOut)
    async def get_mission(mission_id: str, req: Request) -> MissionOut:
        try:
            return await _orch(req).get_mission_out(mission_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.get("/api/missions/{mission_id}/summary")
    async def get_mission_summary(mission_id: str, req: Request) -> dict:
        try:
            return await _orch(req).get_fleet_summary(mission_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.get("/api/missions/{mission_id}/stream")
    async def stream_mission(mission_id: str, req: Request) -> StreamingResponse:
        mission = await _db(req).get_mission(mission_id)
        if not mission:
            raise HTTPException(status_code=404, detail="Mission not found.")
        return StreamingResponse(
            _bus(req).stream(mission_id),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",
            },
        )

    @app.post("/api/missions/{mission_id}/stop", response_model=MissionOut)
    async def stop_mission(mission_id: str, req: Request) -> MissionOut:
        mission = await _db(req).get_mission(mission_id)
        if not mission:
            raise HTTPException(status_code=404, detail="Mission not found.")
        return await _orch(req).stop_mission(mission_id)

    @app.post("/api/missions/{mission_id}/audit")
    async def audit_mission(mission_id: str, req: Request) -> dict:
        try:
            results = await _orch(req).run_audit_now(mission_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except RuntimeError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        return {"results": results, "count": len(results)}

    @app.get("/api/missions/{mission_id}/priorities", response_model=list[PriorityItem])
    async def list_priorities(mission_id: str, req: Request) -> list[PriorityItem]:
        mission = await _db(req).get_mission(mission_id)
        if not mission:
            raise HTTPException(status_code=404, detail="Mission not found.")
        rows = await _db(req).list_priorities(mission_id)
        return [PriorityItem(**r) for r in rows]

    @app.put("/api/missions/{mission_id}/priorities", response_model=list[PriorityItem])
    async def update_priorities(
        mission_id: str, body: PrioritiesUpdate, req: Request
    ) -> list[PriorityItem]:
        mission = await _db(req).get_mission(mission_id)
        if not mission:
            raise HTTPException(status_code=404, detail="Mission not found.")
        return await _orch(req).replace_priorities(
            mission_id, [p.model_dump() for p in body.priorities]
        )

    @app.post("/api/missions/{mission_id}/priorities/mutate", response_model=list[PriorityItem])
    async def mutate_priorities(
        mission_id: str, body: PriorityMutation, req: Request
    ) -> list[PriorityItem]:
        mission = await _db(req).get_mission(mission_id)
        if not mission:
            raise HTTPException(status_code=404, detail="Mission not found.")
        try:
            return await _orch(req).mutate_priorities(
                mission_id,
                operation=body.operation,
                items=body.items,
                title=body.title,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.get("/api/missions/{mission_id}/agents/{agent_ref}", response_model=AgentDetailOut)
    async def get_agent_detail(
        mission_id: str, agent_ref: str, req: Request
    ) -> AgentDetailOut:
        try:
            return await _orch(req).get_agent_detail(mission_id, agent_ref)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.post("/api/missions/{mission_id}/agents/{agent_ref}/directive", response_model=AgentOut)
    async def send_directive(
        mission_id: str, agent_ref: str, body: DirectiveRequest, req: Request
    ) -> AgentOut:
        try:
            return await _orch(req).apply_directive(
                mission_id, agent_ref, body.instruction, source=body.source
            )
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.post(
        "/api/missions/{mission_id}/agents/{agent_ref}/control",
        response_model=list[AgentOut],
    )
    async def control_agent(
        mission_id: str, agent_ref: str, body: AgentControlRequest, req: Request
    ) -> list[AgentOut]:
        try:
            return await _orch(req).control_agent(mission_id, agent_ref, body.action)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.post(
        "/api/missions/{mission_id}/agents/{agent_ref}/simulate-drift",
        response_model=AgentOut,
    )
    async def simulate_drift(
        mission_id: str,
        agent_ref: str,
        req: Request,
        body: DriftSimulationRequest | None = None,
    ) -> AgentOut:
        try:
            return await _orch(req).simulate_drift(
                mission_id, agent_ref, topic=body.topic if body else None
            )
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.get("/api/voice/signed-url")
    async def voice_signed_url(req: Request) -> dict[str, str]:
        s: Settings = req.app.state.settings
        try:
            signed = await get_signed_url(
                agent_id=s.elevenlabs_agent_id, api_key=s.elevenlabs_api_key
            )
        except ElevenLabsError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        return {"signed_url": signed, "agent_id": s.elevenlabs_agent_id}

    return app


app = create_app()

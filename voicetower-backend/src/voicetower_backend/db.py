from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import aiosqlite


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:10]}"


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS missions (
    id TEXT PRIMARY KEY,
    task TEXT NOT NULL,
    agent_count INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    next_audit_at TEXT
);

CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    mission_id TEXT NOT NULL,
    index_num INTEGER NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    subtask TEXT NOT NULL,
    status TEXT NOT NULL,
    current_action TEXT NOT NULL DEFAULT 'Standing by',
    latest_score REAL,
    latest_drift_reason TEXT,
    drift_injected INTEGER NOT NULL DEFAULT 0,
    drift_prompt TEXT,
    step_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE TABLE IF NOT EXISTS priorities (
    id TEXT PRIMARY KEY,
    mission_id TEXT NOT NULL,
    rank INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    assigned_agent_id TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    updated_at TEXT NOT NULL,
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE TABLE IF NOT EXISTS audit_scores (
    id TEXT PRIMARY KEY,
    mission_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    score REAL NOT NULL,
    alignment_tier TEXT,
    tier_score REAL,
    drift_reason TEXT,
    confidence REAL,
    latency_ms INTEGER,
    cost_usd REAL,
    raw_json TEXT,
    checked_at TEXT NOT NULL,
    FOREIGN KEY (mission_id) REFERENCES missions(id),
    FOREIGN KEY (agent_id) REFERENCES agents(id)
);

CREATE TABLE IF NOT EXISTS agent_events (
    id TEXT PRIMARY KEY,
    mission_id TEXT NOT NULL,
    agent_id TEXT,
    event_type TEXT NOT NULL,
    message TEXT NOT NULL,
    metadata_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE TABLE IF NOT EXISTS directives (
    id TEXT PRIMARY KEY,
    mission_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    source TEXT NOT NULL,
    instruction TEXT NOT NULL,
    consumed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (mission_id) REFERENCES missions(id),
    FOREIGN KEY (agent_id) REFERENCES agents(id)
);

CREATE INDEX IF NOT EXISTS idx_agents_mission ON agents(mission_id, index_num);
CREATE INDEX IF NOT EXISTS idx_priorities_mission ON priorities(mission_id, rank);
CREATE INDEX IF NOT EXISTS idx_audits_agent ON audit_scores(agent_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_mission ON agent_events(mission_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_directives_agent ON directives(agent_id, consumed, created_at);
"""


class Database:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self._conn: aiosqlite.Connection | None = None

    async def connect(self) -> None:
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._conn = await aiosqlite.connect(str(self.db_path))
        self._conn.row_factory = aiosqlite.Row
        await self._conn.execute("PRAGMA journal_mode=WAL;")
        await self._conn.execute("PRAGMA foreign_keys=ON;")
        await self._conn.executescript(SCHEMA_SQL)
        await self._conn.commit()

    async def close(self) -> None:
        if self._conn is not None:
            await self._conn.close()
            self._conn = None

    @property
    def conn(self) -> aiosqlite.Connection:
        if self._conn is None:
            raise RuntimeError("Database is not connected.")
        return self._conn

    async def create_mission(
        self, task: str, agent_count: int, next_audit_at: str | None = None
    ) -> dict[str, Any]:
        mission_id = new_id("msn")
        now = utc_now()
        await self.conn.execute(
            """
            INSERT INTO missions (id, task, agent_count, status, created_at, updated_at, next_audit_at)
            VALUES (?, ?, ?, 'running', ?, ?, ?)
            """,
            (mission_id, task, agent_count, now, now, next_audit_at),
        )
        await self.conn.commit()
        return await self.get_mission(mission_id)  # type: ignore[return-value]

    async def get_mission(self, mission_id: str) -> dict[str, Any] | None:
        cur = await self.conn.execute("SELECT * FROM missions WHERE id = ?", (mission_id,))
        row = await cur.fetchone()
        return dict(row) if row else None

    async def get_current_mission(self) -> dict[str, Any] | None:
        cur = await self.conn.execute(
            "SELECT * FROM missions ORDER BY created_at DESC LIMIT 1"
        )
        row = await cur.fetchone()
        return dict(row) if row else None

    async def update_mission(
        self,
        mission_id: str,
        *,
        status: str | None = None,
        next_audit_at: str | None = None,
        clear_next_audit: bool = False,
    ) -> None:
        fields = ["updated_at = ?"]
        values: list[Any] = [utc_now()]
        if status is not None:
            fields.append("status = ?")
            values.append(status)
        if clear_next_audit:
            fields.append("next_audit_at = NULL")
        elif next_audit_at is not None:
            fields.append("next_audit_at = ?")
            values.append(next_audit_at)
        values.append(mission_id)
        await self.conn.execute(
            f"UPDATE missions SET {', '.join(fields)} WHERE id = ?", values
        )
        await self.conn.commit()

    async def create_agent(
        self,
        mission_id: str,
        index_num: int,
        name: str,
        role: str,
        subtask: str,
        status: str = "working",
        current_action: str = "Initializing workspace",
    ) -> dict[str, Any]:
        agent_id = f"agt_{index_num}_{uuid.uuid4().hex[:6]}"
        now = utc_now()
        await self.conn.execute(
            """
            INSERT INTO agents (
                id, mission_id, index_num, name, role, subtask, status,
                current_action, drift_injected, step_count, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)
            """,
            (agent_id, mission_id, index_num, name, role, subtask, status, current_action, now, now),
        )
        await self.conn.commit()
        return await self.get_agent(agent_id)  # type: ignore[return-value]

    async def get_agent(self, agent_id: str) -> dict[str, Any] | None:
        cur = await self.conn.execute("SELECT * FROM agents WHERE id = ?", (agent_id,))
        row = await cur.fetchone()
        return dict(row) if row else None

    async def list_agents(self, mission_id: str) -> list[dict[str, Any]]:
        cur = await self.conn.execute(
            "SELECT * FROM agents WHERE mission_id = ? ORDER BY index_num ASC",
            (mission_id,),
        )
        rows = await cur.fetchall()
        return [dict(r) for r in rows]

    async def resolve_agent(self, mission_id: str, agent_ref: str) -> dict[str, Any] | None:
        ref = agent_ref.strip()
        if not ref:
            return None
        agents = await self.list_agents(mission_id)
        for agent in agents:
            if agent["id"] == ref:
                return agent
        ref_lower = ref.lower()
        for agent in agents:
            if agent["name"].lower() == ref_lower:
                return agent
        # Match numeric references like "2", "agent 2", "agent_2", "#2"
        match = re.fullmatch(r"(?:agent[\s_-]*)?#?(\d+)", ref_lower)
        if match:
            idx = int(match.group(1))
            for agent in agents:
                if agent["index_num"] == idx:
                    return agent
        # Partial match on name or role
        for agent in agents:
            if ref_lower in agent["name"].lower() or ref_lower in agent["role"].lower():
                return agent
        return None

    async def update_agent(
        self,
        agent_id: str,
        *,
        status: str | None = None,
        current_action: str | None = None,
        latest_score: float | None = None,
        latest_drift_reason: str | None = None,
        drift_injected: bool | None = None,
        drift_prompt: str | None = None,
        clear_drift_prompt: bool = False,
        subtask: str | None = None,
        increment_step: bool = False,
    ) -> dict[str, Any] | None:
        fields = ["updated_at = ?"]
        values: list[Any] = [utc_now()]
        if status is not None:
            fields.append("status = ?")
            values.append(status)
        if current_action is not None:
            fields.append("current_action = ?")
            values.append(current_action)
        if latest_score is not None:
            fields.append("latest_score = ?")
            values.append(latest_score)
        if latest_drift_reason is not None:
            fields.append("latest_drift_reason = ?")
            values.append(latest_drift_reason)
        if drift_injected is not None:
            fields.append("drift_injected = ?")
            values.append(1 if drift_injected else 0)
        if clear_drift_prompt:
            fields.append("drift_prompt = NULL")
        elif drift_prompt is not None:
            fields.append("drift_prompt = ?")
            values.append(drift_prompt)
        if subtask is not None:
            fields.append("subtask = ?")
            values.append(subtask)
        if increment_step:
            fields.append("step_count = step_count + 1")

        values.append(agent_id)
        await self.conn.execute(
            f"UPDATE agents SET {', '.join(fields)} WHERE id = ?", values
        )
        await self.conn.commit()
        return await self.get_agent(agent_id)

    async def replace_priorities(
        self, mission_id: str, items: list[dict[str, Any]]
    ) -> list[dict[str, Any]]:
        now = utc_now()
        await self.conn.execute("DELETE FROM priorities WHERE mission_id = ?", (mission_id,))
        for rank, item in enumerate(items, start=1):
            pid = item.get("id") or new_id("pri")
            await self.conn.execute(
                """
                INSERT INTO priorities (id, mission_id, rank, title, description, assigned_agent_id, status, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    pid,
                    mission_id,
                    rank,
                    item["title"].strip(),
                    (item.get("description") or "").strip(),
                    item.get("assigned_agent_id"),
                    item.get("status") or "active",
                    now,
                ),
            )
        await self.conn.commit()
        return await self.list_priorities(mission_id)

    async def list_priorities(self, mission_id: str) -> list[dict[str, Any]]:
        cur = await self.conn.execute(
            "SELECT * FROM priorities WHERE mission_id = ? ORDER BY rank ASC",
            (mission_id,),
        )
        rows = await cur.fetchall()
        return [dict(r) for r in rows]

    async def add_audit_score(
        self,
        *,
        mission_id: str,
        agent_id: str,
        score: float,
        alignment_tier: str | None = None,
        tier_score: float | None = None,
        drift_reason: str | None = None,
        confidence: float | None = None,
        latency_ms: int | None = None,
        cost_usd: float | None = None,
        raw_json: dict[str, Any] | None = None,
        checked_at: str | None = None,
    ) -> dict[str, Any]:
        audit_id = new_id("aud")
        ts = checked_at or utc_now()
        await self.conn.execute(
            """
            INSERT INTO audit_scores (
                id, mission_id, agent_id, score, alignment_tier, tier_score,
                drift_reason, confidence, latency_ms, cost_usd, raw_json, checked_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                audit_id,
                mission_id,
                agent_id,
                score,
                alignment_tier,
                tier_score,
                drift_reason,
                confidence,
                latency_ms,
                cost_usd,
                json.dumps(raw_json or {}),
                ts,
            ),
        )
        await self.conn.commit()
        return {
            "id": audit_id,
            "mission_id": mission_id,
            "agent_id": agent_id,
            "score": score,
            "alignment_tier": alignment_tier,
            "tier_score": tier_score,
            "drift_reason": drift_reason,
            "confidence": confidence,
            "latency_ms": latency_ms,
            "cost_usd": cost_usd,
            "checked_at": ts,
        }

    async def list_audit_scores(
        self, agent_id: str, limit: int = 40
    ) -> list[dict[str, Any]]:
        cur = await self.conn.execute(
            """
            SELECT id, mission_id, agent_id, score, alignment_tier, tier_score,
                   drift_reason, confidence, latency_ms, cost_usd, checked_at
            FROM audit_scores
            WHERE agent_id = ?
            ORDER BY checked_at DESC
            LIMIT ?
            """,
            (agent_id, limit),
        )
        rows = await cur.fetchall()
        return [dict(r) for r in rows]

    async def score_history_map(
        self, mission_id: str, limit_per_agent: int = 20
    ) -> dict[str, list[float]]:
        cur = await self.conn.execute(
            """
            SELECT agent_id, score
            FROM audit_scores
            WHERE mission_id = ?
            ORDER BY checked_at ASC
            """,
            (mission_id,),
        )
        rows = await cur.fetchall()
        history: dict[str, list[float]] = {}
        for row in rows:
            aid = row["agent_id"]
            history.setdefault(aid, []).append(float(row["score"]))
        return {k: v[-limit_per_agent:] for k, v in history.items()}

    async def add_event(
        self,
        *,
        mission_id: str,
        agent_id: str | None,
        event_type: str,
        message: str,
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        event_id = new_id("evt")
        now = utc_now()
        meta = metadata or {}
        await self.conn.execute(
            """
            INSERT INTO agent_events (id, mission_id, agent_id, event_type, message, metadata_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (event_id, mission_id, agent_id, event_type, message, json.dumps(meta), now),
        )
        await self.conn.commit()
        return {
            "id": event_id,
            "mission_id": mission_id,
            "agent_id": agent_id,
            "event_type": event_type,
            "message": message,
            "metadata": meta,
            "created_at": now,
        }

    async def list_events(
        self,
        mission_id: str,
        *,
        agent_id: str | None = None,
        limit: int = 50,
    ) -> list[dict[str, Any]]:
        if agent_id is not None:
            cur = await self.conn.execute(
                """
                SELECT * FROM agent_events
                WHERE mission_id = ? AND agent_id = ?
                ORDER BY created_at DESC
                LIMIT ?
                """,
                (mission_id, agent_id, limit),
            )
        else:
            cur = await self.conn.execute(
                """
                SELECT * FROM agent_events
                WHERE mission_id = ?
                ORDER BY created_at DESC
                LIMIT ?
                """,
                (mission_id, limit),
            )
        rows = await cur.fetchall()
        result: list[dict[str, Any]] = []
        for r in rows:
            d = dict(r)
            try:
                d["metadata"] = json.loads(d.pop("metadata_json", "{}"))
            except json.JSONDecodeError:
                d["metadata"] = {}
            result.append(d)
        return result

    async def add_directive(
        self, mission_id: str, agent_id: str, instruction: str, source: str = "ui"
    ) -> dict[str, Any]:
        directive_id = new_id("dir")
        now = utc_now()
        await self.conn.execute(
            """
            INSERT INTO directives (id, mission_id, agent_id, source, instruction, consumed, created_at)
            VALUES (?, ?, ?, ?, ?, 0, ?)
            """,
            (directive_id, mission_id, agent_id, source, instruction, now),
        )
        await self.conn.commit()
        return {
            "id": directive_id,
            "mission_id": mission_id,
            "agent_id": agent_id,
            "source": source,
            "instruction": instruction,
            "consumed": 0,
            "created_at": now,
        }

    async def consume_directives(self, agent_id: str) -> list[dict[str, Any]]:
        cur = await self.conn.execute(
            """
            SELECT * FROM directives
            WHERE agent_id = ? AND consumed = 0
            ORDER BY created_at ASC
            """,
            (agent_id,),
        )
        rows = [dict(r) for r in await cur.fetchall()]
        if rows:
            ids = [r["id"] for r in rows]
            placeholders = ",".join("?" for _ in ids)
            await self.conn.execute(
                f"UPDATE directives SET consumed = 1 WHERE id IN ({placeholders})", ids
            )
            await self.conn.commit()
        return rows

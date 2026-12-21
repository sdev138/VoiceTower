from __future__ import annotations

import asyncio
import json
from collections import defaultdict
from datetime import datetime, timezone
from typing import Any, AsyncIterator


class EventBus:
    """In-memory per-mission pub/sub broadcaster for Server-Sent Events."""

    def __init__(self, max_queue_size: int = 200) -> None:
        self._subscribers: dict[str, set[asyncio.Queue[dict[str, Any]]]] = defaultdict(set)
        self._max_queue_size = max_queue_size

    def subscribe(self, mission_id: str) -> asyncio.Queue[dict[str, Any]]:
        queue: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=self._max_queue_size)
        self._subscribers[mission_id].add(queue)
        return queue

    def unsubscribe(self, mission_id: str, queue: asyncio.Queue[dict[str, Any]]) -> None:
        subs = self._subscribers.get(mission_id)
        if not subs:
            return
        subs.discard(queue)
        if not subs:
            self._subscribers.pop(mission_id, None)

    async def publish(self, mission_id: str, event_type: str, data: dict[str, Any]) -> None:
        subs = list(self._subscribers.get(mission_id, ()))
        if not subs:
            return
        payload = {
            "type": event_type,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "data": data,
        }
        for queue in subs:
            if queue.full():
                try:
                    queue.get_nowait()
                except asyncio.QueueEmpty:
                    pass
            try:
                queue.put_nowait(payload)
            except asyncio.QueueFull:
                pass

    async def stream(
        self, mission_id: str, keepalive_seconds: float = 15.0
    ) -> AsyncIterator[str]:
        queue = self.subscribe(mission_id)
        try:
            yield f"event: connected\ndata: {json.dumps({'mission_id': mission_id})}\n\n"
            while True:
                try:
                    payload = await asyncio.wait_for(queue.get(), timeout=keepalive_seconds)
                    event_type = payload["type"]
                    yield f"event: {event_type}\ndata: {json.dumps(payload)}\n\n"
                except asyncio.TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            self.unsubscribe(mission_id, queue)

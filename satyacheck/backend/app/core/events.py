"""
SatyaCheck — In-Memory Event Bus (SSE) & Perceptual Hash Utilities
"""
import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import AsyncGenerator, Optional

logger = logging.getLogger(__name__)


def hamming_distance_hex(h1: Optional[str], h2: Optional[str]) -> int:
    """Compute bit-level Hamming distance between two hex perceptual hashes."""
    if not h1 or not h2:
        return 999
    s1 = h1.strip().lower()
    s2 = h2.strip().lower()
    if len(s1) != len(s2):
        return 999
    try:
        return (int(s1, 16) ^ int(s2, 16)).bit_count()
    except ValueError:
        return 999


class EventBus:
    """Lightweight asyncio fan-out broadcaster for Server-Sent Events (SSE)."""

    def __init__(self) -> None:
        self._subscribers: set[asyncio.Queue] = set()

    def publish(self, event_type: str, data: dict) -> None:
        if not self._subscribers:
            return
        payload = {
            "event": event_type,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "data": data,
        }
        dead: list[asyncio.Queue] = []
        for q in list(self._subscribers):
            try:
                q.put_nowait(payload)
            except asyncio.QueueFull:
                dead.append(q)
        for q in dead:
            self._subscribers.discard(q)

    async def subscribe(self) -> AsyncGenerator[str, None]:
        q: asyncio.Queue = asyncio.Queue(maxsize=100)
        self._subscribers.add(q)
        try:
            yield f"event: connected\ndata: {json.dumps({'status': 'connected'})}\n\n"
            while True:
                try:
                    msg = await asyncio.wait_for(q.get(), timeout=20.0)
                    yield f"event: {msg['event']}\ndata: {json.dumps(msg)}\n\n"
                except asyncio.TimeoutError:
                    yield ": heartbeat\n\n"
        finally:
            self._subscribers.discard(q)


event_bus = EventBus()

"""
Chat Room Router — Powered by NTFY Pub-Sub.
Enables real-time group broadcast and notification exchange over open-source ntfy.sh topic.
Topic default: nexus-alerts-sih2026
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field
import httpx

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat-room", tags=["Chat Room"])

NTFY_DEFAULT_TOPIC = "nexus-alerts-sih2026"
NTFY_BASE_URL = "https://ntfy.sh"


class ChatRoomMessageRequest(BaseModel):
    message: str = Field(..., description="Message body to broadcast")
    sender: str = Field("Anonymous", description="Sender display name")
    topic: str = Field(NTFY_DEFAULT_TOPIC, description="ntfy topic room")
    title: Optional[str] = None
    priority: int = Field(3, ge=1, le=5, description="1=min, 3=default, 4=high, 5=urgent")
    tags: List[str] = Field(default_factory=lambda: ["speech_balloon", "chat"])


class ChatRoomMessageResponse(BaseModel):
    status: str
    topic: str
    id: Optional[str] = None
    time: Optional[int] = None


@router.get("/topic-info")
async def get_topic_info(topic: str = Query(NTFY_DEFAULT_TOPIC)):
    """Return topic room details and web subscription link."""
    return {
        "topic": topic,
        "ntfy_web_url": f"{NTFY_BASE_URL}/{topic}",
        "ntfy_sse_url": f"{NTFY_BASE_URL}/{topic}/sse",
        "ntfy_json_url": f"{NTFY_BASE_URL}/{topic}/json",
        "description": "Real-time group chat room powered by NTFY open-source pub-sub.",
    }


@router.post("/publish", response_model=ChatRoomMessageResponse)
async def publish_message(payload: ChatRoomMessageRequest):
    """
    Publish a message to the NTFY topic room.
    All subscribed browser windows, phones, and systems receive this alert instantly.
    """
    topic = payload.topic or NTFY_DEFAULT_TOPIC
    title = payload.title or f"{payload.sender} via APEX"

    headers = {
        "Title": title,
        "Priority": str(payload.priority),
        "Tags": ",".join(payload.tags),
        "X-Sender": payload.sender,
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                f"{NTFY_BASE_URL}/{topic}",
                content=payload.message,
                headers=headers,
            )
            if resp.status_code not in (200, 201, 202):
                logger.error(f"[ChatRoom] NTFY error {resp.status_code}: {resp.text}")
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"NTFY server error: {resp.status_code}",
                )

            data = resp.json()
            return ChatRoomMessageResponse(
                status="sent",
                topic=topic,
                id=data.get("id"),
                time=data.get("time"),
            )
    except httpx.RequestError as exc:
        logger.error(f"[ChatRoom] Failed to reach NTFY: {exc}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Failed to communicate with NTFY server: {str(exc)}",
        )


@router.get("/history")
async def get_message_history(
    topic: str = Query(NTFY_DEFAULT_TOPIC),
    since: str = Query("24h"),
):
    """
    Fetch past messages from the NTFY topic room (up to given duration, e.g. 24h or all).
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"{NTFY_BASE_URL}/{topic}/json",
                params={"poll": "1", "since": since},
            )
            if resp.status_code != 200:
                return {"messages": []}

            # NTFY returns newline-delimited JSON
            messages = []
            for line in resp.text.splitlines():
                line = line.strip()
                if not line:
                    continue
                try:
                    import json
                    parsed = json.loads(line)
                    if parsed.get("event") == "message":
                        messages.append(parsed)
                except Exception:
                    continue

            return {"messages": messages, "count": len(messages), "topic": topic}
    except Exception as exc:
        logger.warning(f"[ChatRoom] History fetch error: {exc}")
        return {"messages": [], "count": 0, "topic": topic}


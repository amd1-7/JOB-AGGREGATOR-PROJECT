import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.config import settings
from app.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/chatbot", tags=["chatbot"])


class AskBody(BaseModel):
    question: str


@router.post("/ask")
async def ask(body: AskBody, _: User = Depends(get_current_user)):
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{settings.chatbot_url}/chatbot",
                json={"question": body.question},
                headers={"Authorization": f"Bearer {settings.chatbot_secret}"},
            )
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail="Chatbot indisponible")
    except httpx.RequestError:
        raise HTTPException(status_code=503, detail="Service chatbot indisponible")

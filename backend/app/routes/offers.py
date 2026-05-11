from fastapi import APIRouter, Depends, HTTPException, Query, Request
import httpx

from app.config import settings
from app.deps import get_current_user
from app.limiter import limiter

router = APIRouter(prefix="/offers", tags=["offers"])


@router.get("/search")
@limiter.limit("20/minute")
async def search_offers(
    request: Request,
    skills: str = Query(..., description="Compétences séparées par des virgules, ex: React,Python"),
    title: str = Query(..., description="Intitulé du poste, ex: fullstack"),
    page: int = Query(0, ge=0),
    size: int = Query(20, ge=1, le=100),
    _: dict = Depends(get_current_user),
):
    payload = {
        "competence": [s.strip() for s in skills.split(",")],
        "intitule": title,
        "page": page,
        "size": size,
        "apiKey": settings.wlv_api_key,
    }
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(f"{settings.ia_url}/offres", json=payload, timeout=30.0)
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text)
    except httpx.RequestError:
        raise HTTPException(status_code=503, detail="Service IA indisponible")

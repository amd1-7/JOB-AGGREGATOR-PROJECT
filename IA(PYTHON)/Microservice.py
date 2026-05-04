from fastapi import FastAPI,Request,HTTPException,status
from pydantic import BaseModel,ConfigDict

app = FastAPI()

class ModelRequete(BaseModel):
    model_config = ConfigDict(strict=True,extra='forbid')
    competence: list
    size: int
    page: int

IP_AUTORISER = {"127.0.0.1"} 
@app.middleware("http")
async def VerifIp(req:Request,etape_suivante):
    ip = req.client.host

    if ip not in IP_AUTORISER:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    
    return await etape_suivante(req)

@app.get('/')
async def root():
    pass
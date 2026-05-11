from fastapi import FastAPI,Request,HTTPException,status
from pydantic import BaseModel,ConfigDict
from Similarité import TrouverJobCorrespondant
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import jwt
import os

load_dotenv()


@asynccontextmanager
async def lifespan(app:FastAPI):
    app.state.objet = TrouverJobCorrespondant()

    yield

    app.state.objet = None
app = FastAPI(lifespan=lifespan,title="MicroService-IA")

class ModelRequete(BaseModel):
    model_config = ConfigDict(strict=True,extra='forbid')
    competence: list
    size: int
    page: int
    apiKey: str
    intitule:str

IP_AUTORISER = {"127.0.0.1"} 
@app.middleware("http")
async def VerifIp(req:Request,etape_suivante):
    ip = req.client.host

    if ip not in IP_AUTORISER:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    
    return await etape_suivante(req)

@app.middleware("http")
async def VerifToken(req:Request,etape_suivante):
    headers = req.headers
    token = headers.get('authorization','').split(' ')[1]

    try:
        jwt.decode(token,os.getenv('ClésPublic').strip(),algorithms='ES256')
    except jwt.ExpiredSignatureError:
        return HTTPException(detail='token expiré',status_code=status.HTTP_401_UNAUTHORIZED)
    except jwt.InvalidTokenError:
        return HTTPException(detail='token invalide',status_code=status.HTTP_401_UNAUTHORIZED)
    
    return await etape_suivante(req)


@app.post('/offres')
async def root(body:ModelRequete):
    objet = app.state.objet
    try:
        offreBrut = objet.ExtraireOffreParPage(page=body.page, size=body.size, ApiKey=body.apiKey)
        
        comparerProfils = objet.ComparerProfils(
            skills=body.competence, 
            allOffres=offreBrut, 
            intitulé=body.intitule
        )
        
        OffrePropre = objet.TrouverPhraseDescriptive(OffreCorrespond=comparerProfils)
        
        return OffrePropre
    except KeyError:
        raise HTTPException(status_code=status.HTTP_204_NO_CONTENT, detail="Aucune offre correspondante trouvée.")
    except Exception as e:
        print(f"DEBUG SERVEUR - Erreur: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
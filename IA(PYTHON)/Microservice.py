from fastapi import FastAPI,Request,HTTPException,status
from pydantic import BaseModel,ConfigDict,Field
from Similarité import TrouverJobCorrespondant

app = FastAPI()
objet = TrouverJobCorrespondant()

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

@app.post('/offres')
async def root(body:ModelRequete):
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
        raise HTTPException(status_code=404, detail="Aucune offre correspondante trouvée.")
    except Exception as e:
        print(f"DEBUG SERVEUR - Erreur: {e}")
        raise HTTPException(status_code=500, detail=str(e))
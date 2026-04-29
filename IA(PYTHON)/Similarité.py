from sentence_transformers import SentenceTransformer, util
import requests

class TrouverJobCorrespondant:
    model = SentenceTransformer("all-MiniLM-L6-v2")
    offres = {}

    def ExtraireOffreParPage(self,ApiKey,page,size):
        headers = {
        "X-API-Key":ApiKey
        }
        
        query = {
            "size":size,
            "page":page
            }
        
        try:
            reponse = requests.get(url="https://epi-api.welovedevs.com/v1",headers=headers,params=query)
            reponse.raise_for_status()

            offres = reponse.json().get('values',[])
            if offres:
                for index, offre in offres:
                    self.offres[f'offre {index+1}'] = offre
            if not self.offres:
                return "Aucune offres récupérées ..."
            return "Toutes les offres sont récupérées"
        except Exception as e:
            return print(f"Erreur d'envoi de la requète: {e}")
    
    def ComparerProfils(self,skills:list,intitulé):
        for key,value in self.offres:
            Profession = value.get('profession',[])
            LangContent = Profession.get('langContent',[])
            English = LangContent.get('en',[])
            intituléPoste = English.get('displayName',[])


from sentence_transformers import SentenceTransformer, util
from dotenv import load_dotenv
import numpy as np
import requests
import os
import pprint
class TrouverJobCorrespondant:
    def __init__(self):
        self.model_path = "./ModelCompare"
        self.offres = {}
        self.OffresCorrespond = {}
        
        if os.path.exists(self.model_path):
            self.model = SentenceTransformer(self.model_path)
        else:
            print("Premier lancement : téléchargement du modèle...")
            self.model = SentenceTransformer("all-MiniLM-L6-v2")
            self.model.save(self.model_path)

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
                for index, offre in enumerate(offres):
                    self.offres[f'offre {index+1}'] = offre
            if not self.offres:
                return "Erreur Aucune offres récupérées ..."
            return "Toutes les offres sont récupérées"
        except Exception as e:
            return f"Erreur d'envoi de la requète: {e}"
    
    def ComparerProfils(self,skills:list,intitulé):
        for key,value in self.offres.items():
            Profession = value.get('profession',{})
            LangContent = Profession.get('langContent',{})
            English = LangContent.get('en',{})
            intituléPoste = English.get('displayName',"")

            allSkills = value.get('skillsList',{})
            skillsList = []
            for i in allSkills:
                skillsList.append(i.get('name',""))
            
            skillsPoste = " ".join([x for x in skillsList])

            if not skills and not intituléPoste:
                continue
            intituléPosteEmb = self.model.encode(intituléPoste)
            skillsPosteEmb = self.model.encode(skillsPoste)
            
            intituléEmb = self.model.encode(intitulé)
            skillsEmb = self.model.encode(skills)

            self.compareIntitulé = util.cos_sim(intituléEmb,intituléPosteEmb).detach().cpu().numpy().flatten()
            self.compareSkilss = util.cos_sim(skillsEmb,skillsPosteEmb).detach().cpu().numpy().flatten()


            if self.compareIntitulé.mean() > 0.2 and self.compareSkilss.mean() > 0.2:
                self.OffresCorrespond[key] = value
        
        if not self.OffresCorrespond:
            return "Aucune offre Correspondante",{"intitulé":self.compareIntitulé,"skills":self.compareSkilss.mean()}
        return "Offre correspondante",self.OffresCorrespond



if __name__ == '__main__':
    load_dotenv()
    Outil = TrouverJobCorrespondant()
    print(Outil.ExtraireOffreParPage(ApiKey=os.getenv('APIKEY'),page=0,size=50))
    text,data = Outil.ComparerProfils(skills=["Javascript","NodeJS","Docker","Angular","Java","React"],intitulé="ingenieur")

    pprint.pprint(data)
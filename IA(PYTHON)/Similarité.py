from sentence_transformers import SentenceTransformer, util
from dotenv import load_dotenv
import requests
import os

class TrouverJobCorrespondant:
    model = SentenceTransformer("all-MiniLM-L6-v2")
    modelPath = "./ModelCompare"
    model.save(modelPath)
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
                for index, offre in enumerate(offres):
                    self.offres[f'offre {index+1}'] = offre
            if not self.offres:
                return "Aucune offres récupérées ..."
            return "Toutes les offres sont récupérées"
        except Exception as e:
            return f"Erreur d'envoi de la requète: {e}"
    
    def ComparerProfils(self,skills:list,intitulé):
        for key,value in self.offres:
            Profession = value.get('profession',[])
            LangContent = Profession.get('langContent',[])
            English = LangContent.get('en',[])
            intituléPoste = English.get('displayName',[])

            allSkills = value.get('skillsList',[])
            skillsPoste = []
            for i in allSkills:
                skillsPoste.append(i.get('name',[]))


            intituléPosteEmb = self.model.encode(intituléPoste)
            skillsPosteEmb = self.model.encode(skillsPoste)
            
            intituléEmb = self.model.encode(intitulé)
            skillsEmb = self.model.encode(skills)

            self.compareIntitulé = util.cos_sim(intituléEmb,intituléPosteEmb).detach().cpu().numpy()
            self.compareSkilss = util.cos_sim(skillsEmb,skillsPosteEmb).detach().cpu().numpy()



if __name__ == '__main__':
    load_dotenv()
    Outil = TrouverJobCorrespondant()
    print(Outil.ExtraireOffreParPage(ApiKey=os.getenv('APIKEY'),page=0,size=10))
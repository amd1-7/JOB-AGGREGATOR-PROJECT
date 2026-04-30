from sentence_transformers import SentenceTransformer, util
from TrouverMP import TrouverMeilleurPhrases
from TokenPhrase import TokenisationPhrase
from dotenv import load_dotenv
import requests
import os
import spacy

class TrouverJobCorrespondant:
    def __init__(self):
        self.model_path = "./ModelCompare"
        self.nlp = spacy.load("fr_core_news_sm")
        
        if os.path.exists(self.model_path):
            self.model = SentenceTransformer(self.model_path)
        else:
            print("Premier lancement : téléchargement du modèle...")
            self.model = SentenceTransformer("all-MiniLM-L6-v2")
            self.model.save(self.model_path)

    def ExtraireOffreParPage(self,ApiKey,page,size):
        if not ApiKey:
            raise ValueError("Aucune clé API detectée")
        Alloffres = {}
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
                    Alloffres[f'offre {index+1}'] = offre
            if not Alloffres:
                raise ValueError("Aucune offre récupérée")
            return Alloffres
        except Exception as e:
            raise e
    
    def ComparerProfils(self,skills:list,intitulé,allOffres):
        OffresCorrespond = {}
        for key,value in allOffres.items():
            idOffre = value.get("id","")
            if not idOffre:
                raise ValueError("L'id n'existe pas ou n'est pas reconnu")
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

            compareIntitulé = util.cos_sim(intituléEmb,intituléPosteEmb).detach().cpu().numpy().flatten()
            compareSkilss = util.cos_sim(skillsEmb,skillsPosteEmb).detach().cpu().numpy().flatten()


            if compareIntitulé[0] > 0.3 and compareSkilss.mean() > 0.2:
                OffresCorrespond[key] = [value,{"id":idOffre}]
        
        if not OffresCorrespond:
            raise KeyError("Aucune Offre ne correspond")
        return OffresCorrespond

    def TrouverPhraseDescriptive(self,OffreCorrespond):
        if not OffreCorrespond:
            raise KeyError('Aucune offre donnée')
        meilleurPhraseParOffre = {}
        OffrePropre = {}

        for key,value in OffreCorrespond.items():
            PhrasePropre = TokenisationPhrase(value=value,nlp=self.nlp)
            if not PhrasePropre:
                continue
            scores = {phrase: 0.0 for phrase in PhrasePropre.keys()}
            for idxPhrase,phrase in PhrasePropre.items():
                for autrePhrase in PhrasePropre.values():
                    if phrase == autrePhrase:
                        continue
                    score = TrouverMeilleurPhrases(phrase,autrePhrase)
                    scores[idxPhrase] += score
            
                    meilleurPhrase = max(scores,key=scores.get)
                    meilleurPhraseParOffre[key] = meilleurPhrase
        for keyy, valuee in OffreCorrespond.items():
            if keyy in [x for x in meilleurPhraseParOffre.keys()]:
                valuee.append({"description",meilleurPhraseParOffre[keyy]})
                OffrePropre[keyy] = valuee
        
        return OffrePropre

        

if __name__ == '__main__':
    load_dotenv()
    Outil = TrouverJobCorrespondant()
    OFFRE = Outil.ExtraireOffreParPage(ApiKey=os.getenv('APIKEY'),page=0,size=200)
    print(OFFRE["offre 1"])
    data = Outil.ComparerProfils(skills=["Javascript","NodeJS","Docker","Angular","Java","React"],intitulé="full-stack",allOffres=OFFRE)
    for k,v in data.items():
        print(v[1])
        break

    print(Outil.TrouverPhraseDescriptive(OffreCorrespond=data))
""" Ce qui manque à Faire:
-   1. Suppression des dernières offres pou eviter overflow
-   2. Backend
-   3. Dockerfile
-   4. Readme.md Explicatif
 """
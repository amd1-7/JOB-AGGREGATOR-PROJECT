from sentence_transformers import SentenceTransformer, util
from dotenv import load_dotenv
import requests
import os
import pprint
import spacy

def TrouverMeilleurPhrases(lemms1,lemms2):
    if not lemms1 or not lemms2:
        return "Au moins une absence de phrase"
    
    l1 = set(lemms1)
    l2 = set(lemms2)

    l1unionl2 = len(l1 & l2)
    l1interl2 = len(l1 | l2)

    if l1unionl2 == 0:
        return 0.0
        
    return l1interl2 / l1unionl2

class TrouverJobCorrespondant:
    def __init__(self):
        self.model_path = "./ModelCompare"
        self.offres = {}
        self.nlp = spacy.load("fr_core_news_sm")
        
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
        self.OffresCorrespond = {}
        for key,value in self.offres.items():
            idOffre = value.get("id","")
            if idOffre != idOffre:
                return "Cette offre n'existe pas",{}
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


            if self.compareIntitulé[0] > 0.3 and self.compareSkilss.mean() > 0.2:
                self.OffresCorrespond[key] = [value,{"id":idOffre}]
        
        if not self.OffresCorrespond:
            return "Aucune offre Correspondante",{"intitulé":self.compareIntitulé[0],"skills":self.compareSkilss.mean()}
        return f"Offres correspondantes trouvées:\n-Nombre Ofrres: {len(self.OffresCorrespond)}",self.OffresCorrespond


    def TrouverPhraseDescriptive(self,idV):
        if not self.OffresCorrespond:
            return "Aucune Offre correspondant"
        
        for key,value in self.OffresCorrespond.items():
            offre = value[0]
            idOffre = offre.get("id","")
            if idOffre != idV:
                return "Cette offre n'existe pas"
            
            description = offre.get("descriptionPreview","")
            if not description:
                return "Aucune description trouvé.."

            doc = self.nlp(description)
            PhrasePropre = {}
            for phrase in doc.sents:
                motPropre = []
                for mot in phrase:
                    if not mot.is_stop and not mot.is_punct and mot.is_alpha:
                        motPropre.append(mot.lemma_.lower())
                
                if motPropre:
                    PhrasePropre[phrase] = motPropre
                    
            scores = {phrase: 0.0 for phrase in PhrasePropre.keys()}
            for key,phrase in PhrasePropre.items():
                for autrePhrase in PhrasePropre.values():
                    score = TrouverMeilleurPhrases(phrase,autrePhrase)
                    scores[key] += score
            
            meilleurPhrase = max(scores,key=scores.get)

            return {meilleurPhrase:scores[meilleurPhrase]}


                


            

    



































if __name__ == '__main__':
    load_dotenv()
    Outil = TrouverJobCorrespondant()
    print(Outil.ExtraireOffreParPage(ApiKey=os.getenv('APIKEY'),page=0,size=200))
    text,data = Outil.ComparerProfils(skills=["Javascript","NodeJS","Docker","Angular","Java","React"],intitulé="full-stack")
    print(text)
    for k,v in data.items():
        print(v[1])
        break
    desc = Outil.TrouverPhraseDescriptive("-Nu9kMsCy_zqJqv4CPpr")

    print(desc)

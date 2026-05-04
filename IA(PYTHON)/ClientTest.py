from dotenv import load_dotenv
import requests
import json
import os

load_dotenv()

def ClientTest(creerFichier:bool):
    body = {
        'apiKey':os.getenv('APIKEY'),
        'size':200,
        "page":0,
        "intitule":"fullstack",
        "competence":['Angular','HTML5','Javascript','docker']
        }
    try:
        reponse = requests.post(url='http://localhost:8000/offres',json=body)
        reponse.raise_for_status()

        if creerFichier:
            with open('Client.json','w') as f:
                json.dump(reponse.json(),f,indent=4,ensure_ascii=False)
                return
        print(reponse.json())
        return
    except Exception as e:
        print("Erreur: ",e)

if __name__ == '__main__':
    ClientTest(creerFichier=True)
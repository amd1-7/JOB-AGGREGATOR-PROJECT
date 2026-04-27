import requests
from dotenv import load_dotenv
import os

load_dotenv()

def RequestApi(size:int,page:int,ApiKey):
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

        print(reponse.json())
    except Exception as e:
        return print(f"Erreur d'envoi de la requète: {e}")

RequestApi(size=20,page=1,ApiKey=os.getenv('APIKEY'))
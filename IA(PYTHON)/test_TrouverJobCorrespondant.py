from Similarité import TrouverJobCorrespondant
from dotenv import load_dotenv
from unittest.mock import MagicMock
import os
import pytest
import json

def test_ExtraireOffreParPage(mocker):
    with open('ExempleReponse.json','r') as f:
        contenu = json.load(f)

    mocker.patch('Similarité.spacy.load')
    mocker.patch('Similarité.SentenceTransformer')
    mocker.patch('os.path.exists', return_value=True)

    mock_reponse = MagicMock()
    mock_reponse.json.return_value = contenu
    mocker.patch('Similarité.requests.get',return_value=mock_reponse)
    
    objet = TrouverJobCorrespondant()
    offres = objet.ExtraireOffreParPage(page=0,size=50,ApiKey=1234)

    assert isinstance(offres,dict)
    assert 'offre 1' in offres

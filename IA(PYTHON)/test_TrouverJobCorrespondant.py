from Similarité import TrouverJobCorrespondant
from unittest.mock import MagicMock
import pytest
import numpy as np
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

def test_ComparerProfils(mocker):
    contenu = {
        "offre 1": {
            "id": "123",
            "profession": {
                "langContent": {"en": {"displayName": "Developpeur Fullstack"}}
            },
            "skillsList": [{"name": "Angular"}, {"name": "Javascript"}]
        }
    }

    mocker.patch('Similarité.spacy.load')
    mocker.patch('Similarité.SentenceTransformer')
    mocker.patch('os.path.exists', return_value=True)

    mock_tensor = MagicMock()
    mock_tensor.detach().cpu().numpy().flatten.return_value = np.array([0.9])

    mocker.patch('Similarité.util.cos_sim',return_value=mock_tensor)

    objet = TrouverJobCorrespondant()
    OffresCorrespondante = objet.ComparerProfils(intitulé='fullstack',allOffres=contenu,skills=['Angular','HTML5','Javascript'])


    assert isinstance(OffresCorrespondante,dict)
    assert OffresCorrespondante

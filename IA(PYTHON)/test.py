import spacy
from TokenPhrase import TokenisationPhrase

test = [
        {
            "descriptionPreview": "Concepteur-développeur confirmé, vous disposez d'au moins 2 ans d'expériences en développement en Java.\nNous recherchons des développeurs passionnés qui se démarquent par leur culture technologique, leur esprit d’équipe et leur pragmatisme.\nNous offrons un environnement bienveillant où le partage est une valeur clé tant entre nous qu'envers la communauté open source.\nAu sein d'une équipe, vos miss"
        }
    ]
print(TokenisationPhrase(nlp=spacy.load("fr_core_news_sm"),value=test))
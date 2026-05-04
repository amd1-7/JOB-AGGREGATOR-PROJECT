FROM python:3.14.3-slim AS TEST

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

RUN python -m spacy download fr_core_news_sm

COPY /TEST ./TEST/

COPY TrouverMP.py TokenPhrase.py Similarité.py ./

RUN PYTHONPATH=. pytest TEST/


FROM python:3.14.3-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

RUN python -m spacy download fr_core_news_sm

COPY InstallerModel.py .

RUN python3 InstallerModel.py

COPY Similarité.py TokenPhrase.py TrouverMP.py Microservice.py ./

EXPOSE 8000

CMD ["fastapi", "dev", "Microservice.py", "--host", "0.0.0.0", "--port", "8000"]
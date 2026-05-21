import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict

from Chatbot import LLM


class Body(BaseModel):
    model_config = ConfigDict(strict=True, extra='forbid')
    question: str


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.llm = LLM()
    yield
    app.state.llm = None


app = FastAPI(lifespan=lifespan, title='CHATBOT')

ALLOWED_IPS = {ip.strip() for ip in os.getenv("ALLOWED_IPS", "127.0.0.1").split(",") if ip.strip()}


@app.middleware('http')
async def auth(req: Request, call_next):
    if "*" not in ALLOWED_IPS and req.client.host not in ALLOWED_IPS:
        return JSONResponse({"detail": "Forbidden"}, status_code=status.HTTP_401_UNAUTHORIZED)

    token = req.headers.get('authorization', '').replace('Bearer ', '')
    if token != os.getenv('CHATBOT_SECRET', ''):
        return JSONResponse({"detail": "Invalid token"}, status_code=status.HTTP_401_UNAUTHORIZED)

    return await call_next(req)


@app.post('/chatbot')
def ask(body: Body, request: Request):
    return {"answer": request.app.state.llm.Question(body.question)}
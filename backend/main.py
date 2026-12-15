import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import ia
import pymes
from routers import evaluacion, match

app = FastAPI(title="Hackatón 2026: habilidades jóvenes x pymes")

origenes = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origenes, allow_methods=["*"], allow_headers=["*"])

app.include_router(evaluacion.router)
app.include_router(match.router)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "demo_mode": ia.modo_demo(),
        "modelo": ia.DEEPSEEK_MODEL,
        "pymes": len(pymes.cargar()),
    }

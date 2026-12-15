"""Punto de entrada de la API de NEXO. Vercel busca la variable `app` en este archivo."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core import ia
from core.config import settings
from modules import ROUTERS
from modules.pymes.service import cargar as cargar_pymes

app = FastAPI(
    title="NEXO API",
    description="Marketplace entre pymes y jóvenes sin CV. Datos ficticios.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["health"])
def health():
    return {
        "status": "ok",
        "demo_mode": ia.modo_demo(),
        "modelo": settings.ia_modelo,
        "pymes": len(cargar_pymes()),
    }


for router in ROUTERS:
    app.include_router(router)

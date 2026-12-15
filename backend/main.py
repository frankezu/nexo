"""Punto de entrada de la API de NEXO. Vercel busca la variable `app` en este archivo."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from modules import ROUTERS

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
    return {"status": "ok", "demo_mode": settings.demo_mode, "ia": settings.ia_disponible}


for router in ROUTERS:
    app.include_router(router)

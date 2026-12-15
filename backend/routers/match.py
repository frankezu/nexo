"""Cruce del perfil de habilidades con las pymes del recorte del SII."""
from fastapi import APIRouter
from pydantic import BaseModel, Field

import pymes

router = APIRouter(prefix="/api", tags=["match"])


class Rubro(BaseModel):
    rubro: str
    afinidad: float = 0.5


class PerfilMatch(BaseModel):
    rubros: list[Rubro] = Field(default_factory=list)
    palabras_clave: list[str] = Field(default_factory=list)


class PedidoMatch(BaseModel):
    perfil: PerfilMatch
    comuna: str | None = None
    limite: int = Field(20, ge=1, le=50)


@router.post("/match")
def match(pedido: PedidoMatch):
    resultados = pymes.buscar(pedido.perfil.model_dump(), pedido.comuna, pedido.limite)
    return {
        "total_pymes": len(pymes.cargar()),
        "pymes": resultados,
        "nota": "Pymes reales del SII (2025) en rubros afines y que ya contratan gente. El SII no publica vacantes: es una lista para postular o contactar, no ofertas confirmadas.",
    }


@router.get("/comunas")
def comunas():
    return {"comunas": pymes.comunas()}

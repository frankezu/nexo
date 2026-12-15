"""Pymes: datos abiertos del SII (Región Metropolitana) y, más adelante, el perfil de cada pyme."""
from fastapi import APIRouter

from modules.pymes import service

router = APIRouter(prefix="/api/pymes", tags=["pymes"])


@router.get("")
def resumen():
    return {"total": len(service.cargar()), "fuente": "SII, Estadísticas de empresas 2025"}


@router.get("/comunas")
def comunas():
    return {"comunas": service.comunas()}

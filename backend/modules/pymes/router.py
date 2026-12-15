"""Pymes reales del SII: resumen y comunas disponibles."""
from fastapi import APIRouter

from modules.pymes import service

router = APIRouter(prefix="/api/pymes", tags=["pymes"])


@router.get("")
def resumen():
    """Cuántas pymes hay cargadas y de dónde vienen."""
    return service.resumen()


@router.get("/comunas")
def comunas():
    return {"comunas": service.comunas()}

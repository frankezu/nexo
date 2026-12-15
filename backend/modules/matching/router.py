"""Matching explicable entre vacantes y jóvenes."""
from fastapi import APIRouter

from modules.matching import service

router = APIRouter(prefix="/api/matching", tags=["matching"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

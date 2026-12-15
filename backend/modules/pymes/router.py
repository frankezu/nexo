"""Perfil de la pyme y sus necesidades."""
from fastapi import APIRouter

from modules.pymes import service

router = APIRouter(prefix="/api/pymes", tags=["pymes"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

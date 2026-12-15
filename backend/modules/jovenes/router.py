"""Perfil del joven: descubrimiento de habilidades y perfil visual."""
from fastapi import APIRouter

from modules.jovenes import service

router = APIRouter(prefix="/api/jovenes", tags=["jovenes"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

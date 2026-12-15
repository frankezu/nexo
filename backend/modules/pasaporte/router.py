"""Pasaporte de habilidades: evidencias, feedback de la pyme y nivel."""
from fastapi import APIRouter

from modules.pasaporte import service

router = APIRouter(prefix="/api/pasaporte", tags=["pasaporte"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

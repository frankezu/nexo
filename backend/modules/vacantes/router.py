"""Vacantes en lenguaje simple generadas por IA, con chequeo de condiciones dignas."""
from fastapi import APIRouter

from modules.vacantes import service

router = APIRouter(prefix="/api/vacantes", tags=["vacantes"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

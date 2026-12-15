"""Medallas por trabajos hechos en la plataforma (ej.: medalla verde del primer trabajo),
con el detalle de lo que implicó cada trabajo. También la reputación que gana la pyme."""
from fastapi import APIRouter

from modules.medallas import service

router = APIRouter(prefix="/api/medallas", tags=["medallas"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

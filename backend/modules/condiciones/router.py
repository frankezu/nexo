"""Chequeo de condiciones laborales según el Código del Trabajo y la Dirección del Trabajo
(sueldo mínimo proporcional a las horas, jornada, contrato) antes de publicar una vacante."""
from fastapi import APIRouter

from modules.condiciones import service

router = APIRouter(prefix="/api/condiciones", tags=["condiciones"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

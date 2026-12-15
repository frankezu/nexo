"""Desafíos prácticos que la IA evalúa con una rúbrica."""
from fastapi import APIRouter

from modules.desafios import service

router = APIRouter(prefix="/api/desafios", tags=["desafios"])


@router.get("")
def estado():
    """Ruta de ejemplo. Reemplazar por las rutas reales del módulo (ver docs/api.md)."""
    return service.estado()

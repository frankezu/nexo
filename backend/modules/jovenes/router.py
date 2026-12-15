"""Perfil del joven: entrevista con IA para descubrir habilidades sin CV."""
from fastapi import APIRouter, HTTPException

from modules.jovenes import service
from modules.jovenes.schemas import Entrevista

router = APIRouter(prefix="/api/jovenes", tags=["jovenes"])


@router.post("/entrevista/pregunta")
def siguiente_pregunta(e: Entrevista):
    """Siguiente pregunta de la entrevista, o fin=true cuando ya hay suficientes respuestas."""
    return service.siguiente_pregunta(e)


@router.post("/perfil")
def perfil(e: Entrevista):
    """Analiza la entrevista y devuelve el perfil de habilidades."""
    if not e.respuestas:
        raise HTTPException(400, "La entrevista está vacía")
    return service.perfil(e)

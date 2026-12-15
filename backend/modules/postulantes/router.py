"""Postulantes: jóvenes ficticios que postulan a las vacantes publicadas, para que la pyme elija."""
from fastapi import APIRouter

from modules.postulantes import service
from modules.postulantes.schemas import PedidoPostulantes

router = APIRouter(prefix="/api/postulantes", tags=["postulantes"])


@router.post("")
def para_vacante(pedido: PedidoPostulantes):
    """Quiénes postularon a la vacante, ordenados por match, con el porqué y su disponibilidad."""
    return service.para_vacante(pedido.vacante.model_dump(), pedido.comuna, pedido.limite)


@router.get("")
def listar():
    """Todas las personas ficticias de la demo (data/postulantes.json)."""
    return {"personas": service.personas(), "nota": "Personas ficticias para la demo de NEXO."}

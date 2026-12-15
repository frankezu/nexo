"""Desafíos prácticos que la IA evalúa con una rúbrica."""
from fastapi import APIRouter, HTTPException

from modules.desafios import service
from modules.desafios.schemas import Entrega, EntregaOferta, Oferta

router = APIRouter(prefix="/api/desafios", tags=["desafios"])

MINIMO_CARACTERES = 30


def _revisar(respuesta: str) -> str:
    texto = respuesta.strip()
    if len(texto) < MINIMO_CARACTERES:
        raise HTTPException(400, "Tu respuesta es muy corta: escribe al menos un par de frases")
    return texto


@router.get("")
def listar():
    """Desafíos de práctica del catálogo, uno por área."""
    return {
        "desafios": service.listar(),
        "aprobado_desde": service.PUNTAJE_APROBADO,
        "nota": "Son simulaciones con pymes ficticias para practicar: no es trabajo gratis para ninguna empresa.",
    }


@router.post("/oferta")
def desafio_de_oferta(o: Oferta):
    """Arma el desafío de una vacante publicada, con una rúbrica hecha con sus competencias."""
    if not o.vacante.desafio.strip():
        raise HTTPException(400, "Esta oferta no tiene desafío")
    return service.publico(service.desde_vacante(o.vacante.model_dump()))


@router.post("/oferta/evaluar")
def evaluar_oferta(e: EntregaOferta):
    if not e.vacante.desafio.strip():
        raise HTTPException(400, "Esta oferta no tiene desafío")
    return service.evaluar(service.desde_vacante(e.vacante.model_dump()), _revisar(e.respuesta))


@router.get("/{desafio_id}")
def obtener(desafio_id: str):
    d = service.obtener(desafio_id)
    if d is None:
        raise HTTPException(404, "No encontramos ese desafío")
    return d


@router.post("/{desafio_id}/evaluar")
def evaluar(desafio_id: str, e: Entrega):
    """Evalúa la respuesta con la rúbrica del desafío: nivel por criterio, puntaje y feedback."""
    d = service.obtener(desafio_id, con_pauta=True)
    if d is None:
        raise HTTPException(404, "No encontramos ese desafío")
    return service.evaluar(d, _revisar(e.respuesta))

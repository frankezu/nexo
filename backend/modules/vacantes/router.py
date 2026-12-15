"""Asistente de la pyme: conversa sobre el negocio, propone un empleo juvenil y lo publica
en el portal solo si pasa el chequeo de condiciones laborales."""
from fastapi import APIRouter, HTTPException

from modules.vacantes import service
from modules.vacantes.schemas import PedidoChat, PedidoPublicar

router = APIRouter(prefix="/api/vacantes", tags=["vacantes"])


@router.post("/chat")
def chat(pedido: PedidoChat):
    """Responde el último mensaje de la pyme. Puede proponer una vacante (con su chequeo legal) o pedir publicarla."""
    mensajes = [m.model_dump() for m in pedido.mensajes]
    borrador = pedido.borrador.model_dump() if pedido.borrador else None
    return service.conversar(mensajes, borrador)


@router.post("")
def publicar(pedido: PedidoPublicar):
    """Publica la vacante en el portal. Responde 422 si falta la región, la comuna o la modalidad, o si no cumple
    la normativa laboral (con el detalle)."""
    try:
        return service.publicar(pedido.vacante.model_dump(), pedido.pyme)
    except service.FaltaUbicacion as e:
        raise HTTPException(422, str(e))
    except service.NoCumple as e:
        raise HTTPException(422, {"mensaje": str(e), "condiciones": e.chequeo})


@router.get("")
def listar():
    """Vacantes publicadas en esta instancia del backend (en memoria, se borran al reiniciar)."""
    return {"vacantes": service.listar()}

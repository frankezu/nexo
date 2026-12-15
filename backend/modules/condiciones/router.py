"""Chequeo de condiciones laborales según el Código del Trabajo y la Dirección del Trabajo
(sueldo mínimo proporcional a las horas, jornada, contrato) antes de publicar una vacante."""
from fastapi import APIRouter

from pydantic import BaseModel, Field

from modules.condiciones import asistente, conocimiento, service
from modules.condiciones.schemas import CondicionesVacante

router = APIRouter(prefix="/api/condiciones", tags=["condiciones"])


@router.get("")
def valores():
    """Valores legales que usa el validador."""
    return {
        "ingreso_minimo": service.INGRESO_MINIMO,
        "horas_maximas": service.HORAS_MAXIMAS,
        "horas_parcial": service.HORAS_PARCIAL,
        "valor_hora_minimo": service.VALOR_HORA_MINIMO,
    }


@router.post("/validar")
def validar(v: CondicionesVacante):
    """Revisa una vacante regla por regla. Si todas están ok, la vacante recibe el sello."""
    return service.validar(v.model_dump())


@router.get("/temas")
def temas(rol: str = "pyme"):
    """Base legal en lenguaje simple, con fuentes, para la pyme o para la persona joven (?rol=joven)."""
    return {"temas": [{**{k: t[k] for k in ("id", "titulo", "fuente", "url")}, "resumen": conocimiento.texto(t, rol)} for t in conocimiento.TEMAS]}


class MensajeDerechos(BaseModel):
    rol: str = Field(pattern="^(joven|ia)$")
    texto: str = Field(max_length=2000)


class PedidoDerechos(BaseModel):
    mensajes: list[MensajeDerechos] = Field(min_length=1, max_length=40)


@router.post("/asistente")
def asistente_joven(pedido: PedidoDerechos):
    """Asistente de derechos laborales para la persona joven: responde dudas y revisa si una oferta es legal."""
    return asistente.responder([m.model_dump() for m in pedido.mensajes])

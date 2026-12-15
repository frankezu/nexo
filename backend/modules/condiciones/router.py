"""Chequeo de condiciones laborales según el Código del Trabajo y la Dirección del Trabajo
(sueldo mínimo proporcional a las horas, jornada, contrato) antes de publicar una vacante."""
from fastapi import APIRouter

from modules.condiciones import conocimiento, service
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
def temas():
    """Base legal en lenguaje simple, con fuentes. Es el contexto del asistente y la base del modo aprender."""
    return {"temas": [{k: t[k] for k in ("id", "titulo", "resumen", "fuente", "url")} for t in conocimiento.TEMAS]}

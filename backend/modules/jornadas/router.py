"""Calendario del joven: qué días trabajó, cuántas horas y cuánto ganó."""
from datetime import date

from fastapi import APIRouter, HTTPException

from modules.jornadas import service

router = APIRouter(prefix="/api/jornadas", tags=["jornadas"])


@router.get("")
def del_mes(mes: str | None = None):
    """mes en formato AAAA-MM (por defecto, el mes actual). Datos ficticios por ahora."""
    hoy = date.today()
    try:
        anio, m = (int(x) for x in mes.split("-")) if mes else (hoy.year, hoy.month)
        date(anio, m, 1)
    except ValueError:
        raise HTTPException(400, "mes debe ser AAAA-MM")
    return service.jornadas_del_mes(anio, m, hoy)

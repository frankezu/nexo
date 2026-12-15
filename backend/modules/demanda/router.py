"""Demanda de la pyme: calendario de ventas y qué días conviene contratar."""
from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse

from modules.demanda import service
from modules.demanda.schemas import PedidoDemanda

router = APIRouter(prefix="/api/demanda", tags=["demanda"])


@router.post("/analizar")
def analizar(pedido: PedidoDemanda):
    """Promedio por día de la semana, calendario coloreado y recomendación de días y costo."""
    try:
        return service.analizar(pedido.csv, pedido.horas_turno, pedido.comuna, pedido.ejemplo)
    except service.CSVInvalido as e:
        raise HTTPException(400, str(e))


@router.get("/ejemplos")
def ejemplos():
    return {"ejemplos": service.ejemplos()}


@router.get("/ejemplos/{pid}", response_class=PlainTextResponse)
def ejemplo(pid: str):
    """CSV ficticio de ejemplo (también sirve como plantilla para descargar)."""
    try:
        return service.ejemplo_csv(pid)
    except KeyError:
        raise HTTPException(404, "Ejemplo no encontrado")

"""Modelos Pydantic de entrada y salida del módulo condiciones."""
from typing import Literal

from pydantic import BaseModel, Field


class CondicionesVacante(BaseModel):
    """Lo mínimo de una vacante que se necesita para revisar si cumple la ley."""
    horas_semana: float = Field(0, ge=0, le=80)
    dias: list[str] = Field(default_factory=list, max_length=7)
    horario: str = ""
    pago: int = Field(0, ge=0)
    pago_unidad: Literal["mes", "turno"] = "mes"
    tipo_contrato: str = ""

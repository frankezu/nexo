"""Modelos Pydantic de entrada y salida del módulo demanda."""
from pydantic import BaseModel, Field


class PedidoDemanda(BaseModel):
    csv: str = Field(max_length=2_000_000, description="Contenido del CSV: columnas fecha y ventas")
    horas_turno: int = Field(6, ge=2, le=10)
    comuna: str | None = None
    ejemplo: str | None = Field(None, description="Id del ejemplo usado, para no sugerirse a sí mismo")

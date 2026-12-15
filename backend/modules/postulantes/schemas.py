"""Modelos de entrada del módulo postulantes."""
from pydantic import BaseModel, Field


class VacantePostulable(BaseModel):
    """Lo que hace falta de una vacante para saber quién postula. Acepta la vacante publicada completa."""
    id: str | None = None
    titulo: str = ""
    rol: str = "otro"
    competencias: list[str] = Field(default_factory=list, max_length=12)
    dias: list[str] = Field(default_factory=list, max_length=7)
    horario: str = ""


class PedidoPostulantes(BaseModel):
    vacante: VacantePostulable
    comuna: str | None = Field(None, max_length=60)
    limite: int = Field(12, ge=1, le=30)

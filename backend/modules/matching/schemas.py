"""Modelos de entrada del matching."""
from pydantic import BaseModel, Field


class Rubro(BaseModel):
    rubro: str
    afinidad: float = 0.5


class PerfilMatch(BaseModel):
    rubros: list[Rubro] = Field(default_factory=list)
    palabras_clave: list[str] = Field(default_factory=list)


class PedidoMatch(BaseModel):
    perfil: PerfilMatch
    comuna: str | None = None
    limite: int = Field(20, ge=1, le=50)

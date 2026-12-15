"""Modelos Pydantic de entrada y salida del módulo matching."""
from pydantic import BaseModel, Field


class RubroAfin(BaseModel):
    rubro: str
    afinidad: float = 0.5


class PerfilMatch(BaseModel):
    rubros: list[RubroAfin] = Field(default_factory=list)
    palabras_clave: list[str] = Field(default_factory=list)


class PedidoMatchPymes(BaseModel):
    perfil: PerfilMatch
    comuna: str | None = None
    limite: int = Field(20, ge=1, le=50)

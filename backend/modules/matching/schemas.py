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


class HabilidadJoven(BaseModel):
    nombre: str
    nivel: int = Field(3, ge=1, le=5)


class PerfilJoven(BaseModel):
    """Perfil que la entrevista con IA le dio a una persona joven (no hay CV ni datos personales)."""
    id: str
    nombre: str
    comuna: str | None = None
    habilidades: list[HabilidadJoven] = Field(default_factory=list)
    roles: list[str] = Field(default_factory=list)


class PedidoCandidatos(BaseModel):
    competencias: list[str] = Field(default_factory=list)
    comuna: str | None = None
    perfiles: list[PerfilJoven] = Field(default_factory=list)

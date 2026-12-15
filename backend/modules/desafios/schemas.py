"""Modelos Pydantic de entrada del módulo desafios."""
from pydantic import BaseModel, Field


class Entrega(BaseModel):
    """Respuesta del joven a un desafío."""
    respuesta: str = Field(max_length=4000)


class VacanteDesafio(BaseModel):
    """Lo necesario de una vacante publicada para armar su desafío (las vacantes viven en el navegador)."""
    id: str = Field(default="", max_length=60)
    titulo: str = Field(default="", max_length=200)
    pyme: str = Field(default="", max_length=200)
    competencias: list[str] = Field(default_factory=list, max_length=10)
    tareas: list[str] = Field(default_factory=list, max_length=10)
    desafio: str = Field(max_length=1000)


class Oferta(BaseModel):
    vacante: VacanteDesafio


class EntregaOferta(Oferta):
    respuesta: str = Field(max_length=4000)

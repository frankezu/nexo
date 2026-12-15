"""Modelos Pydantic de entrada y salida del módulo jovenes."""
from pydantic import BaseModel, Field


class Respuesta(BaseModel):
    pregunta: str = Field(max_length=500)
    respuesta: str = Field(max_length=1500)


class Entrevista(BaseModel):
    respuestas: list[Respuesta] = Field(default_factory=list, max_length=12)

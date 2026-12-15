"""Modelos Pydantic de entrada y salida del módulo vacantes."""
from typing import Literal

from pydantic import BaseModel, Field


class Vacante(BaseModel):
    """Vacante por competencias, en lenguaje simple. La arma el asistente y la pyme la confirma."""
    titulo: str = Field(max_length=120)
    rol: str = "otro"
    resumen: str = ""
    motivo: str = ""
    tareas: list[str] = Field(default_factory=list, max_length=10)
    competencias: list[str] = Field(default_factory=list, max_length=10)
    horas_semana: float = Field(0, ge=0, le=80)
    dias: list[str] = Field(default_factory=list, max_length=7)
    horario: str = ""
    pago: int = Field(0, ge=0)
    pago_unidad: Literal["mes", "turno"] = "mes"
    tipo_contrato: str = ""
    desafio: str = ""
    # Dónde y cómo se trabaja. Se piden antes de publicar; en el borrador pueden venir vacías.
    region: str = Field("", max_length=60)
    comuna: str = Field("", max_length=60)
    modalidad: Literal["presencial", "hibrido", "remoto", ""] = ""


class Mensaje(BaseModel):
    rol: Literal["pyme", "ia"]
    texto: str = Field(max_length=2000)


class PedidoChat(BaseModel):
    mensajes: list[Mensaje] = Field(min_length=1, max_length=40)
    borrador: Vacante | None = None


class PedidoPublicar(BaseModel):
    vacante: Vacante
    pyme: str | None = Field(None, max_length=120)

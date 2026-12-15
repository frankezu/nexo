"""Entrevista adaptativa con IA para descubrir habilidades de una persona joven."""
import json
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

import ia
from pymes import RUBROS_SII

router = APIRouter(prefix="/api/evaluacion", tags=["evaluación"])

TOTAL_PREGUNTAS = 6
DEMO = Path(__file__).parent.parent / "data" / "demo"

# Las 2 primeras son fijas (dan contexto); las siguientes las genera la IA según las respuestas.
PREGUNTAS_FIJAS = [
    {
        "pregunta": "Para partir, ¿qué has estudiado o estás estudiando? Puede ser liceo, técnico, instituto, universidad o cursos online.",
        "tipo": "abierta",
        "opciones": [],
        "objetivo": "formación",
    },
    {
        "pregunta": "¿Has trabajado alguna vez, aunque sea informal? Pololos, negocio familiar, ventas por redes, voluntariado... cuéntame qué hacías.",
        "tipo": "abierta",
        "opciones": [],
        "objetivo": "experiencia",
    },
]
# Plan B cuando no hay IA: preguntas de respaldo para completar la entrevista.
PREGUNTAS_RESPALDO = [
    {
        "pregunta": "Si un cliente llega molesto porque su pedido se atrasó, ¿qué harías?",
        "tipo": "abierta",
        "opciones": [],
        "objetivo": "trato con clientes",
    },
    {
        "pregunta": "¿Con qué te sientes más cómodo trabajando?",
        "tipo": "opcion",
        "opciones": ["Con personas", "Con computadores", "Con herramientas o máquinas", "Con comida", "Con números y orden"],
        "objetivo": "preferencias",
    },
    {
        "pregunta": "Cuéntame algo que hayas aprendido por tu cuenta, por ejemplo con videos o practicando. ¿Cómo lo hiciste?",
        "tipo": "abierta",
        "opciones": [],
        "objetivo": "autoaprendizaje",
    },
    {
        "pregunta": "En un grupo de trabajo o equipo, ¿qué rol sueles tomar?",
        "tipo": "opcion",
        "opciones": ["Organizo", "Propongo ideas", "Ejecuto lo que hay que hacer", "Ayudo a que todos se lleven bien"],
        "objetivo": "trabajo en equipo",
    },
]


class Respuesta(BaseModel):
    pregunta: str = Field(max_length=500)
    respuesta: str = Field(max_length=1500)


class Entrevista(BaseModel):
    respuestas: list[Respuesta] = Field(default_factory=list, max_length=12)


def _transcripcion(e: Entrevista) -> str:
    return "\n".join(f"P{i + 1}: {r.pregunta}\nR{i + 1}: {r.respuesta}" for i, r in enumerate(e.respuestas))


@router.post("/pregunta")
def siguiente_pregunta(e: Entrevista):
    """Devuelve la siguiente pregunta, o fin=true cuando ya hay suficientes respuestas."""
    n = len(e.respuestas)
    base = {"numero": n + 1, "total": TOTAL_PREGUNTAS, "fin": False}
    if n >= TOTAL_PREGUNTAS:
        return {**base, "numero": n, "fin": True}
    if n < len(PREGUNTAS_FIJAS):
        return {**base, **PREGUNTAS_FIJAS[n], "fuente": "fija"}
    if not ia.modo_demo():
        try:
            q = ia.pedir_json(
                ia.prompt("evaluacion_pregunta"),
                f"Entrevista hasta ahora:\n{_transcripcion(e)}\n\nQuedan {TOTAL_PREGUNTAS - n} preguntas. Propón la siguiente.",
                temperatura=0.7,
            )
            if q.get("pregunta"):
                return {
                    **base,
                    "pregunta": str(q["pregunta"]),
                    "tipo": "opcion" if q.get("tipo") == "opcion" and q.get("opciones") else "abierta",
                    "opciones": [str(o) for o in q.get("opciones") or []][:5],
                    "objetivo": str(q.get("objetivo", "")),
                    "fuente": "ia",
                }
        except ia.IAError:
            pass  # cae a las preguntas de respaldo para que la demo no se corte
    q = PREGUNTAS_RESPALDO[(n - len(PREGUNTAS_FIJAS)) % len(PREGUNTAS_RESPALDO)]
    return {**base, **q, "fuente": "respaldo"}


@router.post("/perfil")
def perfil(e: Entrevista):
    """Analiza la entrevista y devuelve habilidades, rubros afines y palabras clave para el match."""
    if not e.respuestas:
        raise HTTPException(400, "La entrevista está vacía")
    if ia.modo_demo():
        return {**json.loads((DEMO / "perfil.json").read_text(encoding="utf-8")), "fuente": "demo"}
    sistema = ia.prompt("evaluacion_perfil").replace("{rubros}", "\n".join(f"- {r}" for r in RUBROS_SII))
    try:
        p = ia.pedir_json(sistema, f"Entrevista:\n{_transcripcion(e)}", temperatura=0.3)
    except ia.IAError as err:
        raise HTTPException(502, f"No se pudo analizar la entrevista: {err}")
    p.setdefault("habilidades", [])
    p.setdefault("rubros", [])
    p.setdefault("palabras_clave", [])
    p.setdefault("roles", [])
    p.setdefault("a_mejorar", [])
    return {**p, "fuente": "ia"}

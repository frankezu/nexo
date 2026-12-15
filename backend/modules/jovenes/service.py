"""Lógica del módulo jovenes: entrevista adaptativa con IA que descubre habilidades sin CV."""
from core import ia
from modules.jovenes.schemas import Entrevista
from modules.pymes.service import RUBROS_SII

TOTAL_PREGUNTAS = 6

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


def _transcripcion(e: Entrevista) -> list[dict]:
    return [r.model_dump() for r in e.respuestas]


def siguiente_pregunta(e: Entrevista) -> dict:
    """2 preguntas fijas, luego la IA propone las siguientes. Sin IA, preguntas de respaldo."""
    n = len(e.respuestas)
    base = {"numero": n + 1, "total": TOTAL_PREGUNTAS, "fin": False}
    if n >= TOTAL_PREGUNTAS:
        return {**base, "numero": n, "fin": True}
    if n < len(PREGUNTAS_FIJAS):
        return {**base, **PREGUNTAS_FIJAS[n], "fuente": "fija"}
    q, origen = ia.pedir_json(
        "jovenes",
        {"entrevista": _transcripcion(e), "preguntas_restantes": TOTAL_PREGUNTAS - n},
        prompt="pregunta",
        temperatura=0.7,
        modo_json=True,
    )
    if origen == "ia" and q.get("pregunta"):
        opciones = [str(o) for o in q.get("opciones") or []][:5]
        return {
            **base,
            "pregunta": str(q["pregunta"]),
            "tipo": "opcion" if q.get("tipo") == "opcion" and opciones else "abierta",
            "opciones": opciones,
            "objetivo": str(q.get("objetivo", "")),
            "fuente": "ia",
        }
    q = PREGUNTAS_RESPALDO[(n - len(PREGUNTAS_FIJAS)) % len(PREGUNTAS_RESPALDO)]
    return {**base, **q, "fuente": "respaldo"}


def perfil(e: Entrevista) -> dict:
    """Habilidades con evidencia, rubros SII afines y palabras clave para el match con pymes."""
    p, origen = ia.pedir_json(
        "jovenes",
        {"entrevista": _transcripcion(e), "rubros_validos": RUBROS_SII},
        prompt="perfil",
        modo_json=True,
    )
    for campo in ("habilidades", "rubros", "palabras_clave", "roles", "a_mejorar"):
        p.setdefault(campo, [])
    p.setdefault("resumen", "")
    return {**p, "fuente": origen}

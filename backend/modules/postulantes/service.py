"""Postulantes de la demo: personas jóvenes ficticias (data/postulantes.json) que postulan a cada vacante
publicada, para que la pyme vea opciones con habilidades distintas y elija a quien le sirve.

- Postula quien puede trabajar los días y el horario de la vacante y tiene algo de lo que pide.
- El puntaje es el mismo del matching de jóvenes (competencias 70, comuna 20, habilidades fuertes 10).
- La misma vacante muestra siempre a las mismas personas, en el mismo orden (sin azar entre recargas).
- Si hay alguien que busca su primer empleo entre los que postularon, siempre queda en la lista.
"""
import hashlib
import re

from core.store import coleccion
from modules.matching.service import PESO_COMUNA_JOVEN, PESO_FUERTES, PESO_HABILIDADES, mejor_habilidad
from modules.pymes.service import normalizar

DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
CON_EXPERIENCIA = {"experiencia-adquirida", "permanencia-laboral", "trayectoria-en-desarrollo"}


def personas() -> list[dict]:
    return coleccion("postulantes").listar()


def _franja(horario: str) -> str | None:
    """«15:00 a 19:00» -> tarde; «08:00 a 13:00» -> mañana; «11:00 a 17:00» -> todo el día."""
    m = re.search(r"(\d{1,2})(?::\d{2})?\s*(?:a|-|hasta)\s*(\d{1,2})", horario or "")
    if not m:
        return None
    inicio, fin = int(m.group(1)), int(m.group(2))
    if inicio < 13 and fin > 15:
        return "todo el día"
    return "mañana" if inicio < 13 else "tarde"


def _lista(items: list[str]) -> str:
    return items[0] if len(items) == 1 else ", ".join(items[:-1]) + " y " + items[-1]


def _minuscula(texto: str) -> str:
    """Primera letra en minúscula para usarla dentro de una frase, sin tocar nombres como Excel."""
    return texto[:1].lower() + texto[1:]


def _plural(dia: str) -> str:
    return dia + "s" if dia in ("sábado", "domingo") else dia


def _desempate(semilla: str, persona_id: str) -> float:
    """Entre 0 y 4 puntos, fijo por vacante y persona: dos vacantes parecidas no muestran el mismo orden."""
    h = hashlib.sha1(f"{semilla}:{persona_id}".encode()).digest()
    return h[0] / 64


def evaluar(persona: dict, competencias: list[str], dias: list[str], franja: str | None, comuna: str | None) -> dict:
    habilidades = persona.get("habilidades", [])
    calzan, faltan, suma = [], [], 0.0
    for c in competencias:
        h = mejor_habilidad(c, habilidades)
        if h:
            suma += h.get("nivel", 0) / 5
            calzan.append({"competencia": c, "habilidad": h["nombre"], "nivel": h.get("nivel", 0)})
        else:
            faltan.append(c)
    puntaje = PESO_HABILIDADES * suma / len(competencias) if competencias else 0

    cerca = bool(comuna) and normalizar(persona.get("comuna")) == normalizar(comuna)
    if cerca:
        puntaje += PESO_COMUNA_JOVEN
    fuertes = [h for h in habilidades if h.get("nivel", 0) >= 4]
    if fuertes:
        puntaje += PESO_FUERTES * min(len(fuertes), 2) / 2

    disp = persona.get("disponibilidad", {})
    puede = [d for d in dias if d in disp.get("dias", [])]
    cobertura = len(puede) / len(dias) if dias else 1.0
    su_franja = disp.get("franja")
    choca = bool(franja) and franja != "todo el día" and su_franja not in ("todo el día", franja)
    parcial = franja == "todo el día" and su_franja in ("mañana", "tarde")

    motivos = []
    if calzan:
        motivos.append("Demuestra " + ", ".join(f"{_minuscula(x['habilidad'])} ({x['nivel']}/5)" for x in calzan[:3]))
    if cerca:
        motivos.append(f"Vive en {persona['comuna']}, cerca de tu local")
    if dias:
        if len(puede) == len(dias):
            motivos.append("Puede " + ("el " + puede[0] if len(puede) == 1 else f"los {len(puede)} días que pides"))
        elif puede:
            no = [d for d in dias if d not in puede]
            motivos.append(f"Puede {len(puede)} de {len(dias)} días (no puede {' ni '.join(no)})")
    if parcial:
        motivos.append(f"Solo puede en la {su_franja}")
    if faltan:
        motivos.append("Aún no demuestra " + " ni ".join(_minuscula(f) for f in faltan[:2]))

    relevantes = calzan or [{"habilidad": h["nombre"], "nivel": h.get("nivel", 0)} for h in habilidades]
    fuerte = max(relevantes, key=lambda x: x["nivel"], default=None)
    return {
        **{k: persona.get(k) for k in ("id", "nombre", "edad", "comuna", "estudios", "experiencia", "mensaje", "insignias", "primer_empleo")},
        "habilidades": sorted(habilidades, key=lambda h: -h.get("nivel", 0)),
        "roles": persona.get("roles", []),
        "puntaje": round(min(puntaje, 100)),
        "cumple": len(calzan),
        "total": len(competencias),
        "calzan": calzan,
        "faltan": faltan,
        "destaca": f"{fuerte['habilidad']} ({fuerte['nivel']}/5)" if fuerte else None,
        "disponibilidad": {**disp, "puede": puede, "cobertura": round(cobertura, 2)},
        "motivos": motivos,
        "_cerca": cerca,
        "_choca": choca,
    }


def para_vacante(vacante: dict, comuna: str | None = None, limite: int = 12) -> dict:
    competencias = [c.strip() for c in vacante.get("competencias", []) if c and c.strip()]
    dias = [d for d in (vacante.get("dias") or []) if d in DIAS]
    franja = _franja(vacante.get("horario", ""))
    rol = normalizar(vacante.get("rol") or "")
    evaluados = [evaluar(p, competencias, dias, franja, comuna) for p in personas()]

    def interesa(e: dict) -> bool:
        return e["cumple"] > 0 or rol in {normalizar(r) for r in e["roles"]}

    # Quien no puede los días o el horario no postula. Si con eso quedan muy pocos, se afloja.
    postulan = [e for e in evaluados if interesa(e) and e["disponibilidad"]["cobertura"] >= 0.6 and not e["_choca"]]
    if len(postulan) < 4:
        postulan = [e for e in evaluados if interesa(e) and (e["disponibilidad"]["cobertura"] > 0 or not dias)]
    if len(postulan) < 4:
        postulan = evaluados

    semilla = vacante.get("id") or vacante.get("titulo") or "demo"
    postulan.sort(key=lambda e: (-(e["puntaje"] + _desempate(semilla, e["id"])), e["id"]))
    lista = postulan[:limite]
    primer = next((e for e in postulan if e["primer_empleo"]), None)
    if primer and primer not in lista:
        lista[-1] = primer  # NEXO es para el primer empleo: siempre hay al menos una opción así.
    lista.sort(key=lambda e: -e["puntaje"])

    for n, e in enumerate(lista):
        etiquetas = []
        if n == 0:
            etiquetas.append("Mejor match")
        if e["total"] and e["cumple"] == e["total"]:
            etiquetas.append("Tiene todo lo que pides")
        if e.pop("_cerca"):
            etiquetas.append("Vive cerca")
        if e["primer_empleo"]:
            etiquetas.append("Busca su primer empleo")
        elif CON_EXPERIENCIA & set(e["insignias"] or []):
            etiquetas.append("Con experiencia")
        e["etiquetas"] = etiquetas
        e.pop("_choca", None)

    dias_txt = _lista([_plural(d) for d in dias]) if dias else None
    return {
        "total_postulantes": len(postulan),
        "postulantes": lista,
        "resumen": f"Postularon {len(postulan)} jóvenes" + (f" que pueden los {dias_txt}" if dias_txt and len(dias) <= 3 else ""),
        "nota": "Personas ficticias para la demo. Sin CV ni fotos: solo habilidades demostradas, disponibilidad y comuna. Tú eliges.",
    }

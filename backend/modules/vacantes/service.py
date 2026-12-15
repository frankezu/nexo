"""Asistente de la pyme: conversa sobre el problema del negocio, recomienda crear un empleo juvenil
y arma la vacante. Toda vacante pasa por el validador de condiciones antes de publicarse.

Con IA (DeepSeek) la conversación es libre. Sin clave o si la IA falla, un plan B por reglas cubre
los dos casos de la demo: ventas bajas (empleo de marketing digital) y peak de demanda (atención
al cliente por días), además de ajustes de horas, días y pago, y la confirmación para publicar.
"""
import json
import math
import re
import unicodedata
import uuid
from datetime import datetime, timezone

from core import ia, territorio
from core.store import coleccion
from modules.condiciones import conocimiento, service as condiciones

DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
_SIN_TILDE = {"miercoles": "miércoles", "sabado": "sábado"}
SEMANA_LABORAL = DIAS[:5]
MODALIDADES = {"presencial": "presencial", "hibrido": "híbrido", "remoto": "remoto"}
PREGUNTAS_APRENDER = ["¿Qué contrato le hago?", "¿Cuánto me cuesta en total?", "¿Hay subsidios para contratar jóvenes?", "¿Puedo pagarle con boleta?"]


# ---------------------------------------------------------------- utilidades

def _norm(texto: str) -> str:
    t = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn")


def _redondear(n: float, paso: int = 1000) -> int:
    return int(math.ceil(n / paso) * paso)


def _plural(dias: list[str]) -> list[str]:
    return [d + "s" if d in ("sábado", "domingo") else d for d in dias]


def _lista(items: list[str]) -> str:
    return items[0] if len(items) == 1 else ", ".join(items[:-1]) + " y " + items[-1]


def _dias_en(t: str) -> list[str]:
    """Días de la semana mencionados en un texto normalizado (sin tildes)."""
    if re.search(r"fin(es)? de semana", t):
        return ["sábado", "domingo"]
    if re.search(r"lunes a viernes|dias de semana|toda la semana", t):
        return SEMANA_LABORAL[:]
    encontrados = []
    for d in DIAS:
        base = _norm(d)
        if re.search(rf"\b{base}s?\b", t):
            encontrados.append(d)
    return encontrados


def _pago_en(t: str) -> int | None:
    m = re.search(r"(\d{1,3}(?:[.\s]\d{3})+|\d+)\s*(lucas|luca|mil|k)\b", t)
    if m:
        return int(re.sub(r"\D", "", m.group(1))) * 1000
    m = re.search(r"\$\s*(\d{1,3}(?:\.\d{3})+|\d+)", t) or re.search(r"\b(\d{1,3}(?:\.\d{3})+)\b", t)
    if m:
        n = int(re.sub(r"\D", "", m.group(1)))
        return n if n >= 1000 else None
    return None


def _horario_en(t: str) -> tuple[str, float] | None:
    m = re.search(r"(?:de\s+)?(\d{1,2})(?::(\d{2}))?\s*(?:a|-|hasta)\s*(\d{1,2})(?::(\d{2}))?\s*(?:h|hrs|horas)?\b", t)
    if not m:
        return None
    h1, m1, h2, m2 = int(m.group(1)), int(m.group(2) or 0), int(m.group(3)), int(m.group(4) or 0)
    if h2 <= h1 and h2 < 12:
        h2 += 12
    if not (0 <= h1 < 24 and 0 < h2 <= 24 and h2 > h1):
        return None
    return f"{h1:02d}:{m1:02d} a {h2:02d}:{m2:02d}", (h2 * 60 + m2 - h1 * 60 - m1) / 60


def _horas_en(t: str) -> tuple[float, str] | None:
    """Horas mencionadas y si son por semana o por día."""
    m = re.search(r"(\d{1,2})\s*(?:h\b|hrs|horas)", t)
    if not m:
        return None
    tipo = "dia" if re.search(r"diarias|al dia|por dia|cada dia|el dia|por turno", t) else "semana"
    return float(m.group(1)), tipo


def _modalidad(texto) -> str:
    """Modalidad de trabajo a partir de lo que diga la IA ("Híbrida", "teletrabajo", ...)."""
    t = _norm(str(texto or ""))
    if re.search(r"hibrid|mixt", t):
        return "hibrido"
    if re.search(r"remot|teletrabajo|a distancia|desde (la |su )?casa", t):
        return "remoto"
    if re.search(r"presencial|en el local", t):
        return "presencial"
    return ""


def _modalidad_en(t: str) -> str:
    """Modalidad que pide la pyme en su mensaje (normalizado), o "" si no dice nada."""
    if re.search(r"hibrid|mixt|unos dias (desde|en) (la )?casa", t):
        return "hibrido"
    if re.search(r"remot|teletrabajo|a distancia|home ?office|desde (la |su )?casa", t):
        return "remoto"
    if re.search(r"presencial|(trabaj\w*|venga|este|estar) en el local", t):
        return "presencial"
    return ""


def falta_ubicacion(v: dict) -> list[str]:
    """Lo que le falta a la vacante para saber dónde y cómo se trabaja."""
    return [n for n, k in (("la región", "region"), ("la comuna", "comuna"), ("la modalidad", "modalidad")) if not v.get(k)]


AFIRMA = re.compile(
    r"^(si+|sip|ya+|dale|ok|okay|oka|listo|perfecto|de acuerdo|me parece|hagale|hágale|bacan|buena|excelente|"
    r"publica|publicala|publicalo|sube|subela|si,? publica|si,? dale|ya,? dale|si,? me parece)\b"
)
NIEGA = re.compile(r"^(no+|nop|mejor no|todavia no|espera)\b")


# ---------------------------------------------------------------- plantillas del plan B

def _vacante_marketing() -> dict:
    horas = 20
    return {
        "titulo": "Asistente de marketing digital y redes sociales",
        "rol": "marketing",
        "resumen": "Mostrar el negocio en Instagram, TikTok y Google para que lleguen más clientes, con fotos, videos cortos y promociones.",
        "motivo": "Tus clientes buscan en el celular antes de comprar: si tu negocio no aparece ahí, le compran a otro.",
        "tareas": [
            "Publicar 3 veces por semana en Instagram y TikTok",
            "Sacar fotos y videos cortos de los productos",
            "Responder mensajes y comentarios",
            "Armar una promoción al mes y medir qué vende más",
        ],
        "competencias": ["Redes sociales", "Creatividad", "Comunicación escrita", "Orden", "Atención al cliente"],
        "horas_semana": horas,
        "dias": SEMANA_LABORAL[:],
        "horario": "15:00 a 19:00",
        "pago": _redondear(condiciones.minimo_mensual(horas) * 1.05, 5000),
        "pago_unidad": "mes",
        "tipo_contrato": "part-time",
        "desafio": "Crea 3 publicaciones para Instagram de un producto del local y cuenta a qué tipo de cliente apuntan.",
        "region": "",
        "comuna": "",
        "modalidad": "hibrido",
    }


def _vacante_atencion(dias: list[str], recurrente: bool) -> dict:
    dias = dias or ["sábado"]
    horas_dia = 6
    v = {
        "titulo": "Atención al cliente para días de alta demanda",
        "rol": "atencion",
        "resumen": f"Atender a los clientes, ordenar el local y apoyar en caja {('los ' + _lista(_plural(dias))) if recurrente else 'el ' + _lista(dias)}, cuando más se llena.",
        "motivo": "Si en tus días más fuertes la gente se va por la fila, pierdes ventas: una persona extra esos días se paga sola.",
        "tareas": [
            "Recibir y atender a los clientes",
            "Apoyar en caja y en el despacho de pedidos",
            "Reponer y mantener ordenado el local",
        ],
        "competencias": ["Atención al cliente", "Manejo de caja", "Trabajo bajo presión", "Puntualidad", "Trabajo en equipo"],
        "horas_semana": horas_dia * len(dias),
        "dias": dias,
        "horario": "11:00 a 17:00",
        "pago_unidad": "mes" if recurrente else "turno",
        "tipo_contrato": "part-time" if recurrente and horas_dia * len(dias) <= condiciones.HORAS_PARCIAL else "plazo fijo",
        "desafio": "Te muestro una situación: un cliente apurado y una fila de 5 personas. Cuéntame en 3 pasos cómo lo resolverías.",
        "region": "",
        "comuna": "",
        "modalidad": "presencial",
    }
    v["pago"] = _redondear(condiciones.minimo_legal(v) * 1.08, 1000 if not recurrente else 5000)
    return v


# ---------------------------------------------------------------- formato de mensajes

def _resumen_pago(v: dict) -> str:
    unidad = "por turno" if v.get("pago_unidad") == "turno" else "al mes"
    return f"{condiciones.pesos(v.get('pago') or 0)} {unidad}"


def _donde(v: dict) -> str:
    """"presencial en Maipú", "remoto" o "" según lo que se sepa."""
    modo = MODALIDADES.get(v.get("modalidad") or "", "")
    if v.get("comuna"):
        return f"{modo or 'trabajo'} en {v['comuna']}"
    return modo


def _resumen(v: dict) -> str:
    donde = _donde(v)
    return (
        f"**{v['titulo']}**: {donde + ', ' if donde else ''}{_lista(v['dias'])}, {v['horario']}, "
        f"{v['horas_semana']:g} h a la semana, **{_resumen_pago(v)}**, contrato {v['tipo_contrato']}."
    )


def _ubicar_en_conversacion(v: dict, mensajes: list[dict]) -> None:
    """Completa la comuna (y su región) si la pyme la dijo en algún mensaje, y la modalidad si la pidió."""
    if not v.get("comuna"):
        for m in reversed(mensajes):
            if m["rol"] == "pyme":
                region, comuna = territorio.comuna_en(m["texto"])
                if comuna:
                    v["region"], v["comuna"] = region, comuna
                    break
    ultimo = next((m["texto"] for m in reversed(mensajes) if m["rol"] == "pyme"), "")
    v["modalidad"] = _modalidad_en(_norm(ultimo)) or v.get("modalidad") or ""


def _opciones_falla(v: dict, chequeo: dict) -> list[str]:
    """Opciones para corregir una vacante que no cumple, para que la pyme elija con un toque."""
    falla = next((r for r in chequeo["reglas"] if r["estado"] == "falla"), None)
    if not falla:
        return ["Sí, publícala"]
    if falla["id"] == "sueldo":
        horas = int((v.get("pago") or 0) // condiciones.VALOR_HORA_MINIMO)
        ops = [f"Subir a {condiciones.pesos(_redondear(chequeo['minimo_legal']))} (mínimo legal)"]
        if v.get("pago_unidad") == "turno" and horas >= 2:
            ops.append(f"Dejarlo en {horas} horas por día")
        elif v.get("pago_unidad") != "turno":
            h = int((v.get("pago") or 0) / condiciones.INGRESO_MINIMO * condiciones.HORAS_MAXIMAS)
            if h >= 4:
                ops.append(f"Dejarlo en {h} horas a la semana")
        return ops
    if falla["id"] == "jornada":
        return ["Dejarlo en 8 horas por día", "Dejarlo en 40 horas a la semana"]
    if falla["id"] == "contrato":
        return ["Contrato plazo fijo", "Contrato indefinido", "Contrato part-time"]
    return ["Mejor de 10 a 18", "Solo el sábado"]


def _con_chequeo(respuesta: str, v: dict, chequeo: dict) -> str:
    if chequeo["cumple"]:
        return respuesta
    falla = next(r for r in chequeo["reglas"] if r["estado"] == "falla")
    if falla["id"] == "sueldo":
        return (
            f"**Ojo: así no se puede publicar.** {falla['detalle']} ¿Qué prefieres: **subir el pago** al mínimo legal "
            f"o **bajar las horas** para que calce con lo que puedes pagar? (Ley 21.830 y art. 44 del Código del Trabajo)"
        )
    return f"**Ojo, falta algo para publicar:** {falla['texto'].lower()}. {falla['detalle']}"


# ---------------------------------------------------------------- plan B (sin IA)

def _plan_b(mensajes: list[dict], borrador: dict | None) -> dict:
    ultimo = next((m["texto"] for m in reversed(mensajes) if m["rol"] == "pyme"), "")
    t = _norm(ultimo).strip()

    if conocimiento.es_pregunta(ultimo) and not _pago_en(t):
        temas = conocimiento.buscar(ultimo)
        if temas:
            tema = temas[0]
            texto = f"{tema['resumen']} _({tema['fuente']})_"
            if tema["id"] == "costo" and borrador:
                c = conocimiento.costo_empleador(borrador.get("pago") or 0, borrador.get("tipo_contrato") or "")
                texto += (
                    f"\n\nPara esta vacante: pagas **{condiciones.pesos(c['pago'])}** de sueldo bruto + unos "
                    f"**{condiciones.pesos(c['cotizaciones'])}** en cotizaciones = **{condiciones.pesos(c['total'])}** en total."
                )
            return {
                "respuesta": texto,
                "accion": "conversar",
                "vacante": borrador,
                "sugerencias": (["Sí, publícala"] if borrador else []) + [q for q in PREGUNTAS_APRENDER if not any(k in _norm(q) for k in tema["claves"][:2])][:2],
            }

    if borrador:
        v = dict(borrador)
        cambios = []
        pago = _pago_en(t)
        if not pago and "minimo" in t and re.search(r"ajust|sube|subir|minimo legal|deja", t):
            v["pago"] = _redondear(condiciones.minimo_legal(v))
            cambios.append(f"el pago a {_resumen_pago(v)}")
        if pago:
            v["pago"] = pago
            if re.search(r"por dia|el dia|al dia|diario|por turno|por el dia", t):
                v["pago_unidad"] = "turno"
            elif re.search(r"al mes|mensual", t):
                v["pago_unidad"] = "mes"
            cambios.append(f"el pago a {_resumen_pago(v)}")
        dias = _dias_en(t)
        n_dias = re.search(r"\b([1-6]|dos|tres|cuatro|cinco|seis) dias", t)
        if dias and re.search(r"agreg|suma|tambien|ademas|mas el|mas los", t):
            dias = sorted(set(v["dias"]) | set(dias), key=DIAS.index)
        elif not dias and n_dias:
            n = {"dos": 2, "tres": 3, "cuatro": 4, "cinco": 5, "seis": 6}.get(n_dias.group(1)) or int(n_dias.group(1))
            dias = {1: ["sábado"], 2: ["martes", "jueves"], 3: ["lunes", "miércoles", "viernes"]}.get(n, DIAS[:n])
        if dias and dias != v["dias"]:
            por_dia = condiciones.horas_turno(v)
            v["dias"] = dias
            v["horas_semana"] = round(por_dia * len(dias), 1)
            cambios.append(f"los días a {_lista(dias)}")
        contrato = re.search(r"contrato (plazo fijo|indefinido|part-time|part time|por obra)", t)
        if contrato:
            v["tipo_contrato"] = contrato.group(1).replace("part time", "part-time").replace("por obra", "por obra o faena")
            cambios.append(f"el contrato a {v['tipo_contrato']}")
        modalidad = _modalidad_en(t)
        if modalidad and modalidad != v.get("modalidad"):
            v["modalidad"] = modalidad
            cambios.append(f"la modalidad a {MODALIDADES[modalidad]}")
        region, comuna = territorio.comuna_en(ultimo)
        if comuna and comuna != v.get("comuna"):
            v["region"], v["comuna"] = region, comuna
            cambios.append(f"la comuna a {comuna}")
        horario = _horario_en(t)
        if horario:
            v["horario"] = horario[0]
            v["horas_semana"] = round(horario[1] * len(v["dias"]), 1)
            cambios.append(f"el horario a {horario[0]}")
        else:
            horas = _horas_en(t)
            if horas:
                v["horas_semana"] = horas[0] * len(v["dias"]) if horas[1] == "dia" else horas[0]
                inicio = re.match(r"(\d{2}):(\d{2})", v.get("horario") or "")
                if inicio:  # el horario termina antes o después según las horas nuevas
                    fin = int(inicio.group(1)) + condiciones.horas_turno(v)
                    v["horario"] = f"{inicio.group(1)}:{inicio.group(2)} a {int(fin):02d}:{inicio.group(2) if fin == int(fin) else '30'}"
                cambios.append(
                    f"la jornada a {horas[0]:g} h por día ({v['horario']})" if horas[1] == "dia" else f"la jornada a {v['horas_semana']:g} h a la semana"
                )
        if cambios and not pago and v.get("pago", 0) < condiciones.minimo_legal(v) <= (borrador.get("pago") or 0) * 3:
            # Cambiaron las horas o los días y el pago quedó bajo el mínimo: se sube para que siga cumpliendo.
            v["pago"] = _redondear(condiciones.minimo_legal(v) * 1.05, 1000 if v.get("pago_unidad") == "turno" else 5000)
            cambios.append(f"el pago a {_resumen_pago(v)} para que siga cumpliendo el mínimo legal")
        if cambios:
            chequeo = condiciones.validar(v)
            texto = f"Listo, cambié **{_lista(cambios)}**. ¿Te parece que la publique?"
            return {
                "respuesta": _con_chequeo(texto, v, chequeo),
                "accion": "proponer",
                "vacante": v,
                "sugerencias": ["Sí, publícala", "¿Cuánto me cuesta en total?"] if chequeo["cumple"] else _opciones_falla(v, chequeo),
            }
        if AFIRMA.search(t) and not condiciones.validar(v)["cumple"]:
            # "Sí" a "¿Lo ajusto?": se sube al mínimo legal y se vuelve a proponer.
            v["pago"] = _redondear(condiciones.minimo_legal(v))
            chequeo = condiciones.validar(v)
            return {
                "respuesta": _con_chequeo(f"Listo, dejé el pago en **{_resumen_pago(v)}**. ¿Ahora sí la publico?", v, chequeo),
                "accion": "proponer",
                "vacante": v,
                "sugerencias": ["Sí, publícala"],
            }
        if AFIRMA.search(t):
            return {"respuesta": "¡Buena! La publico en el **portal de NEXO**.", "accion": "publicar", "vacante": v, "sugerencias": []}
        if NIEGA.search(t):
            return {
                "respuesta": "Sin problema. ¿Qué le cambio? Puedes decirme otros días, otro horario o cuánto quieres pagar.",
                "accion": "conversar",
                "vacante": v,
                "sugerencias": ["Que sea de 4 horas diarias", "Mejor viernes y sábado", "Pago $300.000 al mes"],
            }

    ventas = re.search(
        r"(venta|vendo|vendiendo|vender)\w*.{0,30}(baj|poc|caid|caye|mal|menos|problema|no )|"
        r"(baj|poc|caid|caye|mal|menos|problema)\w*.{0,30}(venta|vend)|no (me )?llega|pocos clientes|"
        r"marketing|redes sociales|instagram|publicidad|darme a conocer|nadie me conoce", t,
    )
    peak = re.search(
        r"(mucha|harta|full|alta)\s+(venta|gente|demanda|pega|pedidos|clientes|movimiento)|atencion al cliente|"
        r"atender|evento|peak|no doy abasto|necesito (a )?alguien|ayuda (en|para) (el|la|los)|se llena|fila", t,
    )
    dias = _dias_en(t)

    if peak and not dias and not ventas:
        return {
            "respuesta": "Te ayudo a sumar a alguien en **atención al cliente**. Para armarlo bien, ¿**qué días** lo necesitas?",
            "accion": "conversar",
            "vacante": None,
            "sugerencias": ["Solo este sábado", "Todos los fines de semana", "Viernes y sábado", "De lunes a viernes"],
        }

    if peak or (dias and not ventas):
        recurrente = bool(re.search(r"todos los|cada|siempre|fines de semana|lunes a viernes", t))
        v = _vacante_atencion(dias, recurrente)
        _ubicar_en_conversacion(v, mensajes)
        pago = _pago_en(t)
        if pago:
            v["pago"] = pago
        horario = _horario_en(t)
        if horario:
            v["horario"], v["horas_semana"] = horario[0], round(horario[1] * len(v["dias"]), 1)
        chequeo = condiciones.validar(v)
        cuando = ("los " + _lista(_plural(v["dias"]))) if recurrente else ("el " + _lista(v["dias"]))
        texto = (
            f"Entonces **generemos un empleo para {cuando}**: una persona joven en **atención al cliente** que te apoye "
            f"cuando más se llena. Así **no pierdes ventas** por la fila. {_resumen(v)} ¿Te parece que la publique?"
        )
        return {
            "respuesta": _con_chequeo(texto, v, chequeo),
            "accion": "proponer",
            "vacante": v,
            "sugerencias": ["Sí, publícala", "Mejor de 10 a 18", "¿Qué contrato le hago?"] if chequeo["cumple"] else _opciones_falla(v, chequeo),
        }

    if ventas:
        v = _vacante_marketing()
        _ubicar_en_conversacion(v, mensajes)
        texto = (
            "Te entiendo, pasa harto. Tres cosas que suelen ayudar: **aparecer en Google Maps** con buenas fotos, "
            "**publicar seguido en Instagram o TikTok** y hacer **promociones simples** para que vuelvan. "
            "Para eso te recomiendo **contratar a una persona joven de marketing digital**, part-time. "
            f"Así generamos un empleo. {_resumen(v)} ¿Te parece?"
        )
        return {
            "respuesta": texto,
            "accion": "proponer",
            "vacante": v,
            "sugerencias": ["Sí, publícala", "Mejor 3 días a la semana", "¿Hay subsidios para contratar jóvenes?"],
        }

    if borrador:
        return {
            "respuesta": "No te pillé el cambio. Puedes decirme otros días, otro horario o cuánto quieres pagar. O si está bien así, la publico.",
            "accion": "conversar",
            "vacante": borrador,
            "sugerencias": ["Sí, publícala", "Mejor 3 días a la semana", "Mejor de 10 a 18"],
        }

    return {
        "respuesta": (
            "No estoy seguro de qué necesitas. **¿Qué te está costando hoy?** Elige una opción o cuéntamelo con tus palabras."
        ),
        "accion": "conversar",
        "vacante": borrador,
        "sugerencias": [
            "Estoy vendiendo poco",
            "El sábado voy a tener mucha venta",
            "Necesito a alguien en atención al cliente",
            "¿Qué contrato le hago?",
        ],
    }


# ---------------------------------------------------------------- con IA

def _limpiar(v: dict | None, previa: dict | None) -> dict | None:
    """Normaliza la vacante que devuelve la IA para que el validador y el front no se caigan."""
    if not isinstance(v, dict) or not v.get("titulo"):
        return previa
    dias = []
    for d in v.get("dias") or []:
        d = _norm(str(d)).strip()
        d = _SIN_TILDE.get(d, d)
        if d in DIAS and d not in dias:
            dias.append(d)
    try:
        horas = float(v.get("horas_semana") or 0)
        crudo = v.get("pago") or 0
        pago = int(crudo) if isinstance(crudo, (int, float)) else int(re.sub(r"\D", "", str(crudo)) or 0)
    except ValueError:
        horas, pago = 0, 0
    previa = previa or {}
    region, comuna = territorio.ubicar(v.get("comuna"), v.get("region"))
    if not comuna and previa.get("comuna"):  # la IA no la repitió: se mantiene la que eligió la pyme
        region, comuna = previa.get("region", ""), previa["comuna"]
    return {
        "titulo": str(v.get("titulo"))[:90],
        "rol": str(v.get("rol") or "otro"),
        "resumen": str(v.get("resumen") or ""),
        "motivo": str(v.get("motivo") or ""),
        "tareas": [str(x) for x in v.get("tareas") or []][:6],
        "competencias": [str(x) for x in v.get("competencias") or []][:6],
        "horas_semana": horas,
        "dias": sorted(dias, key=DIAS.index),
        "horario": str(v.get("horario") or ""),
        "pago": pago,
        "pago_unidad": "turno" if v.get("pago_unidad") == "turno" else "mes",
        "tipo_contrato": str(v.get("tipo_contrato") or ""),
        "desafio": str(v.get("desafio") or ""),
        "region": region or previa.get("region", ""),
        "comuna": comuna,
        "modalidad": _modalidad(v.get("modalidad")) or previa.get("modalidad", ""),
    }


def _con_ia(mensajes: list[dict], borrador: dict | None) -> dict:
    sistema = (
        ia.prompt("vacantes", "asistente")
        .replace("{ingreso_minimo}", condiciones.pesos(condiciones.INGRESO_MINIMO))
        .replace("{horas_maximas}", str(condiciones.HORAS_MAXIMAS))
        .replace("{horas_parcial}", str(condiciones.HORAS_PARCIAL))
        .replace("{valor_hora}", condiciones.pesos(condiciones.VALOR_HORA_MINIMO))
        .replace("{base_legal}", conocimiento.contexto_para_ia())
    )
    conversacion = "\n".join(f"{'PYME' if m['rol'] == 'pyme' else 'NEXO'}: {m['texto']}" for m in mensajes[-12:])
    usuario = (
        f"Conversación:\n{conversacion}\n\n"
        f"Vacante actual (borrador): {json.dumps(borrador, ensure_ascii=False) if borrador else 'ninguna'}\n\n"
        "Responde al último mensaje de la PYME."
    )
    r = ia.pedir_json(sistema, usuario, temperatura=0.5)
    accion = r.get("accion") if r.get("accion") in ("conversar", "proponer", "publicar") else "conversar"
    return {
        "respuesta": str(r.get("respuesta") or "").strip() or "¿Me cuentas un poco más?",
        "accion": accion,
        "vacante": _limpiar(r.get("vacante"), borrador),
        "sugerencias": [str(s) for s in r.get("sugerencias") or []][:4],
    }


# ---------------------------------------------------------------- API del módulo

def conversar(mensajes: list[dict], borrador: dict | None) -> dict:
    fuente = "respaldo"
    resultado = None
    if not ia.modo_demo():
        try:
            resultado = _con_ia(mensajes, borrador)
            fuente = "ia"
        except ia.IAError:
            resultado = None  # sigue con el plan B para que la demo no se corte
    if resultado is None:
        resultado = _plan_b(mensajes, borrador)

    v = resultado["vacante"]
    chequeo = condiciones.validar(v) if v else None
    if resultado["accion"] == "publicar" and (not v or not chequeo["cumple"]):
        resultado["accion"] = "proponer"
        if v:
            resultado["respuesta"] = _con_chequeo(resultado["respuesta"], v, chequeo)
    elif resultado["accion"] in ("publicar", "proponer") and v and falta_ubicacion(v):
        # Sin región, comuna o modalidad no se publica: la pyme las elige en la tarjeta.
        if resultado["accion"] == "publicar":
            resultado["accion"] = "proponer"
            resultado["respuesta"] = f"¡Casi! Antes de publicarla, elige en la tarjeta **{_lista(falta_ubicacion(v))}**."
        else:
            resultado["respuesta"] += f"\n\nElige en la tarjeta **{_lista(falta_ubicacion(v))}** del trabajo para poder publicarla."
    return {**resultado, "condiciones": chequeo, "fuente": fuente}


class NoCumple(ValueError):
    def __init__(self, chequeo: dict):
        super().__init__("La vacante no cumple con la normativa laboral")
        self.chequeo = chequeo


class FaltaUbicacion(ValueError):
    """La vacante no dice en qué región y comuna está ni si es presencial, híbrida o remota."""


def publicar(v: dict, pyme: str | None) -> dict:
    region, comuna = territorio.ubicar(v.get("comuna"), v.get("region"))
    v = {**v, "region": region, "comuna": comuna}
    if falta_ubicacion(v):
        raise FaltaUbicacion(f"Para publicar falta {_lista(falta_ubicacion(v))}.")
    chequeo = condiciones.validar(v)
    if not chequeo["cumple"]:
        raise NoCumple(chequeo)
    publicada = {
        **v,
        "id": f"vac-{uuid.uuid4().hex[:6]}",
        "pyme": pyme or "Pyme del barrio",
        "publicada": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sello": chequeo["sello"],
        "condiciones": chequeo,
    }
    coleccion("vacantes").guardar(publicada)
    return publicada


def listar() -> list[dict]:
    return list(reversed(coleccion("vacantes").listar()))

"""Asistente de derechos laborales para la persona joven. Usa la misma base legal que el chatbot de la pyme,
contada desde el lado de quien trabaja. Con IA (DeepSeek) o, si no hay, con un plan B por temas."""
from core import ia
from modules.condiciones import conocimiento, service as condiciones

PREGUNTAS = [
    "¿Me tienen que hacer contrato?",
    "¿Cuánto es lo mínimo que me deben pagar?",
    "¿Cuánto me van a descontar?",
    "¿Hay subsidios para jóvenes?",
    "¿Me pueden tener a prueba sin pagar?",
    "No me pagaron, ¿dónde reclamo?",
]


def _revisar_oferta(t: str) -> dict | None:
    """Si el mensaje trae una oferta concreta (pago y horas), dice si cumple el mínimo legal."""
    from modules.vacantes.service import _horario_en, _horas_en, _norm, _pago_en  # reutiliza el lector de montos

    n = _norm(t)
    pago = _pago_en(n)
    horario = _horario_en(n)
    horas = (horario[1], "dia") if horario else _horas_en(n)
    if not pago or not horas:
        return None
    por_dia = horas[1] == "dia" or bool(__import__("re").search(r"por dia|el dia|al dia|diario|turno|sabado|domingo|un dia", n))
    if por_dia:
        minimo = round(condiciones.VALOR_HORA_MINIMO * horas[0])
        unidad = f"por un día de {horas[0]:g} h"
    else:
        minimo = condiciones.minimo_mensual(horas[0])
        unidad = f"al mes por {horas[0]:g} h semanales"
    cumple = pago >= minimo
    excesivo = (por_dia and horas[0] > condiciones.HORAS_DIARIAS_MAXIMAS) or (not por_dia and horas[0] > condiciones.HORAS_MAXIMAS)
    if cumple and not excesivo:
        texto = (
            f"**Sí cumple el mínimo**: te ofrecen {condiciones.pesos(pago)} {unidad} y lo mínimo legal es **{condiciones.pesos(minimo)}**. "
            "Igual pide **contrato escrito** con el horario y el pago."
        )
    else:
        partes = []
        if not cumple:
            partes.append(f"te ofrecen {condiciones.pesos(pago)} {unidad} y lo **mínimo legal es {condiciones.pesos(minimo)}**")
        if excesivo:
            partes.append(f"son **más horas que el máximo legal** ({condiciones.HORAS_DIARIAS_MAXIMAS} al día, {condiciones.HORAS_MAXIMAS} a la semana)")
        texto = (
            "**Ojo, esa oferta no cumple la ley**: " + " y ".join(partes) + ". Puedes pedir que lo ajusten, y si no, "
            "consultar gratis en la **Dirección del Trabajo** (600 450 4000)."
        )
    return {
        "respuesta": texto + " _(Ley 21.830; Código del Trabajo, arts. 22, 28 y 44)_",
        "sugerencias": ["¿Me tienen que hacer contrato?", "¿Cuánto me van a descontar?", "No me pagaron, ¿dónde reclamo?"],
    }


def _plan_b(mensajes: list[dict]) -> dict:
    ultimo = next((m["texto"] for m in reversed(mensajes) if m["rol"] != "ia"), "")
    oferta = _revisar_oferta(ultimo)
    if oferta:
        return oferta
    temas = conocimiento.buscar(ultimo)
    if temas:
        tema = temas[0]
        return {
            "respuesta": f"{conocimiento.texto(tema, 'joven')} _({tema['fuente']})_",
            "sugerencias": [q for q in PREGUNTAS if not any(k in _sin_tilde(q) for k in tema["claves"][:3])][:3],
        }
    return {
        "respuesta": (
            "No estoy seguro de qué quieres saber. **¿Sobre qué tienes dudas?** Elige una opción, o cuéntame la oferta que te hicieron "
            "(por ejemplo: \"me ofrecen $15.000 por 8 horas el sábado\") y te digo si es legal."
        ),
        "sugerencias": PREGUNTAS[:4],
    }


def _sin_tilde(t: str) -> str:
    from modules.vacantes.service import _norm

    return _norm(t)


def _con_ia(mensajes: list[dict]) -> dict:
    sistema = (
        ia.prompt("condiciones", "joven")
        .replace("{ingreso_minimo}", condiciones.pesos(condiciones.INGRESO_MINIMO))
        .replace("{horas_maximas}", str(condiciones.HORAS_MAXIMAS))
        .replace("{valor_hora}", condiciones.pesos(condiciones.VALOR_HORA_MINIMO))
        .replace("{base_legal}", conocimiento.contexto_para_ia("joven"))
    )
    conversacion = "\n".join(f"{'JOVEN' if m['rol'] != 'ia' else 'NEXO'}: {m['texto']}" for m in mensajes[-12:])
    r = ia.pedir_json(sistema, f"Conversación:\n{conversacion}\n\nResponde al último mensaje de la persona JOVEN.", temperatura=0.4)
    return {
        "respuesta": str(r.get("respuesta") or "").strip() or "¿Me cuentas un poco más?",
        "sugerencias": [str(x) for x in r.get("sugerencias") or []][:4],
    }


def responder(mensajes: list[dict]) -> dict:
    if not ia.modo_demo():
        try:
            return {**_con_ia(mensajes), "fuente": "ia"}
        except ia.IAError:
            pass
    return {**_plan_b(mensajes), "fuente": "respaldo"}

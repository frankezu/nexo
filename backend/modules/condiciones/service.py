"""Reglas laborales que una vacante debe cumplir antes de publicarse en NEXO.

Cada regla cita su fuente. Valores vigentes al 15-12-2026 (verificar en fuentes oficiales antes de producción):
- Ingreso mínimo mensual $553.553 para personas de 18 a 64 años (Ley 21.830, desde el 1-5-2026).
- Jornada ordinaria máxima de 42 horas semanales (Ley 21.561 "40 horas", segunda etapa desde el 26-4-2026).
- Jornada parcial: hasta 2/3 de la ordinaria, es decir 28 horas (art. 40 bis del Código del Trabajo).
- Contrato escrito dentro de 15 días (5 si es por obra o de menos de 30 días) (art. 9 del Código del Trabajo).
- El contrato debe decir lugar, jornada y remuneración (art. 10 del Código del Trabajo).

Todo es determinista (sin IA) para que el sello "Cumple con la normativa laboral" se pueda explicar.
"""
INGRESO_MINIMO = 553_553
HORAS_MAXIMAS = 42
HORAS_PARCIAL = 28
DIAS_MAXIMOS = 6
HORAS_DIARIAS_MAXIMAS = 10  # art. 28 del Código del Trabajo
# Valor hora proporcional: sueldo mensual / 30 * 7 / horas semanales (mismo cálculo que el módulo demanda).
VALOR_HORA_MINIMO = round(INGRESO_MINIMO / 30 * 7 / HORAS_MAXIMAS)
# Un mes tiene en promedio 30/7 semanas.
SEMANAS_MES = 30 / 7

CONTRATOS = ("indefinido", "plazo fijo", "por obra o faena", "part-time")


def pesos(n: float) -> str:
    return "$" + f"{round(n):,}".replace(",", ".")


def minimo_mensual(horas_semana: float) -> int:
    """Ingreso mínimo proporcional a las horas de la jornada (art. 44 del Código del Trabajo)."""
    return round(INGRESO_MINIMO * min(horas_semana, HORAS_MAXIMAS) / HORAS_MAXIMAS)


def horas_turno(v: dict) -> float:
    dias = len(v.get("dias") or []) or 1
    return (v.get("horas_semana") or 0) / dias


def minimo_legal(v: dict) -> int:
    """Pago mínimo para lo que declara la vacante, en su misma unidad (mes o turno)."""
    if v.get("pago_unidad") == "turno":
        return round(VALOR_HORA_MINIMO * horas_turno(v))
    return minimo_mensual(v.get("horas_semana") or 0)


def validar(v: dict) -> dict:
    """Revisa una vacante y devuelve cada regla con estado ok o falla, más el detalle en lenguaje simple."""
    horas = v.get("horas_semana") or 0
    dias = v.get("dias") or []
    pago = v.get("pago") or 0
    unidad = v.get("pago_unidad") or "mes"
    contrato = (v.get("tipo_contrato") or "").lower()
    minimo = minimo_legal(v)

    reglas = []

    if unidad == "turno":
        detalle_pago = (
            f"{pesos(pago)} por un turno de {horas_turno(v):g} h. El mínimo legal es {pesos(minimo)} "
            f"({pesos(VALOR_HORA_MINIMO)} la hora)."
        )
    else:
        detalle_pago = f"{pesos(pago)} al mes por {horas:g} h semanales. El mínimo proporcional es {pesos(minimo)}."
    reglas.append({
        "id": "sueldo",
        "texto": "Pago igual o mayor al ingreso mínimo, proporcional a las horas",
        "fuente": "Ley 21.830 (ingreso mínimo $553.553) y art. 44 del Código del Trabajo",
        "estado": "ok" if pago >= minimo and pago > 0 else "falla",
        "detalle": detalle_pago,
    })

    reglas.append({
        "id": "jornada",
        "texto": f"Jornada dentro del máximo legal de {HORAS_MAXIMAS} horas semanales",
        "fuente": "Ley 21.561 (40 horas), arts. 22 y 28 del Código del Trabajo",
        "estado": "ok" if 0 < horas <= HORAS_MAXIMAS and len(dias) <= DIAS_MAXIMOS and horas_turno(v) <= HORAS_DIARIAS_MAXIMAS else "falla",
        "detalle": (
            f"{horas:g} h a la semana en {len(dias) or 'ningún'} día{'s' if len(dias) != 1 else ''}."
            + (" Es jornada parcial (hasta 28 h)." if 0 < horas <= HORAS_PARCIAL else "")
            + (f" Supera el máximo de {HORAS_MAXIMAS} h semanales." if horas > HORAS_MAXIMAS else "")
            + (f" No puede repartirse en más de {DIAS_MAXIMOS} días." if len(dias) > DIAS_MAXIMOS else "")
            + (f" Son {horas_turno(v):g} h al día y el máximo es {HORAS_DIARIAS_MAXIMAS}." if horas_turno(v) > HORAS_DIARIAS_MAXIMAS else "")
        ),
    })

    reglas.append({
        "id": "contrato",
        "texto": "Contrato escrito y tipo de contrato declarado",
        "fuente": "Arts. 9 y 10 del Código del Trabajo",
        "estado": "ok" if any(c in contrato for c in CONTRATOS) else "falla",
        "detalle": (
            f"Contrato {contrato}. Se firma dentro de 15 días (5 si dura menos de 30 días)."
            if contrato else "Falta decir qué tipo de contrato tendrá."
        ),
    })

    reglas.append({
        "id": "horario",
        "texto": "Días y horario declarados",
        "fuente": "Art. 10 del Código del Trabajo (el contrato fija la jornada)",
        "estado": "ok" if dias and v.get("horario") else "falla",
        "detalle": f"{', '.join(dias)} · {v.get('horario')}" if dias and v.get("horario") else "Falta decir qué días y en qué horario.",
    })

    cumple = all(r["estado"] == "ok" for r in reglas)
    from modules.condiciones.conocimiento import costo_empleador  # import tardío: conocimiento importa este módulo

    return {
        "costo": costo_empleador(pago, contrato),
        "cumple": cumple,
        "sello": "Cumple con la normativa laboral" if cumple else None,
        "minimo_legal": minimo,
        "reglas": reglas,
        "nota": "Chequeo automático de prototipo. No reemplaza la asesoría de la Dirección del Trabajo.",
    }

"""Demanda de la pyme: lee un CSV de ventas diarias y recomienda qué días conviene contratar.

Todo el cálculo es determinista (sin IA), para que el resultado se pueda explicar y repetir.
Costos aproximados con el ingreso mínimo mensual vigente (Ley 21.830: $553.553 desde el 1 de mayo
de 2026, de 18 a 64 años) y jornada ordinaria de 42 horas semanales. Sin cotizaciones del empleador.
"""
import csv
import io
import re
import statistics
from datetime import date, datetime
from pathlib import Path

INGRESO_MINIMO = 553_553
HORAS_SEMANA = 42
# Valor hora proporcional: sueldo mensual / 30 * 7 / horas semanales.
VALOR_HORA_MINIMO = round(INGRESO_MINIMO / 30 * 7 / HORAS_SEMANA)

DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
UMBRAL_ALTA = 1.15  # día 15% sobre el promedio
UMBRAL_BAJA = 0.85

EJEMPLOS_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "demanda"
EJEMPLOS = {
    "panaderia": {"nombre": "Panadería Don Lucho", "comuna": "Puente Alto"},
    "botilleria": {"nombre": "Botillería La Esquina", "comuna": "Puente Alto"},
    "almacen": {"nombre": "Almacén Las Rosas", "comuna": "Puente Alto"},
}

COLS_FECHA = ("fecha", "date", "dia", "día")
COLS_VALOR = ("ventas", "venta", "monto", "total", "clientes", "boletas", "ingresos")


class CSVInvalido(ValueError):
    pass


def _fecha(texto: str) -> date:
    texto = texto.strip()
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d", "%d-%m-%y", "%d/%m/%y"):
        try:
            return datetime.strptime(texto, fmt).date()
        except ValueError:
            continue
    raise CSVInvalido(f"No entiendo la fecha «{texto}». Usa AAAA-MM-DD o DD-MM-AAAA.")


def _numero(texto: str) -> float:
    t = re.sub(r"[^\d,.\-]", "", texto)
    if re.fullmatch(r"-?\d{1,3}(\.\d{3})+(,\d+)?", t):  # 12.500 o 12.500,5 (formato chileno)
        t = t.replace(".", "").replace(",", ".")
    else:
        t = t.replace(",", ".")
    try:
        return float(t)
    except ValueError:
        raise CSVInvalido(f"No entiendo el número «{texto}».")


def leer_csv(texto: str) -> list[tuple[date, float]]:
    texto = texto.lstrip("﻿").strip()
    if not texto:
        raise CSVInvalido("El archivo está vacío.")
    sep = ";" if texto.splitlines()[0].count(";") > texto.splitlines()[0].count(",") else ","
    filas = list(csv.reader(io.StringIO(texto), delimiter=sep))
    cab = [c.strip().lower() for c in filas[0]]
    i_f = next((i for i, c in enumerate(cab) if c in COLS_FECHA), None)
    i_v = next((i for i, c in enumerate(cab) if c in COLS_VALOR), None)
    if i_f is None or i_v is None:
        raise CSVInvalido("El CSV necesita una columna «fecha» y una de «ventas» (o monto, total, clientes).")
    por_dia: dict[date, float] = {}
    for fila in filas[1:]:
        if len(fila) <= max(i_f, i_v) or not fila[i_f].strip():
            continue
        d = _fecha(fila[i_f])
        por_dia[d] = por_dia.get(d, 0) + _numero(fila[i_v])
    if len(por_dia) < 14:
        raise CSVInvalido("Necesito al menos 2 semanas de datos para ver un patrón.")
    return sorted(por_dia.items())


def analizar(texto: str, horas_turno: int = 6, comuna: str | None = None, excluir: str | None = None) -> dict:
    datos = leer_csv(texto)
    promedio = statistics.mean(v for _, v in datos)
    por_semana: list[list[float]] = [[] for _ in range(7)]
    for d, v in datos:
        por_semana[d.weekday()].append(v)

    semana = []
    for i, valores in enumerate(por_semana):
        prom = statistics.mean(valores) if valores else 0
        indice = prom / promedio if promedio else 0
        semana.append({
            "dia": DIAS[i],
            "promedio": round(prom),
            "indice": round(indice, 2),
            "nivel": _nivel(indice),
            "variacion": round(statistics.pstdev(valores) / prom, 2) if len(valores) > 1 and prom else 0,
        })

    recomendados = [s["dia"] for s in semana if s["nivel"] == "alta"]
    if not recomendados:  # sin peaks claros: los 2 días más altos
        recomendados = [s["dia"] for s in sorted(semana, key=lambda s: -s["indice"])[:2]]

    costo_dia = VALOR_HORA_MINIMO * horas_turno
    costo_mes = round(costo_dia * len(recomendados) * 30 / 7)
    horas_semana = horas_turno * len(recomendados)

    dias = [{"fecha": d.isoformat(), "valor": round(v), "nivel": _nivel(v / promedio if promedio else 0)} for d, v in datos]
    return {
        "desde": datos[0][0].isoformat(),
        "hasta": datos[-1][0].isoformat(),
        "promedio_diario": round(promedio),
        "semana": semana,
        "dias": dias,
        "recomendacion": {
            "dias": recomendados,
            "horas_turno": horas_turno,
            "horas_semana": horas_semana,
            "valor_hora": VALOR_HORA_MINIMO,
            "costo_dia": costo_dia,
            "costo_mes": costo_mes,
            "texto": _texto(recomendados, semana, horas_turno, horas_semana, costo_mes),
            "supuestos": (
                f"Valor hora proporcional al ingreso mínimo ({_pesos(INGRESO_MINIMO)} por {HORAS_SEMANA} h semanales)"
                + ". No incluye cotizaciones del empleador (seguro de cesantía, SIS, mutual). Con hasta 28 h semanales (2/3 de la jornada) es contrato part-time (art. 40 bis del Código del Trabajo)."
            ),
        },
        "compartir": _compartir(recomendados, comuna, excluir),
    }


def _nivel(indice: float) -> str:
    return "alta" if indice >= UMBRAL_ALTA else "baja" if indice <= UMBRAL_BAJA else "media"


def _pesos(n: int) -> str:
    return "$" + f"{n:,}".replace(",", ".")


def _lista(dias: list[str]) -> str:
    plural = [d + "s" if d in ("sábado", "domingo") else d for d in dias]
    return plural[0] if len(plural) == 1 else ", ".join(plural[:-1]) + " y " + plural[-1]


def _texto(rec: list[str], semana: list[dict], horas: int, horas_semana: int, costo_mes: int) -> str:
    alto = max(semana, key=lambda s: s["indice"])
    bajo = min(semana, key=lambda s: s["indice"])
    return (
        f"Tu demanda sube los {_lista(rec)}: el {alto['dia']} vendes {round((alto['indice'] - 1) * 100)}% más que un día promedio "
        f"y el {bajo['dia']} {round((1 - bajo['indice']) * 100)}% menos. Te conviene sumar a una persona joven esos días, "
        f"en turnos de {horas} horas ({horas_semana} h a la semana), por unos {_pesos(costo_mes)} al mes."
    )


def _compartir(rec: list[str], comuna: str | None, excluir: str | None) -> list[dict]:
    """Pymes de ejemplo de la misma comuna cuyos días altos no chocan: podrían compartir a la misma persona."""
    sugerencias = []
    for pid, meta in EJEMPLOS.items():
        if pid == excluir or (comuna and meta["comuna"].lower() != comuna.lower()):
            continue
        otro = analizar_ejemplo_dias(pid)
        choque = set(otro) & set(rec)
        if len(choque) <= 1 and len(set(otro) | set(rec)) <= 5:
            sugerencias.append({"id": pid, **meta, "dias": otro, "choque": sorted(choque, key=DIAS.index)})
    return sugerencias


def analizar_ejemplo_dias(pid: str) -> list[str]:
    datos = leer_csv(ejemplo_csv(pid))
    prom = statistics.mean(v for _, v in datos)
    por = [[v for d, v in datos if d.weekday() == i] for i in range(7)]
    idx = [statistics.mean(p) / prom for p in por]
    dias = [DIAS[i] for i, x in enumerate(idx) if x >= UMBRAL_ALTA]
    return dias or [DIAS[i] for i in sorted(range(7), key=lambda i: -idx[i])[:2]]


def ejemplo_csv(pid: str) -> str:
    if pid not in EJEMPLOS:
        raise KeyError(pid)
    return (EJEMPLOS_DIR / f"{pid}.csv").read_text(encoding="utf-8")


def ejemplos() -> list[dict]:
    return [{"id": pid, **meta} for pid, meta in EJEMPLOS.items()]

"""Calendario del joven: días trabajados, horas y ganancia por día.

Por ahora con datos FICTICIOS generados de forma determinista: un puesto compartido entre
Panadería Don Lucho (sábados y domingos) y Almacén Las Rosas (lunes y martes), los mismos
ejemplos del módulo demanda. Cuando haya registro real de jornadas, solo cambia `jornadas_del_mes`.
"""
import calendar
import random
from datetime import date

# Turnos de ejemplo: día de la semana (lunes=0) -> (pyme, horas, valor hora CLP)
TURNOS = {
    0: ("Almacén Las Rosas", 5, 3300),
    1: ("Almacén Las Rosas", 5, 3300),
    5: ("Panadería Don Lucho", 6, 3400),
    6: ("Panadería Don Lucho", 6, 3400),
}
INICIO = date(2026, 10, 3)  # primer día trabajado del ejemplo


def jornadas_del_mes(anio: int, mes: int, hoy: date | None = None) -> dict:
    hoy = hoy or date.today()
    rnd = random.Random(anio * 100 + mes)
    jornadas = []
    for dia in range(1, calendar.monthrange(anio, mes)[1] + 1):
        d = date(anio, mes, dia)
        turno = TURNOS.get(d.weekday())
        if not turno or d < INICIO:
            continue
        pyme, horas, valor_hora = turno
        if d < hoy and rnd.random() < 0.08:  # alguna falta o día libre
            continue
        extra = 1 if d < hoy and rnd.random() < 0.15 else 0
        h = horas + extra
        estado = "programado" if d > hoy else "pagado" if (hoy - d).days > 7 else "por pagar"
        jornadas.append({
            "fecha": d.isoformat(),
            "pyme": pyme,
            "horas": h,
            "valor_hora": valor_hora,
            "ganancia": h * valor_hora,
            "estado": estado,
        })
    hechas = [j for j in jornadas if j["estado"] != "programado"]
    return {
        "mes": f"{anio:04d}-{mes:02d}",
        "ficticio": True,
        "jornadas": jornadas,
        "totales": {
            "dias": len(hechas),
            "horas": sum(j["horas"] for j in hechas),
            "ganado": sum(j["ganancia"] for j in hechas),
            "por_pagar": sum(j["ganancia"] for j in hechas if j["estado"] == "por pagar"),
            "programado": sum(j["ganancia"] for j in jornadas if j["estado"] == "programado"),
            "por_pyme": _por_pyme(hechas),
        },
    }


def _por_pyme(jornadas: list[dict]) -> list[dict]:
    res: dict[str, dict] = {}
    for j in jornadas:
        r = res.setdefault(j["pyme"], {"pyme": j["pyme"], "dias": 0, "horas": 0, "ganado": 0})
        r["dias"] += 1
        r["horas"] += j["horas"]
        r["ganado"] += j["ganancia"]
    return sorted(res.values(), key=lambda r: -r["ganado"])

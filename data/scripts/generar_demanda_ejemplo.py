"""Genera CSV FICTICIOS de ventas diarias (fecha,ventas) para la demo del calendario de demanda.

Uso: python data/scripts/generar_demanda_ejemplo.py backend/data/demanda
Cada pyme tiene un patrón semanal distinto (factor por día, lunes=0) más ruido y algún feriado.
"""
import csv
import random
import sys
from datetime import date, timedelta
from pathlib import Path

PYMES = {
    # id: (nombre, base diaria CLP, factor lunes..domingo)
    "panaderia": ("Panadería Don Lucho", 420_000, [0.8, 0.75, 0.8, 0.85, 1.05, 1.55, 1.45]),
    "botilleria": ("Botillería La Esquina", 380_000, [0.55, 0.6, 0.7, 1.2, 1.7, 1.85, 0.6]),
    "almacen": ("Almacén Las Rosas", 300_000, [1.45, 1.35, 1.05, 0.9, 0.85, 0.8, 0.6]),
}
FERIADOS = {date(2026, 9, 18), date(2026, 9, 19), date(2026, 10, 12), date(2026, 10, 31), date(2026, 11, 1)}

destino = Path(sys.argv[1] if len(sys.argv) > 1 else "backend/data/demanda")
destino.mkdir(parents=True, exist_ok=True)
random.seed(2026)
for pid, (_nombre, base, factores) in PYMES.items():
    d, fin = date(2026, 6, 1), date(2026, 11, 30)
    with open(destino / f"{pid}.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["fecha", "ventas"])
        while d <= fin:
            v = base * factores[d.weekday()] * random.uniform(0.85, 1.15)
            if d in FERIADOS:
                v *= 1.6 if pid == "botilleria" else 0.7
            if d.day <= 5:  # inicio de mes: más compras
                v *= 1.1
            w.writerow([d.isoformat(), int(round(v, -2))])
            d += timedelta(days=1)
print("CSV generados en", destino)

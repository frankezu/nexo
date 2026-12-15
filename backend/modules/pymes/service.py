"""Pymes reales del SII (recorte de la RM en data/pymes.json): carga, comunas y rubros."""
import json
import unicodedata
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent.parent / "data"

# Rubros del SII donde hay pymes (texto exacto). La IA elige entre ellos al armar el perfil del joven.
RUBROS_SII = [
    "AGRICULTURA, GANADERIA, SILVICULTURA Y PESCA",
    "EXPLOTACION DE MINAS Y CANTERAS",
    "INDUSTRIA MANUFACTURERA",
    "SUMINISTRO DE ELECTRICIDAD, GAS, VAPOR Y AIRE ACONDICIONADO",
    "SUMINISTRO DE AGUA; EVACUACION DE AGUAS RESIDUALES, GESTION DE DESECHOS Y DESCONTAMINACION",
    "CONSTRUCCION",
    "COMERCIO AL POR MAYOR Y AL POR MENOR; REPARACION DE VEHICULOS AUTOMOTORES Y MOTOCICLETAS",
    "TRANSPORTE Y ALMACENAMIENTO",
    "ACTIVIDADES DE ALOJAMIENTO Y DE SERVICIO DE COMIDAS",
    "INFORMACION Y COMUNICACIONES",
    "ACTIVIDADES FINANCIERAS Y DE SEGUROS",
    "ACTIVIDADES INMOBILIARIAS",
    "ACTIVIDADES PROFESIONALES, CIENTIFICAS Y TECNICAS",
    "ACTIVIDADES DE SERVICIOS ADMINISTRATIVOS Y DE APOYO",
    "ENSEÑANZA",
    "ACTIVIDADES DE ATENCION DE LA SALUD HUMANA Y DE ASISTENCIA SOCIAL",
    "ACTIVIDADES ARTISTICAS, DE ENTRETENIMIENTO Y RECREATIVAS",
    "OTRAS ACTIVIDADES DE SERVICIOS",
]

def normalizar(texto: str | None) -> str:
    texto = unicodedata.normalize("NFKD", texto or "")
    return "".join(c for c in texto if not unicodedata.combining(c)).upper().strip()


@lru_cache(maxsize=1)
def cargar() -> list[dict]:
    """Lee data/pymes.json una vez por instancia y precalcula textos normalizados para buscar."""
    ruta = DATA / "pymes.json"
    if not ruta.exists():
        return []
    pymes = json.loads(ruta.read_text(encoding="utf-8"))
    for p in pymes:
        p["_rubro"] = normalizar(p.get("rubro"))
        p["_texto"] = normalizar(f'{p.get("subrubro", "")} {p.get("actividad", "")}')
        p["_comuna"] = normalizar(p.get("comuna"))
    return pymes


def comunas() -> list[str]:
    return sorted({p["comuna"] for p in cargar() if p.get("comuna")}, key=normalizar)


def tamano(tramo: int) -> str:
    if tramo <= 4:
        return "micro"
    if tramo <= 9:
        return "pequeña"
    if tramo <= 12:
        return "mediana"
    return "grande"


def resumen() -> dict:
    datos = cargar()
    return {"total": len(datos), "fuente": "SII, Nómina de empresas personas jurídicas 2025 (recorte RM)"}

"""Carga el recorte de pymes del SII y calcula el match con el perfil de una persona joven.

Supuesto importante: el SII dice a qué se dedica cada pyme, su tamaño y su comuna, pero NO si tiene vacantes.
El match estima "pymes de rubros donde tus habilidades sirven y que ya contratan gente", no ofertas de empleo reales.
"""
import json
import unicodedata
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).parent / "data"

# Los 20 rubros del SII (texto exacto). Se usan en el prompt para que la IA elija entre ellos.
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

PESO_RUBRO = 50     # afinidad del rubro (0 a 1) x 50
PESO_CLAVE = 25     # alguna palabra clave aparece en la actividad o subrubro
PESO_COMUNA = 20    # misma comuna que la persona
PESO_TAMANO = 5     # pequeña o mediana con 5+ trabajadores: más capacidad de formar a alguien nuevo


def normalizar(texto: str | None) -> str:
    texto = unicodedata.normalize("NFKD", texto or "")
    return "".join(c for c in texto if not unicodedata.combining(c)).upper().strip()


@lru_cache(maxsize=1)
def cargar() -> list[dict]:
    for nombre in ("pymes.json", "demo/pymes_demo.json"):
        ruta = DATA / nombre
        if ruta.exists():
            pymes = json.loads(ruta.read_text(encoding="utf-8"))
            for p in pymes:
                p["_rubro"] = normalizar(p.get("rubro"))
                p["_texto"] = normalizar(f'{p.get("subrubro", "")} {p.get("actividad", "")}')
                p["_comuna"] = normalizar(p.get("comuna"))
            return pymes
    return []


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


def buscar(perfil: dict, comuna: str | None = None, limite: int = 20) -> list[dict]:
    afinidad = {normalizar(r.get("rubro")): float(r.get("afinidad", 0.5)) for r in perfil.get("rubros", [])}
    claves = [normalizar(k) for k in perfil.get("palabras_clave", []) if len(normalizar(k)) >= 4]
    comuna_n = normalizar(comuna) if comuna else None

    resultados = []
    for p in cargar():
        motivos = []
        puntaje = 0.0
        a = afinidad.get(p["_rubro"], 0)
        if a:
            puntaje += a * PESO_RUBRO
            motivos.append(f"Rubro afín a tu perfil: {p['rubro'].capitalize()}")
        hit = next((k for k in claves if k in p["_texto"]), None)
        if hit:
            puntaje += PESO_CLAVE
            motivos.append(f"Su actividad calza con «{hit.lower()}»")
        if not puntaje:
            continue
        if comuna_n and p["_comuna"] == comuna_n:
            puntaje += PESO_COMUNA
            motivos.append(f"Está en tu comuna ({p['comuna']})")
        t = tamano(p.get("tramo_ventas", 0))
        if t in ("pequeña", "mediana") and p.get("trabajadores", 0) >= 5:
            puntaje += PESO_TAMANO
            motivos.append(f"Empresa {t} con {p['trabajadores']} trabajadores")
        resultados.append((puntaje, p, motivos, t))

    resultados.sort(key=lambda x: (-x[0], -x[1].get("trabajadores", 0)))
    # Variedad: como máximo la mitad de la lista del mismo rubro.
    elegidos, por_rubro = [], {}
    for r in resultados:
        rubro = r[1]["_rubro"]
        if por_rubro.get(rubro, 0) < max(1, limite // 2):
            elegidos.append(r)
            por_rubro[rubro] = por_rubro.get(rubro, 0) + 1
        if len(elegidos) == limite:
            break
    return [
        {
            "rut": p["rut"],
            "razon_social": p["razon_social"],
            "rubro": p["rubro"],
            "actividad": p["actividad"],
            "comuna": p["comuna"],
            "tamano": t,
            "trabajadores": p["trabajadores"],
            "puntaje": round(min(puntaje, 100)),
            "motivos": motivos,
        }
        for puntaje, p, motivos, t in elegidos
    ]

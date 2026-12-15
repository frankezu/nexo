"""Regiones y comunas de Chile, para ubicar las vacantes.

data/territorio.json es el mismo listado que frontend/src/lib/territorio.ts (16 regiones, 346 comunas),
así los nombres que guarda el backend calzan con los selectores del front.
"""
import json
import re
import unicodedata
from functools import lru_cache
from pathlib import Path

RUTA = Path(__file__).resolve().parent.parent / "data" / "territorio.json"


def _norm(texto: str | None) -> str:
    t = unicodedata.normalize("NFD", (texto or "").lower())
    return " ".join("".join(c for c in t if unicodedata.category(c) != "Mn").replace("'", "").split())


@lru_cache(maxsize=1)
def regiones() -> list[dict]:
    return json.loads(RUTA.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _comunas() -> list[tuple[str, str, str]]:
    """(comuna normalizada, comuna, región), de la más larga a la más corta para que "La Florida" gane a "Florida"."""
    filas = [(_norm(c), c, r["nombre"]) for r in regiones() for c in r["comunas"]]
    return sorted(filas, key=lambda f: -len(f[0]))


def region(nombre: str | None) -> str:
    """Nombre oficial de la región ("rm", "region metropolitana" y "Metropolitana" dan "Metropolitana")."""
    n = re.sub(r"^region (de |del )?", "", _norm(nombre))
    if n in ("rm", "santiago", "metropolitana de santiago"):
        n = "metropolitana"
    return next((r["nombre"] for r in regiones() if _norm(r["nombre"]) == n), "")


def ubicar(comuna: str | None, nombre_region: str | None = None) -> tuple[str, str]:
    """(región, comuna) con los nombres del listado. Si la comuna no existe queda vacía y se conserva la región."""
    reg = region(nombre_region)
    n = _norm(comuna)
    if n:
        candidatas = [f for f in _comunas() if f[0] == n]
        elegida = next((f for f in candidatas if f[2] == reg), candidatas[0] if candidatas else None)
        if elegida:
            return elegida[2], elegida[1]
    return reg, ""


# Frases que dicen dónde está el negocio. Se piden así para no confundir "para navidad" o "en el retiro"
# con las comunas Navidad o Retiro.
_NEGOCIO = r"(?:local|negocio|tienda|almacen|pyme|empresa|taller|emporio|bazar|minimarket|restaurant\w*|\w+eria)"
_CONTEXTO = rf"(?:comuna de|{_NEGOCIO}(?:\s+\w+)?\s+(?:en|de)|estamos en|estoy en|ubicad[oa]s? en|queda en|quedamos en|somos de|soy de)"


def comuna_en(texto: str) -> tuple[str, str]:
    """(región, comuna) que la pyme menciona en un texto libre, o ("", "") si no dice dónde está."""
    t = _norm(texto)
    for n, comuna, reg in _comunas():
        if re.search(rf"{_CONTEXTO}\s+(?:la comuna de\s+)?{re.escape(n)}\b", t):
            return reg, comuna
    return "", ""

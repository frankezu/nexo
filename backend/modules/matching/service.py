"""Lógica del módulo matching.

Match joven -> pymes del SII (buscar_pymes). Supuesto: el SII dice a qué se dedica cada pyme, su tamaño
y su comuna, pero NO si tiene vacantes. El match estima "pymes de rubros donde tus habilidades sirven
y que ya contratan gente", no ofertas de empleo confirmadas.
"""
from modules.pymes.service import cargar, normalizar, tamano

PESO_RUBRO = 50     # afinidad del rubro (0 a 1) x 50
PESO_CLAVE = 25     # alguna palabra clave aparece en la actividad o subrubro
PESO_COMUNA = 20    # misma comuna que la persona
PESO_TAMANO = 5     # pequeña o mediana con 5+ trabajadores: más capacidad de formar a alguien nuevo


def buscar_pymes(perfil: dict, comuna: str | None = None, limite: int = 20) -> list[dict]:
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


def estado() -> dict:
    return {"modulo": "matching", "estado": "match joven-pymes listo; vacantes-jóvenes por implementar"}

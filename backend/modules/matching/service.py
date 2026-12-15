"""Matching explicable entre el perfil de una persona joven y las pymes del SII.

Puntaje de 0 a 100, con los motivos de cada punto (ver backend/README.md).
El SII no publica vacantes: el match sugiere pymes donde tus habilidades sirven y que ya contratan.
"""
from modules.pymes.service import cargar, normalizar, tamano

PESO_RUBRO = 50     # afinidad del rubro (0 a 1) x 50
PESO_CLAVE = 25     # alguna palabra clave aparece en la actividad o subrubro
PESO_COMUNA = 20    # misma comuna que la persona
PESO_TAMANO = 5     # pequeña o mediana con 5+ trabajadores: más capacidad de formar a alguien nuevo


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


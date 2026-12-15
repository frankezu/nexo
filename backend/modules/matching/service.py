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



# ---------- Pyme: jóvenes con match para una vacante ----------
# Puntaje de 0 a 100: habilidades que pide la vacante (70), misma comuna (20), habilidades fuertes (10).
PESO_HABILIDADES = 70
PESO_COMUNA_JOVEN = 20
PESO_FUERTES = 10


# Palabras que no dicen qué habilidad es («Manejo de caja», «Trabajo en equipo»): no cuentan para el match.
GENERICAS = {"MANEJ", "TRABA", "BAJO", "BASIC", "NIVEL", "CONOC", "HABIL", "CAPAC", "BUENA", "BUENO", "BUEN"}
# Raíces que significan lo mismo para una pyme.
SINONIMOS = {"SERVI": "ATENC", "ORGAN": "ORDEN", "PROLI": "ORDEN", "VENDE": "VENTA", "INSTA": "REDES", "TIKTO": "REDES"}


def _raices(texto: str) -> set[str]:
    """Raíces de 5 letras de las palabras largas: «Atención de clientes» -> {ATENC, CLIEN}."""
    palabras = "".join(c if c.isalpha() else " " for c in normalizar(texto)).split()
    raices = {SINONIMOS.get(p[:5], p[:5]) for p in palabras if len(p) >= 4}
    return (raices - GENERICAS) or raices


def _calza(competencia: set[str], habilidad: set[str]) -> int:
    """Raíces en común, o 0 si no alcanza: con 2 o más raíces por lado deben coincidir al menos 2
    («Comunicación escrita» no calza con «Comunicación oral», pero «Atención» sí con «Atención al cliente»)."""
    comunes = len(competencia & habilidad)
    return comunes if comunes >= min(2, len(competencia), len(habilidad)) and comunes else 0


def mejor_habilidad(competencia: str, habilidades: list[dict]) -> dict | None:
    """La habilidad del perfil que mejor responde a una competencia pedida (más raíces en común, luego más nivel)."""
    raices = _raices(competencia)
    candidatas = [(n, h) for h in habilidades if (n := _calza(raices, _raices(h["nombre"])))]
    return max(candidatas, key=lambda x: (x[0], x[1].get("nivel", 0)), default=(0, None))[1]


def candidatos(competencias: list[str], perfiles: list[dict], comuna: str | None = None) -> list[dict]:
    """Ordena perfiles por compatibilidad con la vacante. Nadie se descarta: la pyme decide."""
    competencias = [c.strip() for c in competencias if c.strip()]
    comuna_n = normalizar(comuna) if comuna else None
    resultados = []
    for p in perfiles:
        habilidades = p.get("habilidades", [])
        cumple, faltan, suma = [], [], 0.0
        for c in competencias:
            h = mejor_habilidad(c, habilidades)
            if h:
                suma += h.get("nivel", 0) / 5
                cumple.append(f"{h['nombre']} ({h.get('nivel', 0)}/5)")
            else:
                faltan.append(c)
        puntaje = PESO_HABILIDADES * suma / len(competencias) if competencias else 0
        motivos = []
        if cumple:
            motivos.append("Demuestra " + ", ".join(cumple[:3]))
        if comuna_n and normalizar(p.get("comuna")) == comuna_n:
            puntaje += PESO_COMUNA_JOVEN
            motivos.append(f"Vive en {p['comuna']}")
        fuertes = [h["nombre"] for h in habilidades if h.get("nivel", 0) >= 4]
        if fuertes:
            puntaje += PESO_FUERTES * min(len(fuertes), 2) / 2
            motivos.append("Destaca en " + " y ".join(fuertes[:2]).lower())
        if faltan:
            motivos.append("Aún no demuestra " + ", ".join(faltan[:2]).lower())
        resultados.append({
            "id": p["id"],
            "nombre": p["nombre"],
            "comuna": p.get("comuna"),
            "rol": (p.get("roles") or [None])[0],
            "puntaje": round(min(puntaje, 100)),
            "cumple": len(cumple),
            "total": len(competencias),
            "motivos": motivos,
        })
    resultados.sort(key=lambda r: -r["puntaje"])
    return resultados

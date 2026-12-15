"""Cliente de IA compartido por todos los módulos (DeepSeek por defecto, API compatible con OpenAI).

Cada módulo tiene su prompt en modules/<modulo>/prompt.md y una respuesta de
respaldo en data/demo/<modulo>.json (con varios prompts: prompt_<nombre>.md y
<modulo>_<nombre>.json). Si no hay API key, DEMO_MODE=true o la llamada falla,
se devuelve el respaldo: la demo nunca se cae por la IA.
"""
import json
import logging
import re
from pathlib import Path

from core.config import settings

log = logging.getLogger("nexo.ia")
MODULES_DIR = Path(__file__).resolve().parent.parent / "modules"
DEMO_DIR = Path(__file__).resolve().parent.parent / "data" / "demo"


def _prompt(modulo: str, nombre: str | None = None) -> str:
    archivo = f"prompt_{nombre}.md" if nombre else "prompt.md"
    return (MODULES_DIR / modulo / archivo).read_text(encoding="utf-8")


def respaldo(modulo: str, nombre: str | None = None) -> dict:
    ruta = DEMO_DIR / (f"{modulo}_{nombre}.json" if nombre else f"{modulo}.json")
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}


def _extraer_json(texto: str) -> dict:
    bloque = re.search(r"\{.*\}", texto, re.S)
    if not bloque:
        raise ValueError("La respuesta no trae JSON")
    return json.loads(bloque.group(0))


def pedir_json(
    modulo: str,
    entrada: dict,
    prompt: str | None = None,
    temperatura: float = 0.3,
    modo_json: bool = False,
) -> tuple[dict, str]:
    """Devuelve (resultado, origen). origen es 'ia' o 'respaldo'.

    prompt: nombre del prompt si el módulo tiene varios (usa prompt_<nombre>.md).
    modo_json: pide JSON estricto a la API (el prompt debe mencionar "JSON").
    """
    if not settings.ia_disponible:
        return respaldo(modulo, prompt), "respaldo"
    try:
        from openai import OpenAI

        # timeout bajo: en Vercel la función se corta antes de que la IA termine si se cuelga.
        cliente = OpenAI(api_key=settings.ia_api_key, base_url=settings.ia_base_url, timeout=45, max_retries=1)
        resp = cliente.chat.completions.create(
            model=settings.ia_modelo,
            messages=[
                {"role": "system", "content": _prompt(modulo, prompt)},
                {"role": "user", "content": json.dumps(entrada, ensure_ascii=False)},
            ],
            temperature=temperatura,
            **({"response_format": {"type": "json_object"}} if modo_json else {}),
        )
        texto = resp.choices[0].message.content or ""
        return _extraer_json(texto), "ia"
    except Exception as e:  # noqa: BLE001  la demo debe seguir aunque falle la IA
        log.warning("IA falló en %s: %s. Uso respaldo.", modulo, e)
        return respaldo(modulo, prompt), "respaldo"

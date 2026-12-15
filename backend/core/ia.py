"""Cliente de IA compartido por todos los módulos.

Cada módulo tiene su prompt en modules/<modulo>/prompt.md y una respuesta de
respaldo en data/demo/<modulo>.json. Si no hay API key, DEMO_MODE=true o la
llamada falla, se devuelve el respaldo: la demo nunca se cae por la IA.
"""
import json
import logging
import re
from pathlib import Path

from core.config import settings

log = logging.getLogger("nexo.ia")
MODULES_DIR = Path(__file__).resolve().parent.parent / "modules"
DEMO_DIR = Path(__file__).resolve().parent.parent / "data" / "demo"


def _prompt(modulo: str) -> str:
    return (MODULES_DIR / modulo / "prompt.md").read_text(encoding="utf-8")


def respaldo(modulo: str) -> dict:
    ruta = DEMO_DIR / f"{modulo}.json"
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}


def _extraer_json(texto: str) -> dict:
    bloque = re.search(r"\{.*\}", texto, re.S)
    if not bloque:
        raise ValueError("La respuesta no trae JSON")
    return json.loads(bloque.group(0))


def pedir_json(modulo: str, entrada: dict) -> tuple[dict, str]:
    """Devuelve (resultado, origen). origen es 'ia' o 'respaldo'."""
    if not settings.ia_disponible:
        return respaldo(modulo), "respaldo"
    try:
        import anthropic

        cliente = anthropic.Anthropic(api_key=settings.anthropic_api_key)
        msg = cliente.messages.create(
            model=settings.modelo,
            max_tokens=1500,
            system=_prompt(modulo),
            messages=[{"role": "user", "content": json.dumps(entrada, ensure_ascii=False)}],
        )
        texto = "".join(b.text for b in msg.content if b.type == "text")
        return _extraer_json(texto), "ia"
    except Exception as e:  # noqa: BLE001  la demo debe seguir aunque falle la IA
        log.warning("IA falló en %s: %s. Uso respaldo.", modulo, e)
        return respaldo(modulo), "respaldo"

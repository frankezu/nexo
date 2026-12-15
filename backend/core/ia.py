"""Cliente de IA compartido por todos los módulos (DeepSeek por defecto, API compatible con OpenAI).

- Los prompts viven junto a su módulo: modules/<modulo>/prompts/<nombre>.md
- Las respuestas de respaldo (plan B de la demo) viven en data/demo/<nombre>.json
- La clave se lee de IA_API_KEY o DEEPSEEK_API_KEY. Nunca va en el código ni al navegador.
"""
import json
import re
from pathlib import Path

import httpx

from core.config import settings

BACKEND = Path(__file__).resolve().parent.parent
DEMO_DIR = BACKEND / "data" / "demo"


class IAError(RuntimeError):
    pass


def modo_demo() -> bool:
    """Sin clave o con DEMO_MODE=true se usan respuestas guardadas."""
    return not settings.ia_disponible


def prompt(modulo: str, nombre: str) -> str:
    return (BACKEND / "modules" / modulo / "prompts" / f"{nombre}.md").read_text(encoding="utf-8")


def respaldo(nombre: str) -> dict:
    ruta = DEMO_DIR / f"{nombre}.json"
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}


def _extraer_json(texto: str) -> dict:
    try:
        return json.loads(texto)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", texto, re.S)
        if not m:
            raise IAError("La IA no devolvió JSON")
        return json.loads(m.group(0))


def pedir_json(sistema: str, usuario: str, temperatura: float = 0.4) -> dict:
    """Llama al modelo en modo JSON y devuelve su respuesta como dict. Lanza IAError si falla."""
    if not settings.ia_api_key:
        raise IAError("Falta IA_API_KEY")
    cuerpo = {
        "model": settings.ia_modelo,
        "messages": [
            {"role": "system", "content": sistema},
            {"role": "user", "content": usuario},
        ],
        "response_format": {"type": "json_object"},
        "temperature": temperatura,
        "max_tokens": 1200,  # tope de gasto por llamada
        "stream": False,
    }
    if "deepseek" in settings.ia_base_url:
        # deepseek-flash piensa por defecto: más lento y más caro. Para la demo no hace falta.
        cuerpo["thinking"] = {"type": "disabled"}
    try:
        r = httpx.post(
            f"{settings.ia_base_url.rstrip('/')}/chat/completions",
            json=cuerpo,
            headers={"Authorization": f"Bearer {settings.ia_api_key}"},
            timeout=httpx.Timeout(55.0, connect=10.0),
        )
        r.raise_for_status()
        contenido = r.json()["choices"][0]["message"]["content"]
    except httpx.HTTPStatusError as e:
        raise IAError(f"La IA respondió {e.response.status_code}") from e
    except (httpx.HTTPError, KeyError, IndexError) as e:
        raise IAError(f"No se pudo llamar a la IA: {e}") from e
    return _extraer_json(contenido)

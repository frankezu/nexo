"""Cliente mínimo para la API de DeepSeek (compatible con OpenAI).

La clave se lee de la variable de entorno DEEPSEEK_API_KEY (en Vercel: Settings > Environment Variables).
Nunca se escribe en el código ni se envía al navegador.
"""
import json
import os
import re
from pathlib import Path

import httpx

DEEPSEEK_URL = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com") + "/chat/completions"
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-flash")
PROMPTS = Path(__file__).parent / "prompts"


class IAError(RuntimeError):
    pass


def modo_demo() -> bool:
    """Sin clave o con DEMO_MODE=true se usan respuestas guardadas (plan B de la demo)."""
    return os.getenv("DEMO_MODE") == "true" or not os.getenv("DEEPSEEK_API_KEY")


def prompt(nombre: str) -> str:
    return (PROMPTS / f"{nombre}.md").read_text(encoding="utf-8")


def _extraer_json(texto: str) -> dict:
    try:
        return json.loads(texto)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", texto, re.S)
        if not m:
            raise IAError("La IA no devolvió JSON")
        return json.loads(m.group(0))


def pedir_json(sistema: str, usuario: str, temperatura: float = 0.4) -> dict:
    """Llama al modelo y devuelve su respuesta como dict (modo JSON)."""
    clave = os.getenv("DEEPSEEK_API_KEY")
    if not clave:
        raise IAError("Falta DEEPSEEK_API_KEY")
    cuerpo = {
        "model": DEEPSEEK_MODEL,
        "messages": [
            {"role": "system", "content": sistema},
            {"role": "user", "content": usuario},
        ],
        "response_format": {"type": "json_object"},
        "temperature": temperatura,
        "stream": False,
    }
    try:
        r = httpx.post(
            DEEPSEEK_URL,
            json=cuerpo,
            headers={"Authorization": f"Bearer {clave}"},
            timeout=httpx.Timeout(55.0, connect=10.0),
        )
        r.raise_for_status()
        contenido = r.json()["choices"][0]["message"]["content"]
    except httpx.HTTPStatusError as e:
        raise IAError(f"DeepSeek respondió {e.response.status_code}") from e
    except (httpx.HTTPError, KeyError, IndexError) as e:
        raise IAError(f"No se pudo llamar a DeepSeek: {e}") from e
    return _extraer_json(contenido)

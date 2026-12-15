"""Configuración leída desde variables de entorno (ver .env.example en la raíz)."""
import os
from dataclasses import dataclass, field


def _bool(name: str, default: bool = False) -> bool:
    return os.getenv(name, str(default)).lower() in ("1", "true", "yes", "si")


@dataclass(frozen=True)
class Settings:
    # Proveedor de IA con API compatible con OpenAI. Por defecto DeepSeek.
    # Se acepta IA_API_KEY o DEEPSEEK_API_KEY.
    ia_api_key: str = os.getenv("IA_API_KEY") or os.getenv("DEEPSEEK_API_KEY", "")
    ia_base_url: str = os.getenv("IA_BASE_URL", "https://api.deepseek.com")
    ia_modelo: str = os.getenv("IA_MODELO", "deepseek-flash")
    # DEMO_MODE=true: la IA no se llama y se usan respuestas guardadas en data/demo/.
    demo_mode: bool = _bool("DEMO_MODE")
    cors_origins: list[str] = field(
        default_factory=lambda: os.getenv("CORS_ORIGINS", "*").split(",")
    )

    @property
    def ia_disponible(self) -> bool:
        return bool(self.ia_api_key) and not self.demo_mode


settings = Settings()

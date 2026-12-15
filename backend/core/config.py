"""Configuración leída desde variables de entorno (ver .env.example en la raíz)."""
import os
from dataclasses import dataclass, field


def _bool(name: str, default: bool = False) -> bool:
    return os.getenv(name, str(default)).lower() in ("1", "true", "yes", "si")


@dataclass(frozen=True)
class Settings:
    anthropic_api_key: str = os.getenv("ANTHROPIC_API_KEY", "")
    modelo: str = os.getenv("NEXO_MODELO", "claude-sonnet-5-5")
    # DEMO_MODE=true: la IA no se llama y se usan respuestas guardadas en data/demo/.
    demo_mode: bool = _bool("DEMO_MODE")
    cors_origins: list[str] = field(
        default_factory=lambda: os.getenv("CORS_ORIGINS", "*").split(",")
    )

    @property
    def ia_disponible(self) -> bool:
        return bool(self.anthropic_api_key) and not self.demo_mode


settings = Settings()

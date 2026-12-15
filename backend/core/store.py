"""Almacén en memoria cargado desde data/<coleccion>.json (si existe). Sin base de datos.

En Vercel cada instancia arranca con los JSON originales: los cambios (feedback,
vacantes publicadas) duran mientras la instancia siga viva. Suficiente para la demo.
Para cambiar a una base de datos real, solo hay que reemplazar esta clase.
"""
import copy
import json
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class Coleccion:
    def __init__(self, nombre: str):
        self.nombre = nombre
        ruta = DATA_DIR / f"{nombre}.json"
        self._items: list[dict[str, Any]] = (
            json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else []
        )

    def listar(self, **filtros) -> list[dict]:
        return [copy.deepcopy(i) for i in self._items if all(i.get(k) == v for k, v in filtros.items())]

    def obtener(self, item_id: str) -> dict | None:
        for i in self._items:
            if i["id"] == item_id:
                return copy.deepcopy(i)
        return None

    def guardar(self, item: dict) -> dict:
        for n, i in enumerate(self._items):
            if i["id"] == item["id"]:
                self._items[n] = copy.deepcopy(item)
                return item
        self._items.append(copy.deepcopy(item))
        return item

    def nuevo_id(self, prefijo: str) -> str:
        return f"{prefijo}-{len(self._items) + 1:03d}"


_cache: dict[str, Coleccion] = {}


def coleccion(nombre: str) -> Coleccion:
    if nombre not in _cache:
        _cache[nombre] = Coleccion(nombre)
    return _cache[nombre]

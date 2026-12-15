"""Registro de módulos. Para agregar uno: crear modules/<nombre>/router.py y sumarlo aquí."""
from modules.desafios.router import router as desafios
from modules.jovenes.router import router as jovenes
from modules.matching.router import router as matching
from modules.pasaporte.router import router as pasaporte
from modules.pymes.router import router as pymes
from modules.vacantes.router import router as vacantes

ROUTERS = [jovenes, pymes, desafios, pasaporte, vacantes, matching]

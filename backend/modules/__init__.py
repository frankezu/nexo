"""Registro de módulos. Para agregar uno: crear modules/<nombre>/router.py y sumarlo aquí."""
from modules.condiciones.router import router as condiciones
from modules.desafios.router import router as desafios
from modules.jovenes.router import router as jovenes
from modules.matching.router import router as matching
from modules.medallas.router import router as medallas
from modules.pasaporte.router import router as pasaporte
from modules.pymes.router import router as pymes
from modules.vacantes.router import router as vacantes

ROUTERS = [jovenes, pymes, desafios, pasaporte, medallas, vacantes, condiciones, matching]

"""Registro de módulos. Para agregar uno: crear modules/<nombre>/router.py y sumarlo aquí."""
from modules.condiciones.router import router as condiciones
from modules.demanda.router import router as demanda
from modules.desafios.router import router as desafios
from modules.jornadas.router import router as jornadas
from modules.jovenes.router import router as jovenes
from modules.matching.router import router as matching
from modules.medallas.router import router as medallas
from modules.pasaporte.router import router as pasaporte
from modules.postulantes.router import router as postulantes
from modules.pymes.router import router as pymes
from modules.vacantes.router import router as vacantes

ROUTERS = [jovenes, jornadas, pymes, demanda, desafios, pasaporte, medallas, vacantes, condiciones, matching, postulantes]

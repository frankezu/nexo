"""Matching explicable: cruza el perfil de habilidades con las pymes del SII."""
from fastapi import APIRouter

from modules.matching import service
from modules.matching.schemas import PedidoMatch
from modules.pymes.service import cargar

router = APIRouter(prefix="/api/matching", tags=["matching"])


@router.post("/pymes")
def pymes_para_perfil(pedido: PedidoMatch):
    return {
        "total_pymes": len(cargar()),
        "pymes": service.buscar(pedido.perfil.model_dump(), pedido.comuna, pedido.limite),
        "nota": "Pymes reales del SII (2025) en rubros afines y que ya contratan gente. El SII no publica vacantes: es una lista para postular o contactar, no ofertas confirmadas.",
    }

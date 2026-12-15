"""Matching explicable: joven con pymes del SII (y luego vacantes con jóvenes)."""
from fastapi import APIRouter

from modules.matching import service
from modules.matching.schemas import PedidoMatchPymes
from modules.pymes.service import cargar

router = APIRouter(prefix="/api/matching", tags=["matching"])


@router.get("")
def estado():
    return service.estado()


@router.post("/pymes")
def pymes_para_joven(pedido: PedidoMatchPymes):
    """Pymes reales afines al perfil del joven, con puntaje 0-100 y motivos."""
    return {
        "total_pymes": len(cargar()),
        "pymes": service.buscar_pymes(pedido.perfil.model_dump(), pedido.comuna, pedido.limite),
        "nota": "Pymes reales del SII (2025) en rubros afines y que ya contratan gente. El SII no publica vacantes: es una lista para postular o contactar, no ofertas confirmadas.",
    }

"""
Routes API pour les événements
"""
from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.reservoir import Evenement
from app.services.evenement_service import EvenementService

router = APIRouter(prefix="/evenements", tags=["evenements"])


@router.get("/", response_model=List[Evenement])
async def get_all_evenements(limit: int = 500):
    """Récupère tous les événements"""
    return await EvenementService.get_all_evenements(limit)


@router.get("/reservoir/{reservoir_id}", response_model=List[Evenement])
async def get_evenements_by_reservoir(reservoir_id: str, limit: int = 100):
    """Récupère les événements d'un réservoir"""
    return await EvenementService.get_evenements_by_reservoir(reservoir_id, limit)


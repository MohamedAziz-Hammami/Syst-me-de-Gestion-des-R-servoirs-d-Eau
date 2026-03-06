"""
Routes API pour la gestion des réservoirs
"""
from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.reservoir import Reservoir, ReservoirCreate
from app.services.reservoir_service import ReservoirService

router = APIRouter(prefix="/reservoirs", tags=["reservoirs"])


@router.post("/", response_model=Reservoir, status_code=status.HTTP_201_CREATED)
async def create_reservoir(reservoir: ReservoirCreate):
    """Crée un nouveau réservoir"""
    try:
        nom = reservoir.nom if reservoir.nom else "Réservoir Principal"
        return await ReservoirService.create_reservoir(reservoir, nom)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ConnectionError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))


@router.get("/", response_model=List[Reservoir])
async def get_all_reservoirs():
    """Récupère tous les réservoirs"""
    return await ReservoirService.get_all_reservoirs()


@router.get("/admin/{admin_id}", response_model=List[Reservoir])
async def get_reservoirs_by_admin(admin_id: str):
    """Récupère tous les réservoirs d'un administrateur"""
    print(f"[DEBUG] Getting reservoirs for admin_id: {admin_id}")
    result = await ReservoirService.get_reservoirs_by_admin(admin_id)
    print(f"[DEBUG] Found {len(result)} reservoirs for admin {admin_id}")
    return result


@router.get("/{reservoir_id}", response_model=Reservoir)
async def get_reservoir(reservoir_id: str):
    """Récupère un réservoir par son ID"""
    reservoir = await ReservoirService.get_reservoir(reservoir_id)
    if not reservoir:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Réservoir non trouvé"
        )
    return reservoir


@router.put("/{reservoir_id}", response_model=Reservoir)
async def update_reservoir(reservoir_id: str, reservoir: Reservoir):
    """Met à jour un réservoir"""
    updated = await ReservoirService.update_reservoir(reservoir_id, reservoir)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Réservoir non trouvé"
        )
    return updated


@router.delete("/{reservoir_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_reservoir(reservoir_id: str):
    """Supprime un réservoir"""
    success = await ReservoirService.delete_reservoir(reservoir_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Réservoir non trouvé"
        )

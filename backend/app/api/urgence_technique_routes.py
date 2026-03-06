"""
Routes API pour les urgences techniques
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from ..models.urgence_technique import (
    UrgenceTechniqueCreate,
    UrgenceTechniqueUpdate,
    UrgenceTechniqueResponse,
    UrgenceTechniqueStatistics
)
from ..services.urgence_technique_service import UrgenceTechniqueService
from ..models.user import User
from .auth_routes import get_current_user


router = APIRouter(prefix="/urgences", tags=["Urgences Techniques"])


@router.post("", response_model=UrgenceTechniqueResponse)
async def create_urgence(
    urgence: UrgenceTechniqueCreate,
    current_user: User = Depends(get_current_user)
):
    """
    Créer une nouvelle urgence technique (employee)
    """
    try:
        # Build user name from first_name and last_name
        user_name = f"{current_user.first_name} {current_user.last_name}".strip()
        if not user_name:
            user_name = current_user.email.split("@")[0]
        
        result = await UrgenceTechniqueService.create_urgence(
            urgence_data=urgence,
            user_id=current_user.id,
            user_name=user_name,
            user_email=current_user.email
        )
        return result
    except Exception as e:
        print(f"[ERROR] Failed to create urgence: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create urgence: {str(e)}")


@router.get("", response_model=List[UrgenceTechniqueResponse])
async def get_all_urgences(
    status: Optional[str] = Query(None, description="Filter by status: en_attente, en_cours, resolu"),
    urgence_type: Optional[str] = Query(None, description="Filter by type: critique, haute, moyenne, basse"),
    limit: int = Query(100, ge=1, le=500),
    current_user: User = Depends(get_current_user)
):
    """
    Récupérer toutes les urgences techniques avec filtres optionnels (admin)
    """
    try:
        urgences = await UrgenceTechniqueService.get_all_urgences(
            status=status,
            urgence_type=urgence_type,
            limit=limit
        )
        return urgences
    except Exception as e:
        print(f"[ERROR] Failed to get urgences: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get urgences: {str(e)}")


@router.get("/user/{user_id}", response_model=List[UrgenceTechniqueResponse])
async def get_urgences_by_user(
    user_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Récupérer les urgences d'un utilisateur spécifique
    """
    try:
        urgences = await UrgenceTechniqueService.get_urgences_by_user(user_id)
        return urgences
    except Exception as e:
        print(f"[ERROR] Failed to get user urgences: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get user urgences: {str(e)}")


@router.get("/reservoir/{reservoir_id}", response_model=List[UrgenceTechniqueResponse])
async def get_urgences_by_reservoir(
    reservoir_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Récupérer les urgences d'un réservoir spécifique
    """
    try:
        urgences = await UrgenceTechniqueService.get_urgences_by_reservoir(reservoir_id)
        return urgences
    except Exception as e:
        print(f"[ERROR] Failed to get reservoir urgences: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get reservoir urgences: {str(e)}")


@router.get("/statistics", response_model=UrgenceTechniqueStatistics)
async def get_statistics(
    current_user: User = Depends(get_current_user)
):
    """
    Récupérer les statistiques des urgences techniques (admin)
    """
    try:
        stats = await UrgenceTechniqueService.get_statistics()
        return stats
    except Exception as e:
        print(f"[ERROR] Failed to get statistics: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get statistics: {str(e)}")


@router.get("/{urgence_id}", response_model=UrgenceTechniqueResponse)
async def get_urgence_by_id(
    urgence_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Récupérer une urgence par son ID
    """
    try:
        urgence = await UrgenceTechniqueService.get_urgence_by_id(urgence_id)
        if not urgence:
            raise HTTPException(status_code=404, detail="Urgence not found")
        return urgence
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] Failed to get urgence: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get urgence: {str(e)}")


@router.patch("/{urgence_id}/status", response_model=UrgenceTechniqueResponse)
async def update_urgence_status(
    urgence_id: str,
    update_data: UrgenceTechniqueUpdate,
    current_user: User = Depends(get_current_user)
):
    """
    Mettre à jour le statut d'une urgence (admin)
    """
    try:
        # Set resolved_by to current user's name if resolving
        if update_data.status == "resolu" and not update_data.resolved_by:
            user_name = f"{current_user.first_name} {current_user.last_name}".strip()
            if not user_name:
                user_name = current_user.email.split("@")[0]
            update_data.resolved_by = user_name
        
        urgence = await UrgenceTechniqueService.update_status(urgence_id, update_data)
        if not urgence:
            raise HTTPException(status_code=404, detail="Urgence not found")
        return urgence
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] Failed to update urgence status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update urgence status: {str(e)}")


@router.get("/admin/employees", response_model=List[UrgenceTechniqueResponse])
async def get_admin_employee_urgences(
    employee_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    urgence_type: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    current_user: User = Depends(get_current_user)
):
    """
    Get emergencies from admin's employees
    """
    try:
        urgences = await UrgenceTechniqueService.get_admin_employee_urgences(
            admin_id=current_user.id,
            employee_id=employee_id,
            status=status,
            urgence_type=urgence_type,
            limit=limit
        )
        return urgences
    except Exception as e:
        print(f"[ERROR] Failed to get admin employee urgences: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/admin/unread-count")
async def get_unread_count(
    current_user: User = Depends(get_current_user)
):
    """
    Get count of unread emergencies for admin's employees
    """
    try:
        count = await UrgenceTechniqueService.get_unread_count(current_user.id)
        return {"count": count}
    except Exception as e:
        print(f"[ERROR] Failed to get unread count: {e}")
        raise HTTPException(status_code=500, detail=str(e))

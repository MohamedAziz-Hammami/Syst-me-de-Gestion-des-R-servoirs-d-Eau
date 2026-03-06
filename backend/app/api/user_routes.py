"""
Routes API pour la gestion du profil utilisateur
"""
from fastapi import APIRouter, HTTPException, status, Depends
from app.models.user import User, UserCreate
from app.services.auth_service import AuthService
from app.api.auth_routes import get_current_user

router = APIRouter(prefix="/user", tags=["user"])


@router.get("/profile", response_model=User)
async def get_profile(current_user: User = Depends(get_current_user)):
    """Récupère le profil de l'utilisateur actuel"""
    return current_user


@router.put("/profile", response_model=User)
async def update_profile(
    user_data: UserCreate,
    current_user: User = Depends(get_current_user)
):
    """Met à jour le profil de l'utilisateur"""
    # Pour l'instant, on ne peut pas mettre à jour via cette route
    # Il faudrait créer une route spécifique pour les mises à jour partielles
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Mise à jour du profil non implémentée pour le moment"
    )



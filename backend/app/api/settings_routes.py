"""
Routes API pour les paramètres utilisateur
"""
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel
from app.models.user import User
from app.api.auth_routes import get_current_user

router = APIRouter(prefix="/settings", tags=["settings"])


class SettingsUpdate(BaseModel):
    """Modèle pour la mise à jour des paramètres"""
    theme: str = "light"
    notifications: bool = True
    language: str = "fr"


@router.get("/")
async def get_settings(current_user: User = Depends(get_current_user)):
    """Récupère les paramètres de l'utilisateur"""
    # Pour l'instant, retourner des paramètres par défaut
    # On pourrait stocker ça dans MongoDB plus tard
    return {
        "theme": "light",
        "notifications": True,
        "language": "fr",
    }


@router.put("/")
async def update_settings(
    settings: SettingsUpdate,
    current_user: User = Depends(get_current_user)
):
    """Met à jour les paramètres de l'utilisateur"""
    # Pour l'instant, juste retourner les paramètres mis à jour
    # On pourrait stocker ça dans MongoDB plus tard
    return {
        "message": "Paramètres mis à jour avec succès",
        "settings": settings.model_dump(),
    }



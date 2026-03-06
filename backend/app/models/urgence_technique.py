"""
Modèles pour les urgences techniques
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class UrgenceTechniqueBase(BaseModel):
    """Modèle de base pour une urgence technique"""
    reservoir_id: str
    urgence_type: str = Field(..., description="critique, haute, moyenne, basse")
    titre: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=10, max_length=2000)


class UrgenceTechniqueCreate(UrgenceTechniqueBase):
    """Modèle pour créer une urgence technique"""
    pass


class UrgenceTechniqueUpdate(BaseModel):
    """Modèle pour mettre à jour une urgence technique"""
    status: Optional[str] = Field(None, description="en_attente, en_cours, resolu")
    resolved_by: Optional[str] = None


class UrgenceTechniqueResponse(BaseModel):
    """Modèle de réponse pour une urgence technique"""
    id: str
    user_id: str
    user_name: str
    user_email: str
    reservoir_id: str
    reservoir_name: str
    urgence_type: str
    titre: str
    description: str
    status: str
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    resolved_by: Optional[str] = None

    class Config:
        from_attributes = True


class UrgenceTechniqueStatistics(BaseModel):
    """Statistiques des urgences techniques"""
    total: int
    en_attente: int
    en_cours: int
    resolu: int
    critique: int
    haute: int
    moyenne: int
    basse: int

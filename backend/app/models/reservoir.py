"""
Modèles de données pour le réservoir
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class FluxType(str, Enum):
    """Type de flux d'eau"""
    ENTREE = "entrée"
    SORTIE = "sortie"


class ReservoirBase(BaseModel):
    """Modèle de base pour un réservoir"""
    capacite_max: float = Field(..., gt=0, description="Capacité maximale en litres")
    niveau_actuel: float = Field(..., ge=0, description="Niveau actuel en litres")
    seuil_min: float = Field(..., ge=0, description="Seuil minimum en litres")
    seuil_max: float = Field(..., ge=0, description="Seuil maximum en litres")
    admin_id: Optional[str] = Field(None, description="ID de l'administrateur propriétaire")


class ReservoirCreate(ReservoirBase):
    """Modèle pour créer un réservoir"""
    nom: Optional[str] = Field(default="Réservoir Principal", description="Nom du réservoir")


class Reservoir(ReservoirBase):
    """Modèle complet d'un réservoir"""
    id: Optional[str] = None
    nom: Optional[str] = Field(default="Réservoir Principal", description="Nom du réservoir")
    date_creation: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "capacite_max": 10000.0,
                "niveau_actuel": 5000.0,
                "seuil_min": 1000.0,
                "seuil_max": 9000.0,
                "nom": "Château d'eau Principal"
            }
        }


class FluxBase(BaseModel):
    """Modèle de base pour un flux"""
    type: FluxType = Field(..., description="Type de flux: entrée ou sortie")
    debit: float = Field(..., gt=0, description="Débit en litres par minute")
    duree: int = Field(..., gt=0, description="Durée en minutes")


class FluxCreate(FluxBase):
    """Modèle pour créer un flux"""
    reservoir_id: Optional[str] = None


class Flux(FluxBase):
    """Modèle complet d'un flux"""
    id: Optional[str] = None
    reservoir_id: Optional[str] = None
    date: Optional[datetime] = None
    volume_total: Optional[float] = None
    
    class Config:
        from_attributes = True


class EvenementType(str, Enum):
    """Type d'événement"""
    ALERTE_DEBORDEMENT = "Risque de débordement"
    ALERTE_NIVEAU_CRITIQUE = "Niveau critique bas"
    REMPLISSAGE = "Remplissage"
    VIDANGE = "Vidange"
    SIMULATION_DEBUT = "Début de simulation"
    SIMULATION_FIN = "Fin de simulation"


class Evenement(BaseModel):
    """Modèle d'un événement journalisé"""
    id: Optional[str] = None
    reservoir_id: Optional[str] = None
    type: EvenementType
    date: datetime
    niveau_avant: float
    niveau_apres: float
    volume_change: float
    message: Optional[str] = None
    
    class Config:
        from_attributes = True


class Statistiques(BaseModel):
    """Modèle des statistiques de simulation"""
    volume_total_entre: float = 0.0
    volume_total_sorti: float = 0.0
    nombre_alertes: int = 0
    niveau_moyen: float = 0.0
    duree_totale: int = 0
    consommation_nette: float = 0.0
    nombre_evenements: int = 0
    
    class Config:
        from_attributes = True

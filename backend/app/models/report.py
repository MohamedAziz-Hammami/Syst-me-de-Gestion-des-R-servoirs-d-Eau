"""
Modèle pour les rapports générés par l'IA
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


class ReportType(str, Enum):
    """Type de rapport"""
    ANALYSIS = "analysis"
    PREDICTION = "prediction"
    RECOMMENDATION = "recommendation"
    OVERVIEW = "overview"
    CUSTOM = "custom"


class Report(BaseModel):
    """Modèle d'un rapport généré"""
    id: Optional[str] = None
    title: str = Field(..., description="Titre du rapport")
    report_type: ReportType = Field(..., description="Type de rapport")
    content: str = Field(..., description="Contenu du rapport en markdown")
    data: Optional[Dict[str, Any]] = Field(default=None, description="Données structurées du rapport")
    reservoir_ids: Optional[List[str]] = Field(default=None, description="IDs des réservoirs concernés")
    generated_at: datetime = Field(default_factory=datetime.now, description="Date de génération")
    generated_by: str = Field(default="AquaFlow AI", description="Générateur du rapport")
    summary: Optional[str] = Field(default=None, description="Résumé du rapport")
    
    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "title": "Analyse de Consommation - Semaine 3",
                "report_type": "analysis",
                "content": "# Rapport d'Analyse\\n\\n...",
                "summary": "Analyse détaillée de la consommation d'eau",
                "generated_at": "2024-01-19T14:00:00"
            }
        }


class ConversationMessage(BaseModel):
    """Modèle d'un message de conversation"""
    id: Optional[str] = None
    session_id: str = Field(..., description="ID de session de conversation")
    user_message: str = Field(..., description="Message de l'utilisateur")
    bot_response: str = Field(..., description="Réponse du bot")
    intent: Optional[str] = Field(default=None, description="Intention détectée")
    timestamp: datetime = Field(default_factory=datetime.now, description="Horodatage")
    context: Optional[Dict[str, Any]] = Field(default=None, description="Contexte de la conversation")
    
    class Config:
        from_attributes = True

"""
Routes API pour le chatbot IA
"""
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from app.services.ai_chatbot_service import AIChatbotService
from app.services.prediction_service import PredictionService
from app.services.data_analysis_service import DataAnalysisService

router = APIRouter(prefix="/chatbot", tags=["chatbot"])


class ChatMessage(BaseModel):
    """Modèle pour un message de chat"""
    message: str
    context: Optional[Dict[str, Any]] = None


class PredictionRequest(BaseModel):
    """Modèle pour une demande de prédiction"""
    reservoir_id: str
    days_ahead: int = 7


@router.post("/query")
async def send_message(chat_message: ChatMessage):
    """
    Envoie un message au chatbot et reçoit une réponse intelligente
    
    Le chatbot peut comprendre des questions en langage naturel comme:
    - "Quel est l'état de mes réservoirs ?"
    - "Prédis les niveaux pour les 7 prochains jours"
    - "Analyse les tendances de consommation"
    - "Quelles sont tes recommandations ?"
    """
    try:
        response = await AIChatbotService.process_message(
            chat_message.message,
            chat_message.context
        )
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors du traitement du message: {str(e)}"
        )


@router.get("/suggestions")
async def get_suggestions():
    """Obtient des questions suggérées pour l'utilisateur"""
    try:
        suggestions = await AIChatbotService.get_suggested_questions()
        return {"suggestions": suggestions}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des suggestions: {str(e)}"
        )


@router.post("/predict")
async def predict_levels(request: PredictionRequest):
    """
    Prédit les niveaux futurs d'un réservoir
    
    Utilise des modèles de machine learning pour prédire les niveaux
    basés sur les données historiques
    """
    try:
        prediction = await PredictionService.predict_reservoir_level(
            request.reservoir_id,
            request.days_ahead
        )
        return prediction
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la prédiction: {str(e)}"
        )


@router.get("/analyze/{reservoir_id}")
async def analyze_reservoir(reservoir_id: str, days: int = 7):
    """
    Analyse détaillée d'un réservoir
    
    Retourne les tendances, anomalies et patterns d'utilisation
    """
    try:
        trends = await DataAnalysisService.get_consumption_trends(reservoir_id, days)
        anomalies = await DataAnalysisService.detect_anomalies(reservoir_id, days)
        peak_times = await DataAnalysisService.get_peak_usage_times(reservoir_id, days=30)
        
        return {
            "trends": trends,
            "anomalies": anomalies,
            "peak_times": peak_times
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de l'analyse: {str(e)}"
        )


@router.get("/recommendation/{reservoir_id}")
async def get_recommendation(reservoir_id: str):
    """
    Obtient des recommandations pour un réservoir
    
    Analyse le réservoir et fournit des recommandations sur le remplissage
    """
    try:
        recommendation = await PredictionService.get_refill_recommendation(reservoir_id)
        return recommendation
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la génération des recommandations: {str(e)}"
        )


@router.get("/overview")
async def get_overview():
    """
    Vue d'ensemble de tous les réservoirs
    
    Retourne un résumé global de l'état de tous les réservoirs
    """
    try:
        summary = await DataAnalysisService.get_all_reservoirs_summary()
        return summary
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération de la vue d'ensemble: {str(e)}"
        )

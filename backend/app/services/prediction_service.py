"""
Service de prédiction ML pour les niveaux de réservoir
Utilise scikit-learn pour prédire les tendances futures
"""
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures
from app.database.mongodb import get_database


class PredictionService:
    """Service de prédiction basé sur ML"""
    
    @staticmethod
    async def predict_reservoir_level(reservoir_id: str, days_ahead: int = 7) -> Dict[str, Any]:
        """Prédit le niveau du réservoir pour les prochains jours"""
        db = get_database()
        if db is None:
            return {"error": "Database not available"}
        
        # Récupérer les données historiques (30 derniers jours)
        date_limite = datetime.now() - timedelta(days=30)
        evenements = await db.evenements.find({
            "reservoir_id": reservoir_id,
            "date": {"$gte": date_limite}
        }).sort("date", 1).to_list(length=1000)
        
        if len(evenements) < 5:
            return {
                "error": "Insufficient data",
                "message": "Au moins 5 points de données sont nécessaires pour la prédiction",
                "predictions": []
            }
        
        # Préparer les données
        timestamps = []
        levels = []
        
        for e in evenements:
            date = e.get("date")
            niveau = e.get("niveau_apres", 0)
            if date and niveau is not None:
                # Convertir en timestamp numérique (heures depuis le premier événement)
                timestamps.append((date - evenements[0]["date"]).total_seconds() / 3600)
                levels.append(niveau)
        
        if len(timestamps) < 5:
            return {"error": "Insufficient valid data points"}
        
        # Convertir en arrays numpy
        X = np.array(timestamps).reshape(-1, 1)
        y = np.array(levels)
        
        # Essayer différents modèles
        predictions_linear = PredictionService._predict_linear(X, y, days_ahead)
        predictions_poly = PredictionService._predict_polynomial(X, y, days_ahead)
        
        # Récupérer les infos du réservoir pour les limites
        reservoir = await db.reservoirs.find_one({"_id": reservoir_id})
        if not reservoir:
            from bson import ObjectId
            reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
        
        capacite_max = reservoir.get("capacite_max", 10000) if reservoir else 10000
        seuil_min = reservoir.get("seuil_min", 1000) if reservoir else 1000
        seuil_max = reservoir.get("seuil_max", 9000) if reservoir else 9000
        
        # Choisir le meilleur modèle (polynomial si variance raisonnable)
        predictions = predictions_poly if len(predictions_poly) > 0 else predictions_linear
        
        # Limiter les prédictions aux limites physiques
        predictions = [max(0, min(p, capacite_max)) for p in predictions]
        
        # Calculer la confiance
        recent_variance = np.var(levels[-10:]) if len(levels) >= 10 else np.var(levels)
        confidence = max(50, min(95, 100 - (recent_variance / 1000)))
        
        # Générer les dates futures
        last_date = evenements[-1]["date"]
        future_dates = [(last_date + timedelta(days=i+1)).isoformat() for i in range(days_ahead)]
        
        # Détecter les alertes
        alerts = []
        for i, pred in enumerate(predictions):
            if pred >= seuil_max:
                alerts.append({
                    "day": i + 1,
                    "type": "overflow_risk",
                    "message": f"Risque de débordement prévu dans {i+1} jour(s)",
                    "level": pred
                })
            elif pred <= seuil_min:
                alerts.append({
                    "day": i + 1,
                    "type": "low_level_risk",
                    "message": f"Niveau critique bas prévu dans {i+1} jour(s)",
                    "level": pred
                })
        
        return {
            "predictions": [
                {
                    "date": future_dates[i],
                    "predicted_level": round(predictions[i], 2),
                    "day_offset": i + 1
                }
                for i in range(len(predictions))
            ],
            "confidence_score": round(confidence, 2),
            "model_used": "polynomial_regression",
            "alerts": alerts,
            "current_level": levels[-1],
            "trend": "increasing" if predictions[-1] > levels[-1] else "decreasing",
            "historical_data_points": len(levels)
        }
    
    @staticmethod
    def _predict_linear(X: np.ndarray, y: np.ndarray, days_ahead: int) -> List[float]:
        """Prédiction linéaire simple"""
        try:
            model = LinearRegression()
            model.fit(X, y)
            
            # Prédire pour les prochains jours
            last_timestamp = X[-1][0]
            future_X = np.array([last_timestamp + (i + 1) * 24 for i in range(days_ahead)]).reshape(-1, 1)
            predictions = model.predict(future_X)
            
            return predictions.tolist()
        except Exception as e:
            print(f"Linear prediction error: {e}")
            return []
    
    @staticmethod
    def _predict_polynomial(X: np.ndarray, y: np.ndarray, days_ahead: int, degree: int = 2) -> List[float]:
        """Prédiction polynomiale pour capturer les tendances non-linéaires"""
        try:
            poly_features = PolynomialFeatures(degree=degree)
            X_poly = poly_features.fit_transform(X)
            
            model = LinearRegression()
            model.fit(X_poly, y)
            
            # Prédire pour les prochains jours
            last_timestamp = X[-1][0]
            future_X = np.array([last_timestamp + (i + 1) * 24 for i in range(days_ahead)]).reshape(-1, 1)
            future_X_poly = poly_features.transform(future_X)
            predictions = model.predict(future_X_poly)
            
            return predictions.tolist()
        except Exception as e:
            print(f"Polynomial prediction error: {e}")
            return []
    
    @staticmethod
    async def predict_consumption_pattern(reservoir_id: str) -> Dict[str, Any]:
        """Prédit les patterns de consommation"""
        db = get_database()
        if db is None:
            return {}
        
        # Récupérer les événements de sortie des 30 derniers jours
        date_limite = datetime.now() - timedelta(days=30)
        evenements = await db.evenements.find({
            "reservoir_id": reservoir_id,
            "date": {"$gte": date_limite},
            "volume_change": {"$lt": 0}
        }).to_list(length=1000)
        
        if len(evenements) < 10:
            return {
                "daily_average": 0,
                "weekly_pattern": [],
                "message": "Données insuffisantes pour l'analyse des patterns"
            }
        
        # Analyser par jour de la semaine
        daily_consumption = {i: [] for i in range(7)}  # 0 = Lundi
        
        for e in evenements:
            date = e.get("date")
            if date:
                weekday = date.weekday()
                volume = abs(e.get("volume_change", 0))
                daily_consumption[weekday].append(volume)
        
        # Calculer les moyennes
        weekly_pattern = []
        day_names = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
        
        for i in range(7):
            avg = np.mean(daily_consumption[i]) if daily_consumption[i] else 0
            weekly_pattern.append({
                "day": day_names[i],
                "average_consumption": round(avg, 2),
                "data_points": len(daily_consumption[i])
            })
        
        total_consumption = sum(abs(e.get("volume_change", 0)) for e in evenements)
        daily_average = total_consumption / 30
        
        return {
            "daily_average": round(daily_average, 2),
            "weekly_pattern": weekly_pattern,
            "total_events": len(evenements),
            "analysis_period_days": 30
        }
    
    @staticmethod
    async def get_refill_recommendation(reservoir_id: str) -> Dict[str, Any]:
        """Recommande quand remplir le réservoir"""
        db = get_database()
        if db is None:
            return {}
        
        # Récupérer le réservoir
        from bson import ObjectId
        reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
        if not reservoir:
            return {"error": "Reservoir not found"}
        
        niveau_actuel = reservoir.get("niveau_actuel", 0)
        capacite_max = reservoir.get("capacite_max", 10000)
        seuil_min = reservoir.get("seuil_min", 1000)
        
        # Prédire le niveau futur
        prediction = await PredictionService.predict_reservoir_level(reservoir_id, days_ahead=7)
        
        if "error" in prediction:
            return {
                "needs_refill": niveau_actuel < seuil_min * 1.5,
                "urgency": "medium" if niveau_actuel < seuil_min * 1.5 else "low",
                "message": "Analyse basée sur le niveau actuel uniquement"
            }
        
        # Analyser les prédictions
        predictions = prediction.get("predictions", [])
        days_until_critical = None
        
        for i, pred in enumerate(predictions):
            if pred["predicted_level"] <= seuil_min:
                days_until_critical = i + 1
                break
        
        if days_until_critical:
            if days_until_critical <= 2:
                urgency = "high"
                message = f"Remplissage urgent recommandé ! Niveau critique prévu dans {days_until_critical} jour(s)"
            elif days_until_critical <= 5:
                urgency = "medium"
                message = f"Remplissage recommandé dans les prochains jours. Niveau critique prévu dans {days_until_critical} jour(s)"
            else:
                urgency = "low"
                message = f"Remplissage à planifier. Niveau critique prévu dans {days_until_critical} jour(s)"
            
            needs_refill = True
        else:
            urgency = "none"
            message = "Aucun remplissage nécessaire dans les 7 prochains jours"
            needs_refill = False
        
        # Calculer la quantité recommandée
        target_level = capacite_max * 0.8  # 80% de la capacité
        recommended_amount = max(0, target_level - niveau_actuel)
        
        return {
            "needs_refill": needs_refill,
            "urgency": urgency,
            "days_until_critical": days_until_critical,
            "recommended_amount": round(recommended_amount, 2),
            "message": message,
            "current_level_pct": round((niveau_actuel / capacite_max) * 100, 2)
        }

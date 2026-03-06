"""
Service d'analyse de données pour les réservoirs
Analyse les tendances, patterns et anomalies
"""
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import numpy as np
from app.models.reservoir import Reservoir, Evenement
from app.database.mongodb import get_database


class DataAnalysisService:
    """Service pour analyser les données des réservoirs"""
    
    @staticmethod
    async def get_consumption_trends(reservoir_id: str, days: int = 7) -> Dict[str, Any]:
        """Analyse les tendances de consommation"""
        db = get_database()
        if db is None:
            return {}
        
        # Récupérer les événements récents
        date_limite = datetime.now() - timedelta(days=days)
        evenements = await db.evenements.find({
            "reservoir_id": reservoir_id,
            "date": {"$gte": date_limite}
        }).sort("date", 1).to_list(length=1000)
        
        if not evenements:
            return {
                "trend": "stable",
                "average_consumption": 0,
                "total_input": 0,
                "total_output": 0,
                "daily_average": 0
            }
        
        # Calculer les flux
        total_input = sum(e.get("volume_change", 0) for e in evenements if e.get("volume_change", 0) > 0)
        total_output = abs(sum(e.get("volume_change", 0) for e in evenements if e.get("volume_change", 0) < 0))
        
        # Tendance
        levels = [e.get("niveau_apres", 0) for e in evenements]
        if len(levels) > 1:
            trend_slope = (levels[-1] - levels[0]) / len(levels)
            if trend_slope > 100:
                trend = "increasing"
            elif trend_slope < -100:
                trend = "decreasing"
            else:
                trend = "stable"
        else:
            trend = "stable"
        
        return {
            "trend": trend,
            "average_consumption": total_output / days if days > 0 else 0,
            "total_input": total_input,
            "total_output": total_output,
            "daily_average": (total_input - total_output) / days if days > 0 else 0,
            "data_points": len(evenements)
        }
    
    @staticmethod
    async def get_reservoir_health(reservoir: Reservoir) -> Dict[str, Any]:
        """Évalue la santé d'un réservoir"""
        niveau_pct = (reservoir.niveau_actuel / reservoir.capacite_max) * 100
        seuil_min_pct = (reservoir.seuil_min / reservoir.capacite_max) * 100
        seuil_max_pct = (reservoir.seuil_max / reservoir.capacite_max) * 100
        
        # Déterminer le statut
        if niveau_pct >= seuil_max_pct:
            status = "critical_high"
            health_score = 30
            message = "Risque de débordement imminent"
        elif niveau_pct <= seuil_min_pct:
            status = "critical_low"
            health_score = 40
            message = "Niveau critique bas"
        elif niveau_pct > (seuil_max_pct - 10):
            status = "warning_high"
            health_score = 60
            message = "Niveau élevé, surveillance recommandée"
        elif niveau_pct < (seuil_min_pct + 10):
            status = "warning_low"
            health_score = 65
            message = "Niveau bas, remplissage recommandé"
        else:
            status = "healthy"
            health_score = 100
            message = "Niveau optimal"
        
        return {
            "status": status,
            "health_score": health_score,
            "message": message,
            "niveau_pct": round(niveau_pct, 2),
            "capacite_disponible": reservoir.capacite_max - reservoir.niveau_actuel,
            "marge_securite_haute": reservoir.seuil_max - reservoir.niveau_actuel,
            "marge_securite_basse": reservoir.niveau_actuel - reservoir.seuil_min
        }
    
    @staticmethod
    async def get_all_reservoirs_summary() -> Dict[str, Any]:
        """Résumé de tous les réservoirs"""
        db = get_database()
        if db is None:
            return {}
        
        reservoirs = await db.reservoirs.find().to_list(length=100)
        
        total = len(reservoirs)
        critical = 0
        warning = 0
        healthy = 0
        total_capacity = 0
        total_current = 0
        
        for r in reservoirs:
            niveau_pct = (r.get("niveau_actuel", 0) / r.get("capacite_max", 1)) * 100
            seuil_min_pct = (r.get("seuil_min", 0) / r.get("capacite_max", 1)) * 100
            seuil_max_pct = (r.get("seuil_max", 0) / r.get("capacite_max", 1)) * 100
            
            total_capacity += r.get("capacite_max", 0)
            total_current += r.get("niveau_actuel", 0)
            
            if niveau_pct >= seuil_max_pct or niveau_pct <= seuil_min_pct:
                critical += 1
            elif niveau_pct > (seuil_max_pct - 10) or niveau_pct < (seuil_min_pct + 10):
                warning += 1
            else:
                healthy += 1
        
        return {
            "total_reservoirs": total,
            "critical_count": critical,
            "warning_count": warning,
            "healthy_count": healthy,
            "total_capacity": total_capacity,
            "total_current_level": total_current,
            "overall_fill_percentage": round((total_current / total_capacity * 100) if total_capacity > 0 else 0, 2)
        }
    
    @staticmethod
    async def detect_anomalies(reservoir_id: str, days: int = 7) -> List[Dict[str, Any]]:
        """Détecte les anomalies dans les données"""
        db = get_database()
        if db is None:
            return []
        
        date_limite = datetime.now() - timedelta(days=days)
        evenements = await db.evenements.find({
            "reservoir_id": reservoir_id,
            "date": {"$gte": date_limite}
        }).sort("date", 1).to_list(length=1000)
        
        if len(evenements) < 5:
            return []
        
        anomalies = []
        
        # Analyser les changements de volume
        volume_changes = [abs(e.get("volume_change", 0)) for e in evenements]
        if volume_changes:
            mean_change = np.mean(volume_changes)
            std_change = np.std(volume_changes)
            
            for i, e in enumerate(evenements):
                vol_change = abs(e.get("volume_change", 0))
                # Anomalie si > 2 écarts-types
                if std_change > 0 and vol_change > (mean_change + 2 * std_change):
                    anomalies.append({
                        "type": "unusual_volume_change",
                        "date": e.get("date"),
                        "value": vol_change,
                        "expected_range": f"{mean_change - std_change:.2f} - {mean_change + std_change:.2f}",
                        "severity": "medium"
                    })
        
        return anomalies
    
    @staticmethod
    async def get_peak_usage_times(reservoir_id: str, days: int = 30) -> Dict[str, Any]:
        """Identifie les heures de pointe d'utilisation"""
        db = get_database()
        if db is None:
            return {}
        
        date_limite = datetime.now() - timedelta(days=days)
        evenements = await db.evenements.find({
            "reservoir_id": reservoir_id,
            "date": {"$gte": date_limite},
            "volume_change": {"$lt": 0}  # Seulement les sorties
        }).to_list(length=1000)
        
        if not evenements:
            return {"peak_hours": [], "peak_days": []}
        
        # Analyser par heure
        hourly_usage = {}
        daily_usage = {}
        
        for e in evenements:
            date = e.get("date")
            if date:
                hour = date.hour
                day = date.strftime("%A")
                volume = abs(e.get("volume_change", 0))
                
                hourly_usage[hour] = hourly_usage.get(hour, 0) + volume
                daily_usage[day] = daily_usage.get(day, 0) + volume
        
        # Trouver les pics
        peak_hours = sorted(hourly_usage.items(), key=lambda x: x[1], reverse=True)[:3]
        peak_days = sorted(daily_usage.items(), key=lambda x: x[1], reverse=True)[:3]
        
        return {
            "peak_hours": [{"hour": h, "usage": round(u, 2)} for h, u in peak_hours],
            "peak_days": [{"day": d, "usage": round(u, 2)} for d, u in peak_days]
        }

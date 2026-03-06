"""
Service de génération de rapports intelligents
"""
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from app.models.report import Report, ReportType
from app.services.data_analysis_service import DataAnalysisService
from app.services.prediction_service import PredictionService
from app.database.mongodb import get_database
from bson import ObjectId


class ReportService:
    """Service pour générer et gérer les rapports"""
    
    @staticmethod
    async def generate_analysis_report(reservoir_id: str, days: int = 7) -> Report:
        """Génère un rapport d'analyse détaillé"""
        db = get_database()
        
        # Récupérer le réservoir
        reservoir = None
        if db is not None:
            reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
        
        reservoir_name = reservoir.get("nom", "Réservoir") if reservoir else "Réservoir"
        
        # Collecter les données
        trends = await DataAnalysisService.get_consumption_trends(reservoir_id, days)
        anomalies = await DataAnalysisService.detect_anomalies(reservoir_id, days)
        peak_times = await DataAnalysisService.get_peak_usage_times(reservoir_id, days=30)
        
        # Construire le contenu du rapport
        content = f"# 📊 Rapport d'Analyse - {reservoir_name}\\n\\n"
        content += f"**Période:** {days} derniers jours\\n"
        content += f"**Généré le:** {datetime.now().strftime('%d/%m/%Y à %H:%M')}\\n\\n"
        
        content += "## 💧 Tendances de Consommation\\n\\n"
        content += f"- **Tendance générale:** {trends.get('trend', 'stable')}\\n"
        content += f"- **Consommation moyenne:** {trends.get('average_consumption', 0):.2f}L/jour\\n"
        content += f"- **Total entrée:** {trends.get('total_input', 0):,.2f}L\\n"
        content += f"- **Total sortie:** {trends.get('total_output', 0):,.2f}L\\n"
        content += f"- **Variation nette:** {trends.get('daily_average', 0):.2f}L/jour\\n\\n"
        
        if peak_times.get("peak_hours"):
            content += "## ⏰ Heures de Pointe\\n\\n"
            for peak in peak_times["peak_hours"][:5]:
                content += f"- **{peak['hour']}h:** {peak['usage']:.2f}L\\n"
            content += "\\n"
        
        if anomalies:
            content += f"## ⚠️ Anomalies Détectées ({len(anomalies)})\\n\\n"
            for anomaly in anomalies[:5]:
                content += f"- **{anomaly['type']}:** {anomaly['value']:.2f}L\\n"
        else:
            content += "## ✅ Aucune Anomalie\\n\\nLes données sont dans les normes attendues.\\n"
        
        content += "\\n## 📈 Recommandations\\n\\n"
        if trends.get('trend') == 'decreasing':
            content += "- ⚠️ Tendance à la baisse détectée - Vérifier les fuites potentielles\\n"
        elif trends.get('trend') == 'increasing':
            content += "- 📈 Consommation en hausse - Surveiller les niveaux\\n"
        else:
            content += "- ✅ Consommation stable - Continuer la surveillance régulière\\n"
        
        # Créer le rapport
        report = Report(
            title=f"Analyse de Consommation - {reservoir_name}",
            report_type=ReportType.ANALYSIS,
            content=content,
            data={
                "trends": trends,
                "anomalies": anomalies,
                "peak_times": peak_times
            },
            reservoir_ids=[reservoir_id],
            summary=f"Analyse détaillée de {days} jours de consommation"
        )
        
        # Sauvegarder dans MongoDB
        if db is not None:
            report_dict = report.model_dump(exclude={"id"})
            result = await db.reports.insert_one(report_dict)
            report.id = str(result.inserted_id)
        
        return report
    
    @staticmethod
    async def generate_prediction_report(reservoir_id: str, days_ahead: int = 7) -> Report:
        """Génère un rapport de prédiction"""
        db = get_database()
        
        reservoir = None
        if db is not None:
            reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
        
        reservoir_name = reservoir.get("nom", "Réservoir") if reservoir else "Réservoir"
        
        # Obtenir les prédictions
        prediction = await PredictionService.predict_reservoir_level(reservoir_id, days_ahead)
        
        # Construire le contenu
        content = f"# 🔮 Rapport de Prédiction - {reservoir_name}\\n\\n"
        content += f"**Horizon:** {days_ahead} jours\\n"
        content += f"**Généré le:** {datetime.now().strftime('%d/%m/%Y à %H:%M')}\\n\\n"
        
        if "error" not in prediction:
            content += "## 📊 Prévisions\\n\\n"
            content += f"- **Niveau actuel:** {prediction.get('current_level', 0):.2f}L\\n"
            content += f"- **Tendance:** {prediction.get('trend', 'stable')}\\n"
            content += f"- **Confiance:** {prediction.get('confidence_score', 0):.1f}%\\n\\n"
            
            content += "### Niveaux Prévus\\n\\n"
            for pred in prediction.get("predictions", []):
                content += f"- **Jour +{pred['day_offset']}:** {pred['predicted_level']:.2f}L\\n"
            
            if prediction.get("alerts"):
                content += "\\n## 🚨 Alertes\\n\\n"
                for alert in prediction["alerts"]:
                    content += f"- {alert['message']}\\n"
        else:
            content += f"⚠️ {prediction.get('message', 'Erreur lors de la prédiction')}\\n"
        
        report = Report(
            title=f"Prédictions {days_ahead} jours - {reservoir_name}",
            report_type=ReportType.PREDICTION,
            content=content,
            data=prediction,
            reservoir_ids=[reservoir_id],
            summary=f"Prévisions pour les {days_ahead} prochains jours"
        )
        
        if db is not None:
            report_dict = report.model_dump(exclude={"id"})
            result = await db.reports.insert_one(report_dict)
            report.id = str(result.inserted_id)
        
        return report
    
    @staticmethod
    async def generate_overview_report() -> Report:
        """Génère un rapport de vue d'ensemble"""
        db = get_database()
        
        summary = await DataAnalysisService.get_all_reservoirs_summary()
        
        content = "# 🌊 Rapport de Vue d'Ensemble\\n\\n"
        content += f"**Généré le:** {datetime.now().strftime('%d/%m/%Y à %H:%M')}\\n\\n"
        
        content += "## 📊 Statistiques Globales\\n\\n"
        content += f"- **Total réservoirs:** {summary.get('total_reservoirs', 0)}\\n"
        content += f"- **Capacité totale:** {summary.get('total_capacity', 0):,.0f}L\\n"
        content += f"- **Niveau actuel total:** {summary.get('total_current_level', 0):,.0f}L\\n"
        content += f"- **Taux de remplissage:** {summary.get('overall_fill_percentage', 0):.1f}%\\n\\n"
        
        content += "## 🎯 État des Réservoirs\\n\\n"
        content += f"- ✅ **En bonne santé:** {summary.get('healthy_count', 0)}\\n"
        content += f"- ⚠️ **Attention requise:** {summary.get('warning_count', 0)}\\n"
        content += f"- 🚨 **Critique:** {summary.get('critical_count', 0)}\\n\\n"
        
        if summary.get('critical_count', 0) > 0:
            content += "## ⚠️ Actions Recommandées\\n\\n"
            content += "- Vérifier immédiatement les réservoirs critiques\\n"
            content += "- Planifier des interventions de maintenance\\n"
        
        report = Report(
            title="Vue d'Ensemble du Système",
            report_type=ReportType.OVERVIEW,
            content=content,
            data={"summary": summary},
            summary="Rapport global de tous les réservoirs"
        )
        
        if db is not None:
            report_dict = report.model_dump(exclude={"id"})
            result = await db.reports.insert_one(report_dict)
            report.id = str(result.inserted_id)
        
        return report
    
    @staticmethod
    async def get_all_reports(limit: int = 20) -> List[Report]:
        """Récupère tous les rapports"""
        db = get_database()
        if db is None:
            return []
        
        reports = await db.reports.find().sort("generated_at", -1).limit(limit).to_list(length=limit)
        
        result = []
        for r in reports:
            r["id"] = str(r["_id"])
            del r["_id"]
            result.append(Report(**r))
        
        return result
    
    @staticmethod
    async def get_report_by_id(report_id: str) -> Optional[Report]:
        """Récupère un rapport par son ID"""
        db = get_database()
        if db is None:
            return None
        
        report = await db.reports.find_one({"_id": ObjectId(report_id)})
        if not report:
            return None
        
        report["id"] = str(report["_id"])
        del report["_id"]
        return Report(**report)

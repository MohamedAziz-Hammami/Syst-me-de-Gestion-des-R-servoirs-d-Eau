"""
Service de chatbot IA intelligent pour l'analyse des réservoirs
Conversationnel, contextuel et professionnel
"""
from typing import List, Dict, Any, Optional
from datetime import datetime
import re
from app.services.data_analysis_service import DataAnalysisService
from app.services.prediction_service import PredictionService
from app.database.mongodb import get_database
from bson import ObjectId


class AIChatbotService:
    """Service de chatbot IA avec compréhension du langage naturel"""
    
    # Patterns de reconnaissance d'intention améliorés
    INTENT_PATTERNS = {
        "status": [
            r"(quel|quels?|comment).*(état|status|situation)",
            r"(montre|affiche|donne).*(état|status|vue d'ensemble|overview)",
            r"status",
            r"état.*réservoir",
            r"comment.*réservoir",
            r"comment.*ça.*va",
            r"tout.*va.*bien",
            r"situation.*actuelle"
        ],
        "prediction": [
            r"(prédi|prévoi|anticip|futur)",
            r"(que va|qu'est-ce qui va|va-t-il).*(se passer|arriver)",
            r"dans.*jours?",
            r"prochains? jours?",
            r"tendance.*futur",
            r"va.*arriver",
            r"demain",
            r"semaine.*prochaine",
            r"mois.*prochain"
        ],
        "analysis": [
            r"analy[sz]e",
            r"tendance",
            r"consommation",
            r"pattern",
            r"statistique",
            r"utilisation",
            r"données",
            r"historique"
        ],
        "recommendation": [
            r"recommand",
            r"conseil",
            r"que faire",
            r"dois-je",
            r"faut-il.*remplir",
            r"action.*prendre",
            r"suggestion"
        ],
        "report": [
            r"rapport",
            r"génère.*rapport",
            r"créer.*rapport",
            r"document",
            r"export",
            r"pdf",
            r"télécharge"
        ],
        "identity": [
            r"qui.*es-tu",
            r"qui.*êtes-vous",
            r"c'est quoi.*ton.*nom",
            r"comment.*t'appelles",
            r"présente.*toi",
            r"qui.*tu.*es"
        ],
        "gratitude": [
            r"merci",
            r"thank",
            r"super",
            r"génial",
            r"parfait",
            r"excellent",
            r"bravo"
        ],
        "opinion": [
            r"que.*penses.*tu",
            r"ton.*avis",
            r"ton.*opinion",
            r"qu'en.*penses",
            r"aujourd'hui"
        ],
        "creative": [
            r"idée",
            r"amélioration",
            r"upgrade",
            r"optimis",
            r"innov",
            r"suggestion.*améliorer"
        ],
        "help": [
            r"aide",
            r"help",
            r"comment.*utiliser",
            r"que peux-tu",
            r"quelles.*questions",
            r"capacités",
            r"fonctionnalités"
        ],
        "greeting": [
            r"^(bonjour|salut|hello|hi|hey)",
            r"^(bonsoir|bonne journée)"
        ]
    }
    
    @staticmethod
    def _detect_intent(message: str) -> str:
        """Détecte l'intention de l'utilisateur"""
        message_lower = message.lower().strip()
        
        for intent, patterns in AIChatbotService.INTENT_PATTERNS.items():
            for pattern in patterns:
                if re.search(pattern, message_lower):
                    return intent
        
        return "general"
    
    @staticmethod
    def _extract_reservoir_id(message: str, context: Optional[Dict] = None) -> Optional[str]:
        """Extrait l'ID du réservoir du message ou du contexte"""
        # Chercher un ID dans le message
        id_match = re.search(r"[a-f0-9]{24}", message)
        if id_match:
            return id_match.group(0)
        
        # Utiliser le contexte si disponible
        if context and "reservoir_id" in context:
            return context["reservoir_id"]
        
        return None
    
    @staticmethod
    def _extract_days(message: str, default: int = 7) -> int:
        """Extrait le nombre de jours du message"""
        # Chercher des patterns comme "7 jours", "dans 3 jours", etc.
        day_match = re.search(r"(\d+)\s*(jour|day)", message.lower())
        if day_match:
            return int(day_match.group(1))
        
        return default
    
    @staticmethod
    async def process_message(message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Traite un message et génère une réponse intelligente"""
        try:
            intent = AIChatbotService._detect_intent(message)
            
            # Router vers le handler approprié
            if intent == "greeting":
                return await AIChatbotService._handle_greeting()
            elif intent == "help":
                return await AIChatbotService._handle_help()
            elif intent == "identity":
                return await AIChatbotService._handle_identity()
            elif intent == "gratitude":
                return await AIChatbotService._handle_gratitude()
            elif intent == "opinion":
                return await AIChatbotService._handle_opinion(message, context)
            elif intent == "creative":
                return await AIChatbotService._handle_creative(message, context)
            elif intent == "status":
                return await AIChatbotService._handle_status(message, context)
            elif intent == "prediction":
                return await AIChatbotService._handle_prediction(message, context)
            elif intent == "analysis":
                return await AIChatbotService._handle_analysis(message, context)
            elif intent == "recommendation":
                return await AIChatbotService._handle_recommendation(message, context)
            elif intent == "report":
                return await AIChatbotService._handle_report(message, context)
            else:
                return await AIChatbotService._handle_general(message, context)
        except Exception as e:
            # Log l'erreur et retourne une réponse gracieuse
            print(f"Erreur dans process_message: {str(e)}")
            import traceback
            traceback.print_exc()
            return {
                "response": f"❌ Désolé, une erreur s'est produite lors du traitement de votre message.\\n\\n"
                           f"Erreur: {str(e)}\\n\\n"
                           "Essayez de reformuler votre question ou tapez 'aide' pour voir ce que je peux faire.",
                "type": "error",
                "suggestions": [
                    "Aide",
                    "Quel est l'état de mes réservoirs ?",
                    "Bonjour"
                ]
            }
    
    @staticmethod
    async def _handle_greeting() -> Dict[str, Any]:
        """Gère les salutations"""
        return {
            "response": "👋 Bonjour ! Je suis votre assistant IA pour la gestion des réservoirs.\n\n"
                       "Je peux vous aider à :\n"
                       "• 📊 Analyser l'état de vos réservoirs\n"
                       "• 🔮 Prédire les niveaux futurs\n"
                       "• 📈 Identifier les tendances de consommation\n"
                       "• 💡 Fournir des recommandations\n\n"
                       "Que souhaitez-vous savoir ?",
            "type": "greeting",
            "suggestions": [
                "Quel est l'état de tous mes réservoirs ?",
                "Analyse les tendances de consommation",
                "Prédis les niveaux pour les 7 prochains jours",
                "Quelles sont tes recommandations ?"
            ]
        }
    
    @staticmethod
    async def _handle_help() -> Dict[str, Any]:
        """Fournit de l'aide"""
        return {
            "response": "🤖 **Guide d'utilisation**\n\n"
                       "Voici ce que je peux faire pour vous :\n\n"
                       "**📊 État et Surveillance**\n"
                       "• \"Quel est l'état de tous mes réservoirs ?\"\n"
                       "• \"Montre-moi le status du réservoir\"\n\n"
                       "**🔮 Prédictions**\n"
                       "• \"Prédis les niveaux pour les 7 prochains jours\"\n"
                       "• \"Que va-t-il se passer dans les prochains jours ?\"\n\n"
                       "**📈 Analyses**\n"
                       "• \"Analyse les tendances de consommation\"\n"
                       "• \"Quels sont les patterns d'utilisation ?\"\n\n"
                       "**💡 Recommandations**\n"
                       "• \"Dois-je remplir le réservoir ?\"\n"
                       "• \"Quelles sont tes recommandations ?\"\n\n"
                       "Posez-moi vos questions en langage naturel !",
            "type": "help",
            "suggestions": [
                "Quel est l'état de tous mes réservoirs ?",
                "Analyse les tendances",
                "Prédis les niveaux futurs"
            ]
        }
    
    @staticmethod
    async def _handle_identity() -> Dict[str, Any]:
        """Répond aux questions sur l'identité"""
        return {
            "response": "🌊 **Je suis AquaFlow AI** - Votre assistant intelligent spécialisé dans la gestion de l'eau !\\n\\n"
                       "Je suis une intelligence artificielle créée pour vous aider à optimiser la gestion de vos réservoirs d'eau. "
                       "Grâce au machine learning et à l'analyse de données, je peux :\\n\\n"
                       "💧 Surveiller vos systèmes hydriques en temps réel\\n"
                       "🔮 Prédire les niveaux futurs avec précision\\n"
                       "📊 Analyser les tendances de consommation\\n"
                       "📋 Générer des rapports professionnels\\n"
                       "💡 Vous conseiller sur les meilleures actions à prendre\\n\\n"
                       "Je suis là 24/7 pour vous assister dans la gestion optimale de vos ressources en eau ! 💙",
            "type": "identity",
            "suggestions": [
                "Que peux-tu faire exactement ?",
                "Comment vont mes réservoirs ?",
                "Génère un rapport",
                "Donne-moi des recommandations"
            ]
        }
    
    @staticmethod
    async def _handle_gratitude() -> Dict[str, Any]:
        """Répond aux remerciements"""
        responses = [
            "🌊 Avec plaisir ! Je suis toujours là pour vous aider à gérer vos ressources en eau de manière optimale. N'hésitez pas si vous avez d'autres questions ! 💙",
            "✨ De rien ! C'est un plaisir de vous assister. Votre satisfaction est ma priorité ! 💧",
            "💙 Ravi de pouvoir vous aider ! La gestion intelligente de l'eau, c'est ma passion ! 🌊",
            "🎯 Tout le plaisir est pour moi ! Je suis conçu pour faciliter votre travail. À votre service ! 💧"
        ]
        import random
        return {
            "response": random.choice(responses),
            "type": "gratitude",
            "suggestions": [
                "Analyse les tendances",
                "Prédis les niveaux futurs",
                "Génère un rapport",
                "Donne-moi des idées d'amélioration"
            ]
        }
    
    @staticmethod
    async def _handle_opinion(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Donne une opinion sur les réservoirs"""
        # Obtenir les données actuelles
        summary = await DataAnalysisService.get_all_reservoirs_summary()
        
        response = "🤔 **Mon analyse de la situation actuelle :**\\n\\n"
        
        if summary.get('critical_count', 0) > 0:
            response += "⚠️ Je constate que certains réservoirs nécessitent une attention immédiate. "
            response += "Je recommande vivement de vérifier les niveaux critiques et de planifier des actions correctives.\\n\\n"
        elif summary.get('warning_count', 0) > 0:
            response += "📊 La situation est globalement stable, mais quelques réservoirs méritent une surveillance accrue. "
            response += "Une approche proactive permettrait d'éviter des problèmes futurs.\\n\\n"
        else:
            response += "✅ Excellente nouvelle ! Tous vos réservoirs sont dans un état optimal. "
            response += "C'est le résultat d'une gestion efficace ! Continuez ainsi !\\n\\n"
        
        fill_pct = summary.get('overall_fill_percentage', 0)
        if fill_pct > 80:
            response += "💧 Avec un taux de remplissage de {:.1f}%, vos réserves sont confortables. ".format(fill_pct)
            response += "C'est une excellente position pour anticiper les variations de consommation.\\n"
        elif fill_pct > 50:
            response += "📈 Votre taux de remplissage de {:.1f}% est dans la moyenne. ".format(fill_pct)
            response += "Je suggère de surveiller les tendances pour maintenir cet équilibre.\\n"
        else:
            response += "⚡ Attention : taux de remplissage à {:.1f}%. ".format(fill_pct)
            response += "Je recommande de planifier un remplissage prochainement.\\n"
        
        return {
            "response": response,
            "type": "opinion",
            "data": {"summary": summary},
            "suggestions": [
                "Quelles sont tes recommandations ?",
                "Prédis les niveaux pour la semaine",
                "Génère un rapport détaillé",
                "Donne-moi des idées d'amélioration"
            ]
        }
    
    @staticmethod
    async def _handle_creative(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Propose des idées créatives d'amélioration"""
        return {
            "response": "💡 **Idées innovantes pour optimiser votre système :**\\n\\n"
                       "**🚀 Automatisation Intelligente**\\n"
                       "• Installer des vannes automatiques pilotées par IA\\n"
                       "• Système d'alerte SMS/Email pour les niveaux critiques\\n"
                       "• Remplissage automatique basé sur les prédictions\\n\\n"
                       "**📊 Analyse Avancée**\\n"
                       "• Dashboard en temps réel avec visualisations 3D\\n"
                       "• Comparaison avec des périodes historiques\\n"
                       "• Détection d'anomalies par deep learning\\n\\n"
                       "**🌱 Optimisation Écologique**\\n"
                       "• Récupération d'eau de pluie intelligente\\n"
                       "• Système de recyclage des eaux grises\\n"
                       "• Optimisation de la consommation par zone\\n\\n"
                       "**⚡ Performance**\\n"
                       "• Capteurs IoT pour monitoring ultra-précis\\n"
                       "• Prédictions météo intégrées\\n"
                       "• Optimisation des coûts énergétiques\\n\\n"
                       "**🎯 Maintenance Prédictive**\\n"
                       "• Détection précoce des fuites\\n"
                       "• Planification automatique de la maintenance\\n"
                       "• Analyse de la qualité de l'eau\\n\\n"
                       "Quelle idée vous intéresse le plus ? Je peux vous donner plus de détails ! 🌊",
            "type": "creative",
            "suggestions": [
                "Comment implémenter l'automatisation ?",
                "Parle-moi des capteurs IoT",
                "Comment détecter les fuites ?",
                "Génère un rapport d'analyse"
            ]
        }
    
    @staticmethod
    async def _handle_status(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Gère les demandes de status"""
        reservoir_id = AIChatbotService._extract_reservoir_id(message, context)
        
        if reservoir_id:
            # Status d'un réservoir spécifique
            db = get_database()
            if db is None:
                return {"response": "❌ Impossible de se connecter à la base de données.", "type": "error"}
            
            reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
            if not reservoir:
                return {"response": "❌ Réservoir non trouvé.", "type": "error"}
            
            from app.models.reservoir import Reservoir
            reservoir_obj = Reservoir(**{**reservoir, "id": str(reservoir["_id"])})
            
            health = await DataAnalysisService.get_reservoir_health(reservoir_obj)
            trends = await DataAnalysisService.get_consumption_trends(reservoir_id, days=7)
            
            # Construire la réponse
            status_emoji = {
                "healthy": "✅",
                "warning_low": "⚠️",
                "warning_high": "⚠️",
                "critical_low": "🚨",
                "critical_high": "🚨"
            }.get(health["status"], "ℹ️")
            
            response = f"{status_emoji} **État du Réservoir: {reservoir.get('nom', 'Sans nom')}**\n\n"
            response += f"**Niveau actuel:** {reservoir_obj.niveau_actuel:.2f}L ({health['niveau_pct']:.1f}%)\n"
            response += f"**Capacité:** {reservoir_obj.capacite_max:.2f}L\n"
            response += f"**Santé:** {health['message']} (Score: {health['health_score']}/100)\n\n"
            response += f"**📊 Tendances (7 derniers jours):**\n"
            response += f"• Tendance: {trends.get('trend', 'stable')}\n"
            response += f"• Consommation moyenne: {trends.get('average_consumption', 0):.2f}L/jour\n"
            response += f"• Total entrée: {trends.get('total_input', 0):.2f}L\n"
            response += f"• Total sortie: {trends.get('total_output', 0):.2f}L\n"
            
            return {
                "response": response,
                "type": "status",
                "data": {
                    "reservoir": reservoir_obj.model_dump(),
                    "health": health,
                    "trends": trends
                },
                "suggestions": [
                    "Prédis les niveaux futurs",
                    "Analyse les tendances",
                    "Recommandations pour ce réservoir"
                ]
            }
        else:
            # Status de tous les réservoirs
            summary = await DataAnalysisService.get_all_reservoirs_summary()
            
            response = "📊 **Vue d'ensemble de tous les réservoirs**\n\n"
            response += f"**Total:** {summary.get('total_reservoirs', 0)} réservoir(s)\n"
            response += f"• ✅ En bonne santé: {summary.get('healthy_count', 0)}\n"
            response += f"• ⚠️ Attention requise: {summary.get('warning_count', 0)}\n"
            response += f"• 🚨 Critique: {summary.get('critical_count', 0)}\n\n"
            response += f"**Capacité totale:** {summary.get('total_capacity', 0):,.0f}L\n"
            response += f"**Niveau total actuel:** {summary.get('total_current_level', 0):,.0f}L\n"
            response += f"**Taux de remplissage global:** {summary.get('overall_fill_percentage', 0):.1f}%\n"
            
            if summary.get('critical_count', 0) > 0:
                response += "\n⚠️ **Action requise:** Certains réservoirs nécessitent une attention immédiate !"
            
            return {
                "response": response,
                "type": "status",
                "data": {"summary": summary},
                "suggestions": [
                    "Analyse détaillée d'un réservoir",
                    "Prédictions pour tous les réservoirs",
                    "Recommandations générales"
                ]
            }
    
    @staticmethod
    async def _handle_prediction(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Gère les demandes de prédiction"""
        reservoir_id = AIChatbotService._extract_reservoir_id(message, context)
        days = AIChatbotService._extract_days(message, default=7)
        
        if not reservoir_id:
            # Obtenir le premier réservoir disponible
            db = get_database()
            if db is not None:
                reservoir = await db.reservoirs.find_one()
                if reservoir:
                    reservoir_id = str(reservoir["_id"])
        
        if not reservoir_id:
            return {
                "response": "❌ Aucun réservoir trouvé. Veuillez d'abord créer un réservoir.",
                "type": "error"
            }
        
        prediction = await PredictionService.predict_reservoir_level(reservoir_id, days_ahead=days)
        
        if "error" in prediction:
            return {
                "response": f"❌ {prediction.get('message', 'Erreur lors de la prédiction')}",
                "type": "error"
            }
        
        # Construire la réponse
        response = f"🔮 **Prédictions pour les {days} prochains jours**\n\n"
        response += f"**Niveau actuel:** {prediction.get('current_level', 0):.2f}L\n"
        response += f"**Tendance:** {prediction.get('trend', 'stable')}\n"
        response += f"**Confiance:** {prediction.get('confidence_score', 0):.1f}%\n\n"
        
        response += "**📈 Prévisions:**\n"
        for pred in prediction.get("predictions", [])[:5]:  # Limiter à 5 jours pour la lisibilité
            response += f"• Jour +{pred['day_offset']}: {pred['predicted_level']:.2f}L\n"
        
        if prediction.get("alerts"):
            response += "\n⚠️ **Alertes:**\n"
            for alert in prediction["alerts"]:
                response += f"• {alert['message']}\n"
        
        return {
            "response": response,
            "type": "prediction",
            "data": prediction,
            "suggestions": [
                "Recommandations basées sur ces prédictions",
                "Analyse des tendances",
                "État actuel du réservoir"
            ]
        }
    
    @staticmethod
    async def _handle_analysis(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Gère les demandes d'analyse"""
        reservoir_id = AIChatbotService._extract_reservoir_id(message, context)
        days = AIChatbotService._extract_days(message, default=7)
        
        if not reservoir_id:
            db = get_database()
            if db is not None:
                reservoir = await db.reservoirs.find_one()
                if reservoir:
                    reservoir_id = str(reservoir["_id"])
        
        if not reservoir_id:
            return {
                "response": "❌ Aucun réservoir trouvé pour l'analyse.",
                "type": "error"
            }
        
        # Analyser les tendances
        trends = await DataAnalysisService.get_consumption_trends(reservoir_id, days=days)
        anomalies = await DataAnalysisService.detect_anomalies(reservoir_id, days=days)
        peak_times = await DataAnalysisService.get_peak_usage_times(reservoir_id, days=30)
        
        response = f"📈 **Analyse détaillée ({days} derniers jours)**\n\n"
        
        response += "**Consommation:**\n"
        response += f"• Tendance: {trends.get('trend', 'stable')}\n"
        response += f"• Moyenne journalière: {trends.get('average_consumption', 0):.2f}L\n"
        response += f"• Total entrée: {trends.get('total_input', 0):.2f}L\n"
        response += f"• Total sortie: {trends.get('total_output', 0):.2f}L\n"
        response += f"• Variation nette: {trends.get('daily_average', 0):.2f}L/jour\n\n"
        
        if peak_times.get("peak_hours"):
            response += "**⏰ Heures de pointe:**\n"
            for peak in peak_times["peak_hours"][:3]:
                response += f"• {peak['hour']}h: {peak['usage']:.2f}L\n"
            response += "\n"
        
        if anomalies:
            response += f"**⚠️ Anomalies détectées:** {len(anomalies)}\n"
            for anomaly in anomalies[:3]:
                response += f"• {anomaly['type']}: {anomaly['value']:.2f}L\n"
        else:
            response += "✅ **Aucune anomalie détectée**\n"
        
        return {
            "response": response,
            "type": "analysis",
            "data": {
                "trends": trends,
                "anomalies": anomalies,
                "peak_times": peak_times
            },
            "suggestions": [
                "Prédis les niveaux futurs",
                "Recommandations",
                "État du réservoir"
            ]
        }
    
    @staticmethod
    async def _handle_recommendation(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Gère les demandes de recommandation"""
        reservoir_id = AIChatbotService._extract_reservoir_id(message, context)
        
        if not reservoir_id:
            db = get_database()
            if db is not None:
                reservoir = await db.reservoirs.find_one()
                if reservoir:
                    reservoir_id = str(reservoir["_id"])
        
        if not reservoir_id:
            return {
                "response": "❌ Aucun réservoir trouvé.",
                "type": "error"
            }
        
        recommendation = await PredictionService.get_refill_recommendation(reservoir_id)
        
        if "error" in recommendation:
            return {
                "response": f"❌ {recommendation.get('error')}",
                "type": "error"
            }
        
        urgency_emoji = {
            "high": "🚨",
            "medium": "⚠️",
            "low": "ℹ️",
            "none": "✅"
        }.get(recommendation.get("urgency", "none"), "ℹ️")
        
        response = f"{urgency_emoji} **Recommandations**\n\n"
        response += f"{recommendation.get('message', '')}\n\n"
        response += f"**Niveau actuel:** {recommendation.get('current_level_pct', 0):.1f}%\n"
        
        if recommendation.get("needs_refill"):
            response += f"**Remplissage nécessaire:** Oui\n"
            response += f"**Urgence:** {recommendation.get('urgency', 'unknown')}\n"
            if recommendation.get("days_until_critical"):
                response += f"**Jours avant niveau critique:** {recommendation['days_until_critical']}\n"
            response += f"**Quantité recommandée:** {recommendation.get('recommended_amount', 0):.2f}L\n"
        else:
            response += "✅ **Aucun remplissage nécessaire pour le moment**\n"
        
        return {
            "response": response,
            "type": "recommendation",
            "data": recommendation,
            "suggestions": [
                "Prédis les niveaux futurs",
                "Analyse les tendances",
                "État du réservoir"
            ]
        }
    
    @staticmethod
    async def _handle_report(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Gère les demandes de génération de rapport"""
        from app.services.report_service import ReportService
        
        reservoir_id = AIChatbotService._extract_reservoir_id(message, context)
        days = AIChatbotService._extract_days(message, default=7)
        
        # Déterminer le type de rapport
        message_lower = message.lower()
        
        try:
            if "analyse" in message_lower or "consommation" in message_lower:
                # Rapport d'analyse
                if not reservoir_id:
                    db = get_database()
                    if db is not None:
                        reservoir = await db.reservoirs.find_one()
                        if reservoir:
                            reservoir_id = str(reservoir["_id"])
                
                if not reservoir_id:
                    return {
                        "response": "❌ Aucun réservoir trouvé pour générer le rapport.",
                        "type": "error"
                    }
                
                report = await ReportService.generate_analysis_report(reservoir_id, days)
                
                response = f"📊 **Rapport d'Analyse Généré !**\\n\\n"
                response += f"**Titre:** {report.title}\\n"
                response += f"**ID:** {report.id}\\n\\n"
                response += f"✅ Le rapport a été généré et sauvegardé dans la base de données.\\n\\n"
                response += f"**Aperçu:**\\n{report.content[:300]}...\\n"
                
                return {
                    "response": response,
                    "type": "report",
                    "data": {"report": report.model_dump()},
                    "suggestions": [
                        "Voir tous les rapports",
                        "Générer un rapport de prédiction",
                        "État du réservoir"
                    ]
                }
            
            elif "prédiction" in message_lower or "prévision" in message_lower:
                # Rapport de prédiction
                if not reservoir_id:
                    db = get_database()
                    if db is not None:
                        reservoir = await db.reservoirs.find_one()
                        if reservoir:
                            reservoir_id = str(reservoir["_id"])
                
                if not reservoir_id:
                    return {
                        "response": "❌ Aucun réservoir trouvé pour générer le rapport.",
                        "type": "error"
                    }
                
                report = await ReportService.generate_prediction_report(reservoir_id, days)
                
                response = f"🔮 **Rapport de Prédiction Généré !**\\n\\n"
                response += f"**Titre:** {report.title}\\n"
                response += f"**ID:** {report.id}\\n\\n"
                response += f"✅ Le rapport a été généré et sauvegardé.\\n\\n"
                response += f"**Aperçu:**\\n{report.content[:300]}...\\n"
                
                return {
                    "response": response,
                    "type": "report",
                    "data": {"report": report.model_dump()},
                    "suggestions": [
                        "Voir tous les rapports",
                        "Générer un rapport d'analyse",
                        "Recommandations"
                    ]
                }
            
            else:
                # Rapport de vue d'ensemble par défaut
                report = await ReportService.generate_overview_report()
                
                response = f"🌊 **Rapport de Vue d'Ensemble Généré !**\\n\\n"
                response += f"**Titre:** {report.title}\\n"
                response += f"**ID:** {report.id}\\n\\n"
                response += f"✅ Le rapport global a été généré et sauvegardé.\\n\\n"
                response += f"**Aperçu:**\\n{report.content[:300]}...\\n"
                
                return {
                    "response": response,
                    "type": "report",
                    "data": {"report": report.model_dump()},
                    "suggestions": [
                        "Voir tous les rapports",
                        "Générer un rapport d'analyse",
                        "Générer un rapport de prédiction"
                    ]
                }
        
        except Exception as e:
            return {
                "response": f"❌ Erreur lors de la génération du rapport: {str(e)}",
                "type": "error"
            }
    
    @staticmethod
    async def _handle_general(message: str, context: Optional[Dict]) -> Dict[str, Any]:
        """Gère les questions générales"""
        return {
            "response": "🤔 Je n'ai pas bien compris votre question.\n\n"
                       "Je peux vous aider avec :\n"
                       "• L'état de vos réservoirs\n"
                       "• Les prédictions de niveaux\n"
                       "• L'analyse des tendances\n"
                       "• Des recommandations\n\n"
                       "Essayez de reformuler votre question ou tapez 'aide' pour plus d'informations.",
            "type": "general",
            "suggestions": [
                "Quel est l'état de mes réservoirs ?",
                "Prédis les niveaux futurs",
                "Analyse les tendances",
                "Aide"
            ]
        }
    
    @staticmethod
    async def get_suggested_questions() -> List[str]:
        """Retourne des questions suggérées"""
        return [
            "Quel est l'état de tous mes réservoirs ?",
            "Prédis les niveaux pour les 7 prochains jours",
            "Analyse les tendances de consommation",
            "Quelles sont tes recommandations ?",
            "Dois-je remplir le réservoir ?",
            "Montre-moi les heures de pointe d'utilisation",
            "Y a-t-il des anomalies dans les données ?",
            "Quel est le pattern de consommation hebdomadaire ?"
        ]

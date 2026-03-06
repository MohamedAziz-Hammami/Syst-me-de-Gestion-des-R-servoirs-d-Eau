"""
Service de gestion des événements
"""
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.models.reservoir import Evenement
from app.database.mongodb import get_database


class EvenementService:
    """Service pour gérer les événements dans MongoDB"""
    
    @staticmethod
    def _convert_objectid(doc: dict) -> dict:
        """Convertit ObjectId en string pour JSON"""
        if doc and "_id" in doc:
            doc["id"] = str(doc["_id"])
            del doc["_id"]
        # Convertir la date string en datetime si nécessaire
        if "date" in doc and isinstance(doc["date"], str):
            doc["date"] = datetime.fromisoformat(doc["date"].replace("Z", "+00:00"))
        elif "date" in doc and isinstance(doc["date"], dict):
            # Si c'est un objet datetime MongoDB
            doc["date"] = doc["date"]
        return doc
    
    @staticmethod
    async def create_evenement(evenement: Evenement) -> Evenement:
        """Crée un nouvel événement"""
        db = get_database()
        
        if db is None:
            return evenement
        
        evenement_dict = evenement.model_dump()
        if evenement_dict.get("date") is None:
            evenement_dict["date"] = datetime.now()
        
        result = await db.evenements.insert_one(evenement_dict)
        
        created = await db.evenements.find_one({"_id": result.inserted_id})
        created = EvenementService._convert_objectid(created)
        return Evenement(**created)
    
    @staticmethod
    async def create_evenements(evenements: List[Evenement]) -> List[Evenement]:
        """Crée plusieurs événements"""
        db = get_database()
        
        if db is None or not evenements:
            return evenements
        
        evenements_dict = []
        for event in evenements:
            event_dict = event.model_dump()
            if event_dict.get("date") is None:
                event_dict["date"] = datetime.now()
            evenements_dict.append(event_dict)
        
        await db.evenements.insert_many(evenements_dict)
        
        # Récupérer les événements créés
        created = await db.evenements.find({
            "reservoir_id": evenements[0].reservoir_id if evenements else None
        }).sort("date", -1).limit(len(evenements)).to_list(length=len(evenements))
        
        return [Evenement(**EvenementService._convert_objectid(e)) for e in created]
    
    @staticmethod
    async def get_evenements_by_reservoir(reservoir_id: str, limit: int = 100) -> List[Evenement]:
        """Récupère les événements d'un réservoir"""
        db = get_database()
        
        if db is None:
            return []
        
        evenements = await db.evenements.find(
            {"reservoir_id": reservoir_id}
        ).sort("date", -1).limit(limit).to_list(length=limit)
        
        return [Evenement(**EvenementService._convert_objectid(e)) for e in evenements]
    
    @staticmethod
    async def get_all_evenements(limit: int = 500) -> List[Evenement]:
        """Récupère tous les événements"""
        db = get_database()
        
        if db is None:
            return []
        
        evenements = await db.evenements.find().sort("date", -1).limit(limit).to_list(length=limit)
        return [Evenement(**EvenementService._convert_objectid(e)) for e in evenements]

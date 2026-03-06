"""
Service pour gérer les urgences techniques
"""
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from ..database.mongodb import get_database
from ..models.urgence_technique import (
    UrgenceTechniqueCreate,
    UrgenceTechniqueUpdate,
    UrgenceTechniqueResponse,
    UrgenceTechniqueStatistics
)


class UrgenceTechniqueService:
    """Service pour gérer les urgences techniques"""

    @staticmethod
    async def create_urgence(
        urgence_data: UrgenceTechniqueCreate,
        user_id: str,
        user_name: str,
        user_email: str
    ) -> UrgenceTechniqueResponse:
        """Créer une nouvelle urgence technique"""
        db = get_database()
        
        # Get reservoir name
        reservoir = await db.reservoirs.find_one({"_id": ObjectId(urgence_data.reservoir_id)})
        reservoir_name = reservoir.get("nom", "Inconnu") if reservoir else "Inconnu"
        
        # Create urgence document
        urgence_doc = {
            "user_id": user_id,
            "user_name": user_name,
            "user_email": user_email,
            "reservoir_id": urgence_data.reservoir_id,
            "reservoir_name": reservoir_name,
            "urgence_type": urgence_data.urgence_type,
            "titre": urgence_data.titre,
            "description": urgence_data.description,
            "status": "en_attente",  # Default status
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "resolved_at": None,
            "resolved_by": None
        }
        
        # Insert into database
        result = await db.urgencetechnique.insert_one(urgence_doc)
        urgence_doc["_id"] = result.inserted_id
        
        # Convert to response model
        return UrgenceTechniqueService._doc_to_response(urgence_doc)

    @staticmethod
    async def get_all_urgences(
        status: Optional[str] = None,
        urgence_type: Optional[str] = None,
        limit: int = 100
    ) -> List[UrgenceTechniqueResponse]:
        """Récupérer toutes les urgences techniques avec filtres optionnels"""
        db = get_database()
        
        # Build query
        query = {}
        if status:
            query["status"] = status
        if urgence_type:
            query["urgence_type"] = urgence_type
        
        # Fetch urgences, sorted by created_at descending
        cursor = db.urgencetechnique.find(query).sort("created_at", -1).limit(limit)
        urgences = await cursor.to_list(length=limit)
        
        return [UrgenceTechniqueService._doc_to_response(doc) for doc in urgences]

    @staticmethod
    async def get_urgences_by_user(user_id: str) -> List[UrgenceTechniqueResponse]:
        """Récupérer les urgences d'un utilisateur spécifique"""
        db = get_database()
        
        cursor = db.urgencetechnique.find({"user_id": user_id}).sort("created_at", -1)
        urgences = await cursor.to_list(length=None)
        
        return [UrgenceTechniqueService._doc_to_response(doc) for doc in urgences]

    @staticmethod
    async def get_urgences_by_reservoir(reservoir_id: str) -> List[UrgenceTechniqueResponse]:
        """Récupérer les urgences d'un réservoir spécifique"""
        db = get_database()
        
        cursor = db.urgencetechnique.find({"reservoir_id": reservoir_id}).sort("created_at", -1)
        urgences = await cursor.to_list(length=None)
        
        return [UrgenceTechniqueService._doc_to_response(doc) for doc in urgences]

    @staticmethod
    async def get_urgence_by_id(urgence_id: str) -> Optional[UrgenceTechniqueResponse]:
        """Récupérer une urgence par son ID"""
        db = get_database()
        
        urgence = await db.urgencetechnique.find_one({"_id": ObjectId(urgence_id)})
        
        if urgence:
            return UrgenceTechniqueService._doc_to_response(urgence)
        return None

    @staticmethod
    async def update_status(
        urgence_id: str,
        update_data: UrgenceTechniqueUpdate
    ) -> Optional[UrgenceTechniqueResponse]:
        """Mettre à jour le statut d'une urgence"""
        db = get_database()
        
        # Build update document
        update_doc = {
            "status": update_data.status,
            "updated_at": datetime.utcnow()
        }
        
        # If status is "resolu", set resolved_at and resolved_by
        if update_data.status == "resolu":
            update_doc["resolved_at"] = datetime.utcnow()
            if update_data.resolved_by:
                update_doc["resolved_by"] = update_data.resolved_by
        
        # Update in database
        result = await db.urgencetechnique.find_one_and_update(
            {"_id": ObjectId(urgence_id)},
            {"$set": update_doc},
            return_document=True
        )
        
        if result:
            return UrgenceTechniqueService._doc_to_response(result)
        return None

    @staticmethod
    async def get_statistics() -> UrgenceTechniqueStatistics:
        """Récupérer les statistiques des urgences techniques"""
        db = get_database()
        
        # Count by status
        total = await db.urgencetechnique.count_documents({})
        en_attente = await db.urgencetechnique.count_documents({"status": "en_attente"})
        en_cours = await db.urgencetechnique.count_documents({"status": "en_cours"})
        resolu = await db.urgencetechnique.count_documents({"status": "resolu"})
        
        # Count by urgence_type
        critique = await db.urgencetechnique.count_documents({"urgence_type": "critique"})
        haute = await db.urgencetechnique.count_documents({"urgence_type": "haute"})
        moyenne = await db.urgencetechnique.count_documents({"urgence_type": "moyenne"})
        basse = await db.urgencetechnique.count_documents({"urgence_type": "basse"})
        
        return UrgenceTechniqueStatistics(
            total=total,
            en_attente=en_attente,
            en_cours=en_cours,
            resolu=resolu,
            critique=critique,
            haute=haute,
            moyenne=moyenne,
            basse=basse
        )

    @staticmethod
    def _doc_to_response(doc: dict) -> UrgenceTechniqueResponse:
        """Convertir un document MongoDB en modèle de réponse"""
        return UrgenceTechniqueResponse(
            id=str(doc["_id"]),
            user_id=doc["user_id"],
            user_name=doc["user_name"],
            user_email=doc["user_email"],
            reservoir_id=doc["reservoir_id"],
            reservoir_name=doc["reservoir_name"],
            urgence_type=doc["urgence_type"],
            titre=doc["titre"],
            description=doc["description"],
            status=doc["status"],
            created_at=doc["created_at"],
            updated_at=doc["updated_at"],
            resolved_at=doc.get("resolved_at"),
            resolved_by=doc.get("resolved_by")
        )
    
    @staticmethod
    async def get_admin_employee_urgences(
        admin_id: str,
        employee_id: Optional[str] = None,
        status: Optional[str] = None,
        urgence_type: Optional[str] = None,
        limit: int = 100
    ) -> List[UrgenceTechniqueResponse]:
        """Get emergencies from admin's employees"""
        db = get_database()
        
        # Get all employees for this admin
        employees = await db.simpleemployees.find({"admin_id": admin_id}).to_list(length=None)
        employee_ids = [str(emp["_id"]) for emp in employees]
        
        # Build query
        query = {"user_id": {"$in": employee_ids}}
        
        if employee_id:
            query["user_id"] = employee_id
        
        if status:
            query["status"] = status
        
        if urgence_type:
            query["urgence_type"] = urgence_type
        
        # Fetch urgences
        cursor = db.urgencetechnique.find(query).sort("created_at", -1).limit(limit)
        urgences = await cursor.to_list(length=limit)
        
        return [UrgenceTechniqueService._doc_to_response(doc) for doc in urgences]
    
    @staticmethod
    async def get_unread_count(admin_id: str) -> int:
        """Get count of unread emergencies for admin's employees"""
        db = get_database()
        
        # Get all employees for this admin
        employees = await db.simpleemployees.find({"admin_id": admin_id}).to_list(length=None)
        employee_ids = [str(emp["_id"]) for emp in employees]
        
        # Count unread emergencies (status = en_attente)
        count = await db.urgencetechnique.count_documents({
            "user_id": {"$in": employee_ids},
            "status": "en_attente"
        })
        
        return count

"""
Service de gestion des réservoirs
"""
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.models.reservoir import Reservoir, ReservoirCreate, Evenement, EvenementType
from app.database.mongodb import get_database


class ReservoirService:
    """Service pour gérer les réservoirs dans MongoDB"""
    
    @staticmethod
    def _convert_objectid(doc: dict) -> dict:
        """Convertit ObjectId en string pour JSON"""
        if doc and "_id" in doc:
            doc["id"] = str(doc["_id"])
            del doc["_id"]
        return doc
    
    @staticmethod
    async def create_reservoir(reservoir_data: ReservoirCreate, nom: str = "Réservoir Principal") -> Reservoir:
        """Crée un nouveau réservoir"""
        db = get_database()
        
        if db is None:
            raise ConnectionError("MongoDB n'est pas disponible. Veuillez démarrer MongoDB.")
        
        # Validation des seuils
        if reservoir_data.seuil_min >= reservoir_data.seuil_max:
            raise ValueError("Le seuil minimum doit être inférieur au seuil maximum")
        if reservoir_data.seuil_max > reservoir_data.capacite_max:
            raise ValueError("Le seuil maximum ne peut pas dépasser la capacité maximale")
        if reservoir_data.niveau_actuel > reservoir_data.capacite_max:
            raise ValueError("Le niveau actuel ne peut pas dépasser la capacité maximale")
        
        reservoir_dict = reservoir_data.model_dump()
        reservoir_dict["nom"] = nom
        reservoir_dict["date_creation"] = datetime.now()
        
        result = await db.reservoirs.insert_one(reservoir_dict)
        
        # Créer événement de début
        evenement = Evenement(
            reservoir_id=str(result.inserted_id),
            type=EvenementType.SIMULATION_DEBUT,
            date=datetime.now(),
            niveau_avant=0.0,
            niveau_apres=reservoir_data.niveau_actuel,
            volume_change=0.0,
            message=f"Simulation démarrée - Réservoir initialisé à {reservoir_data.niveau_actuel:.2f}L"
        )
        
        await db.evenements.insert_one(evenement.model_dump())
        
        # Récupérer le réservoir créé
        created = await db.reservoirs.find_one({"_id": result.inserted_id})
        created = ReservoirService._convert_objectid(created)
        return Reservoir(**created)
    
    @staticmethod
    async def get_reservoir(reservoir_id: str) -> Optional[Reservoir]:
        """Récupère un réservoir par son ID"""
        db = get_database()
        
        if db is None:
            return None
        
        if not ObjectId.is_valid(reservoir_id):
            return None
        
        reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
        if not reservoir:
            return None
        
        reservoir = ReservoirService._convert_objectid(reservoir)
        return Reservoir(**reservoir)
    
    @staticmethod
    async def get_all_reservoirs() -> List[Reservoir]:
        """Récupère tous les réservoirs"""
        db = get_database()
        
        if db is None:
            return []
        
        reservoirs = await db.reservoirs.find().to_list(length=100)
        return [Reservoir(**ReservoirService._convert_objectid(r)) for r in reservoirs]
    
    @staticmethod
    async def get_reservoirs_by_admin(admin_id: str) -> List[Reservoir]:
        """Récupère tous les réservoirs d'un administrateur"""
        db = get_database()
        
        if db is None:
            return []
        
        reservoirs = await db.reservoirs.find({"admin_id": admin_id}).to_list(length=100)
        return [Reservoir(**ReservoirService._convert_objectid(r)) for r in reservoirs]
    
    @staticmethod
    async def update_reservoir(reservoir_id: str, reservoir: Reservoir) -> Optional[Reservoir]:
        """Met à jour un réservoir"""
        db = get_database()
        
        if db is None:
            return None
        
        if not ObjectId.is_valid(reservoir_id):
            return None
        
        update_data = reservoir.model_dump(exclude={"id", "date_creation"})
        update_data = {k: v for k, v in update_data.items() if v is not None}
        
        result = await db.reservoirs.update_one(
            {"_id": ObjectId(reservoir_id)},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            return None
        
        # Check for critical levels and send alerts
        try:
            from ..services.alert_service import alert_service
            current_level_percentage = (reservoir.niveau_actuel / reservoir.capacite_max) * 100
            
            print(f"\n{'='*60}")
            print(f"[RESERVOIR UPDATE] {reservoir.nom}")
            print(f"[RESERVOIR UPDATE] Level: {current_level_percentage:.1f}%")
            print(f"{'='*60}\n")
            
            await alert_service.check_and_alert(
                reservoir_id=reservoir_id,
                reservoir_name=reservoir.nom,
                current_level_percentage=current_level_percentage
            )
        except Exception as e:
            print(f"[ALERT ERROR] Failed in update_reservoir: {e}")
            import traceback
            traceback.print_exc()
        
        return await ReservoirService.get_reservoir(reservoir_id)
    
    @staticmethod
    async def delete_reservoir(reservoir_id: str) -> bool:
        """Supprime un réservoir et ses événements"""
        db = get_database()
        
        if db is None:
            return False
        
        if not ObjectId.is_valid(reservoir_id):
            return False
        
        # Supprimer les événements associés
        await db.evenements.delete_many({"reservoir_id": reservoir_id})
        
        # Supprimer le réservoir
        result = await db.reservoirs.delete_one({"_id": ObjectId(reservoir_id)})
        return result.deleted_count > 0

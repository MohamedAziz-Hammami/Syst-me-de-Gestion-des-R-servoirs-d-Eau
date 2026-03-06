"""
Configuration et connexion MongoDB
"""
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import ConnectionFailure
import os
from typing import Optional


class MongoDB:
    client: Optional[AsyncIOMotorClient] = None
    database = None


mongodb = MongoDB()


async def connect_to_mongo():
    """Établit la connexion à MongoDB et initialise les collections"""
    mongodb_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    database_name = os.getenv("DATABASE_NAME", "reservoir_db")
    
    try:
        mongodb.client = AsyncIOMotorClient(mongodb_url, serverSelectionTimeoutMS=5000)
        # Test de connexion
        await mongodb.client.admin.command('ping')
        mongodb.database = mongodb.client[database_name]
        print(f"✅ Connecté à MongoDB: {database_name}")
        
        # Initialiser les collections avec index
        await _initialize_collections(mongodb.database)
        
    except Exception as e:
        print(f"⚠️  MongoDB non disponible: {e}")
        print("⚠️  L'application continuera sans MongoDB (mode développement)")
        print("⚠️  Pour activer MongoDB, assurez-vous qu'il est démarré")
        # Ne pas lever d'erreur, continuer sans MongoDB en mode dev
        mongodb.database = None


async def _initialize_collections(db):
    """Initialise les collections avec leurs index"""
    if db is None:
        return
    
    try:
        # Collection users - Index unique sur email
        try:
            await db.users.create_index("email", unique=True)
            print("✅ Index créé pour la collection users (email unique)")
        except Exception:
            pass  # Index existe déjà
        
        try:
            await db.users.create_index("date_creation")
            print("✅ Index créé pour la collection users (date_creation)")
        except Exception:
            pass
        
        # Collection reservoirs - Index sur date_creation
        try:
            await db.reservoirs.create_index("date_creation")
            print("✅ Index créé pour la collection reservoirs")
        except Exception:
            pass
        
        # Collection evenements - Index sur reservoir_id et date
        try:
            await db.evenements.create_index("reservoir_id")
            await db.evenements.create_index("date")
            await db.evenements.create_index([("reservoir_id", 1), ("date", -1)])
            print("✅ Index créés pour la collection evenements")
        except Exception:
            pass
        
    except Exception as e:
        print(f"⚠️  Erreur lors de l'initialisation des index: {e}")


async def close_mongo_connection():
    """Ferme la connexion à MongoDB"""
    if mongodb.client:
        mongodb.client.close()
        print("✅ Connexion MongoDB fermée")


def get_database():
    """Retourne l'instance de la base de données"""
    return mongodb.database

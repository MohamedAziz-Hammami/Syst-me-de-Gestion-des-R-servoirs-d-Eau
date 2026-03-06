"""
Service d'authentification
"""
from typing import Optional
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi import HTTPException, status
from bson import ObjectId
from app.models.user import User, UserCreate, hash_password, verify_password
from app.database.mongodb import get_database

SECRET_KEY = "your-secret-key-change-in-production"  # À changer en production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 jours


class AuthService:
    """Service pour gérer l'authentification"""
    
    @staticmethod
    def _convert_objectid(doc: dict) -> dict:
        """Convertit ObjectId en string"""
        if doc and "_id" in doc:
            doc["id"] = str(doc["_id"])
            del doc["_id"]
        return doc
    
    @staticmethod
    async def _ensure_indexes(db):
        """Crée les index nécessaires pour la collection users"""
        try:
            # Index unique sur l'email pour éviter les doublons
            await db.users.create_index("email", unique=True)
            # Index sur date_creation pour les recherches rapides
            await db.users.create_index("date_creation")
            print("✅ Index créés pour la collection users")
        except Exception as e:
            print(f"⚠️  Erreur lors de la création des index: {e}")
    
    @staticmethod
    async def create_user(user_data: UserCreate) -> User:
        """Crée un nouvel utilisateur dans MongoDB"""
        db = get_database()
        if db is None:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="MongoDB n'est pas disponible. Veuillez démarrer MongoDB."
            )
        
        try:
            # S'assurer que les index existent
            await AuthService._ensure_indexes(db)
            
            # Vérifier si l'email existe déjà
            existing = await db.users.find_one({"email": user_data.email})
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cet email est déjà utilisé"
                )
            
            # Créer l'utilisateur
            user_dict = user_data.model_dump(exclude={"password"})
            user_dict["password_hash"] = hash_password(user_data.password)
            user_dict["date_creation"] = datetime.now()
            
            # Insérer dans la collection users (créée automatiquement si elle n'existe pas)
            result = await db.users.insert_one(user_dict)
            
            if not result.inserted_id:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Erreur lors de la création de l'utilisateur"
                )
            
            # Récupérer l'utilisateur créé
            created = await db.users.find_one({"_id": result.inserted_id})
            if not created:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Utilisateur créé mais introuvable"
                )
            
            created = AuthService._convert_objectid(created)
            created.pop("password_hash", None)  # Ne pas retourner le hash
            
            print(f"✅ Utilisateur créé avec succès: {user_data.email}")
            return User(**created)
            
        except HTTPException:
            raise
        except Exception as e:
            print(f"❌ Erreur lors de la création de l'utilisateur: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Erreur lors de la création du compte: {str(e)}"
            )
    
    @staticmethod
    async def authenticate_user(email: str, password: str) -> Optional[User]:
        """Authentifie un utilisateur"""
        db = get_database()
        if db is None:
            return None
        
        try:
            user = await db.users.find_one({"email": email})
            if not user:
                return None
            
            password_hash = user.get("password_hash")
            if not password_hash or not verify_password(password, password_hash):
                return None
            
            user = AuthService._convert_objectid(user)
            user.pop("password_hash", None)
            
            return User(**user)
        except Exception as e:
            print(f"❌ Erreur lors de l'authentification: {e}")
            return None
    
    @staticmethod
    def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
        """Crée un token JWT"""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    async def get_user_by_id(user_id: str) -> Optional[User]:
        """Récupère un utilisateur par son ID"""
        db = get_database()
        if db is None:
            return None
        
        if not ObjectId.is_valid(user_id):
            return None
        
        try:
            user = await db.users.find_one({"_id": ObjectId(user_id)})
            if not user:
                return None
            
            user = AuthService._convert_objectid(user)
            user.pop("password_hash", None)
            
            return User(**user)
        except Exception as e:
            print(f"❌ Erreur lors de la récupération de l'utilisateur: {e}")
            return None

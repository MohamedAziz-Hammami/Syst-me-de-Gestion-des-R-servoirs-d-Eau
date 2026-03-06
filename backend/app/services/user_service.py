"""
Service for managing users
"""
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Optional
from datetime import datetime
import secrets
import string
from ..models.user import User, UserCreate, UserUpdate, UserResponse, hash_password
from bson import ObjectId


class UserService:
    """Service for user CRUD operations"""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db.users if db is not None else None
    
    async def create_user(self, user_data: UserCreate) -> UserResponse:
        """Create a new user"""
        if self.db is None:
            raise Exception("Database not available")
        # Hash the password
        password_hash = hash_password(user_data.password)
        
        # Create user document
        user_dict = {
            "nom": user_data.nom,
            "email": user_data.email,
            "role": user_data.role,
            "password_hash": password_hash,
            "created_at": datetime.now(),
            "updated_at": datetime.now(),
            "is_active": True
        }
        
        # Insert into database
        result = await self.collection.insert_one(user_dict)
        user_dict["_id"] = result.inserted_id
        
        return self._to_response(user_dict)
    
    async def get_all_users(self) -> List[UserResponse]:
        """Get all users"""
        if self.db is None:
            return []
        cursor = self.collection.find({})
        users = await cursor.to_list(length=None)
        return [self._to_response(user) for user in users]
    
    async def get_user_by_id(self, user_id: str) -> Optional[UserResponse]:
        """Get user by ID"""
        if self.db is None:
            return None
        user = await self.collection.find_one({"_id": ObjectId(user_id)})
        if user:
            return self._to_response(user)
        return None
    
    async def get_user_by_email(self, email: str) -> Optional[dict]:
        """Get user by email (returns full user with password hash)"""
        if self.db is None:
            return None
        return await self.collection.find_one({"email": email})
    
    async def update_user(self, user_id: str, user_data: UserUpdate) -> Optional[UserResponse]:
        """Update a user"""
        if self.db is None:
            return None
        update_dict = {}
        
        if user_data.nom is not None:
            update_dict["nom"] = user_data.nom
        if user_data.email is not None:
            update_dict["email"] = user_data.email
        if user_data.role is not None:
            update_dict["role"] = user_data.role
        if user_data.password is not None:
            update_dict["password_hash"] = hash_password(user_data.password)
        if user_data.is_active is not None:
            update_dict["is_active"] = user_data.is_active
        
        if update_dict:
            update_dict["updated_at"] = datetime.now()
            
            result = await self.collection.find_one_and_update(
                {"_id": ObjectId(user_id)},
                {"$set": update_dict},
                return_document=True
            )
            
            if result:
                return self._to_response(result)
        
        return None
    
    async def delete_user(self, user_id: str) -> bool:
        """Delete a user"""
        if self.db is None:
            return False
        result = await self.collection.delete_one({"_id": ObjectId(user_id)})
        return result.deleted_count > 0
    
    @staticmethod
    def generate_password(length: int = 12) -> str:
        """Generate a random secure password"""
        # Include uppercase, lowercase, digits, and special characters
        characters = string.ascii_letters + string.digits + "!@#$%^&*"
        password = ''.join(secrets.choice(characters) for _ in range(length))
        return password
    
    def _to_response(self, user_dict: dict) -> UserResponse:
        """Convert database document to UserResponse"""
        # Handle both old schema (first_name/last_name) and new schema (nom)
        if "nom" in user_dict:
            nom = user_dict["nom"]
        elif "first_name" in user_dict and "last_name" in user_dict:
            nom = f"{user_dict['first_name']} {user_dict['last_name']}"
        else:
            nom = user_dict.get("email", "Unknown").split("@")[0]
        
        return UserResponse(
            id=str(user_dict["_id"]),
            nom=nom,
            email=user_dict["email"],
            role=user_dict.get("role", "user"),
            created_at=user_dict.get("created_at", user_dict.get("date_creation", datetime.now())),
            updated_at=user_dict.get("updated_at", user_dict.get("date_creation", datetime.now())),
            is_active=user_dict.get("is_active", True)
        )

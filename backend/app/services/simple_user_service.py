"""
Service for managing simple users (admin-scoped)
"""
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Optional
from datetime import datetime
import secrets
import string
from ..models.simple_user import SimpleUserCreate, SimpleUserUpdate, SimpleUserResponse
from ..models.user import hash_password
from bson import ObjectId


class SimpleUserService:
    """Service for simple user CRUD operations"""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db.simpleemployees if db is not None else None
    
    async def create_user(self, user_data: SimpleUserCreate) -> SimpleUserResponse:
        """Create a new simple user"""
        if self.db is None:
            raise Exception("Database not available")
        
        # Hash the password
        password_hash = hash_password(user_data.password)
        
        # Create user document
        user_dict = {
            "nom": user_data.nom,
            "email": user_data.email,
            "password_hash": password_hash,
            "admin_id": user_data.admin_id,
            "created_at": datetime.now(),
            "updated_at": datetime.now(),
            "is_active": True
        }
        
        # Insert into database
        result = await self.collection.insert_one(user_dict)
        user_dict["_id"] = result.inserted_id
        
        return self._to_response(user_dict)
    
    async def get_users_by_admin(self, admin_id: str) -> List[SimpleUserResponse]:
        """Get all users created by a specific admin"""
        if self.db is None:
            return []
        cursor = self.collection.find({"admin_id": admin_id})
        users = await cursor.to_list(length=None)
        return [self._to_response(user) for user in users]
    
    async def get_user_by_id(self, user_id: str, admin_id: str) -> Optional[SimpleUserResponse]:
        """Get user by ID (only if belongs to admin)"""
        if self.db is None:
            return None
        user = await self.collection.find_one({"_id": ObjectId(user_id), "admin_id": admin_id})
        if user:
            return self._to_response(user)
        return None
    
    async def get_user_by_email(self, email: str):
        """Get user by email (for login)"""
        if self.db is None:
            return None
        user = await self.collection.find_one({"email": email})
        if user:
            # Return a simple namespace object with all user fields
            from types import SimpleNamespace
            user["id"] = str(user["_id"])
            return SimpleNamespace(**user)
        return None
    
    async def update_user(self, user_id: str, admin_id: str, user_data: SimpleUserUpdate) -> Optional[SimpleUserResponse]:
        """Update a user (only if belongs to admin)"""
        if self.db is None:
            return None
        
        update_dict = {}
        
        if user_data.nom is not None:
            update_dict["nom"] = user_data.nom
        if user_data.email is not None:
            update_dict["email"] = user_data.email
        if user_data.password is not None:
            update_dict["password_hash"] = hash_password(user_data.password)
        
        if update_dict:
            update_dict["updated_at"] = datetime.now()
            
            result = await self.collection.find_one_and_update(
                {"_id": ObjectId(user_id), "admin_id": admin_id},
                {"$set": update_dict},
                return_document=True
            )
            
            if result:
                return self._to_response(result)
        
        return None
    
    async def delete_user(self, user_id: str, admin_id: str) -> bool:
        """Delete a user (only if belongs to admin)"""
        if self.db is None:
            return False
        result = await self.collection.delete_one({"_id": ObjectId(user_id), "admin_id": admin_id})
        return result.deleted_count > 0
    
    @staticmethod
    async def get_employee_by_id(user_id: str):
        """Get employee by ID (static method for authentication)"""
        from ..database.mongodb import get_database
        from ..models.user import User
        
        # Validate that user_id is a valid ObjectId format (24 hex chars)
        # If it's not (e.g., it's an email from old token), return None early
        if not user_id or len(user_id) != 24:
            print(f"[AUTH ERROR] Invalid ObjectId format: '{user_id}' - User needs to logout and login again to get a new token")
            return None
        
        db = get_database()
        if db is None:
            return None
        
        try:
            employee = await db.simpleemployees.find_one({"_id": ObjectId(user_id)})
            if employee:
                # Convert to User model for compatibility
                # Map employee fields: nom→last_name, prenom→first_name
                return User(
                    id=str(employee["_id"]),
                    email=employee["email"],
                    first_name=employee.get("prenom", ""),  # prenom → first_name
                    last_name=employee.get("nom", "")       # nom → last_name
                )
        except Exception as e:
            print(f"[ERROR] Failed to get employee by ID: {e}")
            return None
        
        return None
    
    @staticmethod
    def generate_password(length: int = 12) -> str:
        """Generate a random secure password"""
        characters = string.ascii_letters + string.digits + "!@#$%^&*"
        password = ''.join(secrets.choice(characters) for _ in range(length))
        return password
    
    def _to_response(self, user_dict: dict) -> SimpleUserResponse:
        """Convert database document to SimpleUserResponse"""
        return SimpleUserResponse(
            id=str(user_dict["_id"]),
            nom=user_dict["nom"],
            email=user_dict["email"],
            admin_id=user_dict["admin_id"],
            created_at=user_dict["created_at"],
            updated_at=user_dict["updated_at"],
            is_active=user_dict.get("is_active", True)
        )

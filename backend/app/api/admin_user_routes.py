"""
API routes for admin user management
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ..services.user_service import UserService
from ..database.mongodb import get_database
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(prefix="/admin/users", tags=["admin-users"])


class AdminUserCreate(BaseModel):
    """Schema for creating a user by admin"""
    nom: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    role: str = Field(default="user")
    password: str = Field(..., min_length=8)


class AdminUserUpdate(BaseModel):
    """Schema for updating a user by admin"""
    nom: str | None = None
    email: EmailStr | None = None
    role: str | None = None
    password: str | None = None
    is_active: bool | None = None


class AdminUserResponse(BaseModel):
    """Schema for user response"""
    id: str
    nom: str
    email: str
    role: str
    created_at: str
    updated_at: str
    is_active: bool


def get_user_service(db: AsyncIOMotorDatabase = Depends(get_database)) -> UserService:
    """Dependency to get user service"""
    return UserService(db)


@router.post("", status_code=201)
async def create_user(
    user_data: AdminUserCreate,
    service: UserService = Depends(get_user_service)
):
    """Create a new user"""
    try:
        # Check if email already exists
        existing_user = await service.get_user_by_email(user_data.email)
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Import UserCreate from models
        from ..models.user import UserCreate
        user_create = UserCreate(
            nom=user_data.nom,
            email=user_data.email,
            role=user_data.role,
            password=user_data.password
        )
        
        user = await service.create_user(user_create)
        return {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "is_active": user.is_active
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("")
async def get_all_users(service: UserService = Depends(get_user_service)):
    """Get all users"""
    try:
        users = await service.get_all_users()
        return [{
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "is_active": user.is_active
        } for user in users]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{user_id}")
async def get_user(
    user_id: str,
    service: UserService = Depends(get_user_service)
):
    """Get a user by ID"""
    try:
        user = await service.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "is_active": user.is_active
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{user_id}")
async def update_user(
    user_id: str,
    user_data: AdminUserUpdate,
    service: UserService = Depends(get_user_service)
):
    """Update a user"""
    try:
        from ..models.user import UserUpdate
        user_update = UserUpdate(
            nom=user_data.nom,
            email=user_data.email,
            role=user_data.role,
            password=user_data.password,
            is_active=user_data.is_active
        )
        
        user = await service.update_user(user_id, user_update)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "is_active": user.is_active
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    service: UserService = Depends(get_user_service)
):
    """Delete a user"""
    try:
        success = await service.delete_user(user_id)
        if not success:
            raise HTTPException(status_code=404, detail="User not found")
        return {"message": "User deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-password")
async def generate_password(length: int = 12):
    """Generate a random secure password"""
    try:
        password = UserService.generate_password(length)
        return {"password": password}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

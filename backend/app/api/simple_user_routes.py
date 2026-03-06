"""
API routes for simple user management (admin-scoped)
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ..services.simple_user_service import SimpleUserService
from ..database.mongodb import get_database
from ..api.auth_routes import get_current_user
from ..models.user import User
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(prefix="/employees", tags=["employees"])


class SimpleUserCreateRequest(BaseModel):
    """Request schema for creating a simple user"""
    nom: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)


class SimpleUserUpdateRequest(BaseModel):
    """Request schema for updating a simple user"""
    nom: str | None = None
    email: EmailStr | None = None
    password: str | None = None


def get_simple_user_service(db: AsyncIOMotorDatabase = Depends(get_database)) -> SimpleUserService:
    """Dependency to get simple user service"""
    return SimpleUserService(db)


@router.post("", status_code=201)
async def create_user(
    user_data: SimpleUserCreateRequest,
    current_user: User = Depends(get_current_user),
    service: SimpleUserService = Depends(get_simple_user_service)
):
    """Create a new simple user"""
    try:
        from ..models.simple_user import SimpleUserCreate
        user_create = SimpleUserCreate(
            nom=user_data.nom,
            email=user_data.email,
            password=user_data.password,
            admin_id=current_user.id  # Use current logged-in user's ID
        )
        
        user = await service.create_user(user_create)
        return {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "admin_id": user.admin_id,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "is_active": user.is_active
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("")
async def get_my_users(
    current_user: User = Depends(get_current_user),
    service: SimpleUserService = Depends(get_simple_user_service)
):
    """Get all users created by current admin"""
    try:
        users = await service.get_users_by_admin(current_user.id)
        return [{
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "admin_id": user.admin_id,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "is_active": user.is_active
        } for user in users]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{user_id}")
async def get_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
    service: SimpleUserService = Depends(get_simple_user_service)
):
    """Get a user by ID (only if belongs to current admin)"""
    try:
        user = await service.get_user_by_id(user_id, current_user.id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "admin_id": user.admin_id,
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
    user_data: SimpleUserUpdateRequest,
    current_user: User = Depends(get_current_user),
    service: SimpleUserService = Depends(get_simple_user_service)
):
    """Update a user (only if belongs to current admin)"""
    try:
        from ..models.simple_user import SimpleUserUpdate
        user_update = SimpleUserUpdate(
            nom=user_data.nom,
            email=user_data.email,
            password=user_data.password
        )
        
        user = await service.update_user(user_id, current_user.id, user_update)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "id": user.id,
            "nom": user.nom,
            "email": user.email,
            "admin_id": user.admin_id,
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
    current_user: User = Depends(get_current_user),
    service: SimpleUserService = Depends(get_simple_user_service)
):
    """Delete a user (only if belongs to current admin)"""
    try:
        success = await service.delete_user(user_id, current_user.id)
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
        password = SimpleUserService.generate_password(length)
        return {"password": password}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class EmployeeLoginRequest(BaseModel):
    """Request schema for employee login"""
    email: EmailStr
    password: str


@router.post("/login")
async def employee_login(
    login_data: EmployeeLoginRequest,
    service: SimpleUserService = Depends(get_simple_user_service)
):
    """Employee login endpoint"""
    try:
        from ..services.auth_service import AuthService
        from ..models.user import verify_password
        
        print(f"[DEBUG] Employee login attempt for email: {login_data.email}")
        
        # Get employee by email
        employee = await service.get_user_by_email(login_data.email)
        if not employee:
            print(f"[DEBUG] No employee found with email: {login_data.email}")
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        print(f"[DEBUG] Employee found: {employee.nom}, checking password...")
        
        # Verify password
        if not verify_password(login_data.password, employee.password_hash):
            print(f"[DEBUG] Password verification failed")
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        print(f"[DEBUG] Password verified successfully")
        
        # Check if active
        if not employee.is_active:
            print(f"[DEBUG] Employee account is inactive")
            raise HTTPException(status_code=403, detail="Account is inactive")
        
        # Create access token with employee data
        access_token = AuthService.create_access_token(data={
            "sub": employee.id,  # Use ID instead of email for authentication
            "email": employee.email,
            "admin_id": employee.admin_id,
            "user_type": "employee"
        })
        
        print(f"[DEBUG] Login successful for employee: {employee.nom}")
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": employee.id,
                "nom": employee.nom,
                "email": employee.email,
                "admin_id": employee.admin_id,
                "user_type": "employee"
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] Employee login error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


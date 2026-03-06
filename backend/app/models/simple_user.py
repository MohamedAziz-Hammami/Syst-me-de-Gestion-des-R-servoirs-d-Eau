"""
Simple User model for admin-scoped user management
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class SimpleUserCreate(BaseModel):
    """Schema for creating a simple user"""
    nom: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)
    admin_id: str  # ID of the admin who created this user


class SimpleUserUpdate(BaseModel):
    """Schema for updating a simple user"""
    nom: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(None, min_length=8)


class SimpleUserResponse(BaseModel):
    """Schema for simple user response (without password)"""
    id: str
    nom: str
    email: str
    admin_id: str
    created_at: datetime
    updated_at: datetime
    is_active: bool

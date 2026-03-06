"""
Modèles pour l'authentification utilisateur et gestion des utilisateurs
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
import bcrypt


class UserBase(BaseModel):
    """Modèle de base pour un utilisateur"""
    email: EmailStr
    first_name: str
    last_name: str


class UserCreate(BaseModel):
    """Modèle pour créer un utilisateur (admin account for login)"""
    email: EmailStr
    first_name: str = Field(..., min_length=2, max_length=100)
    last_name: str = Field(..., min_length=2, max_length=100)
    password: str = Field(..., min_length=6)


class UserUpdate(BaseModel):
    """Modèle pour mettre à jour un utilisateur"""
    nom: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8)
    is_active: Optional[bool] = None


class UserResponse(BaseModel):
    """Modèle de réponse utilisateur (sans mot de passe)"""
    id: str
    nom: str
    email: str
    role: str
    created_at: datetime
    updated_at: datetime
    is_active: bool


class UserLogin(BaseModel):
    """Modèle pour la connexion"""
    email: EmailStr
    password: str


class User(UserBase):
    """Modèle complet d'un utilisateur"""
    id: Optional[str] = None
    date_creation: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """Modèle pour le token d'authentification"""
    access_token: str
    token_type: str = "bearer"


def hash_password(password: str) -> str:
    """Hash un mot de passe avec bcrypt"""
    # Générer un salt et hasher le mot de passe
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Vérifie un mot de passe avec bcrypt"""
    try:
        # Vérifier le mot de passe
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

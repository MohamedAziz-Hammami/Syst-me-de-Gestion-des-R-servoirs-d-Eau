"""
User Event Model for tracking employee actions
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class UserEvent(BaseModel):
    """Model for user events"""
    id: Optional[str] = Field(None, alias="_id")
    user_id: str = Field(..., description="ID of the employee who performed the action")
    user_name: Optional[str] = Field(None, description="Name of the employee")
    user_email: Optional[str] = Field(None, description="Email of the employee")
    event_type: str = Field(..., description="Type of event (e.g., 'simulation_start', 'add_water', 'remove_water')")
    reservoir_id: Optional[str] = Field(None, description="ID of the reservoir involved")
    timestamp: datetime = Field(default_factory=datetime.now, description="When the event occurred")
    details: Optional[dict] = Field(None, description="Additional event details")

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "user_id": "507f1f77bcf86cd799439011",
                "event_type": "add_water",
                "reservoir_id": "507f1f77bcf86cd799439012",
                "timestamp": "2024-01-20T10:30:00",
                "details": {"volume": 1000, "duration": 60}
            }
        }

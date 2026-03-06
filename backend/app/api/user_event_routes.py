"""
API routes for user events
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from pydantic import BaseModel
from ..models.user_event import UserEvent
from ..services.user_event_service import UserEventService
from ..api.auth_routes import get_current_user
from ..models.user import User

router = APIRouter(prefix="/user-events", tags=["user-events"])


class LogEventRequest(BaseModel):
    """Request model for logging an event"""
    event_type: str
    reservoir_id: Optional[str] = None
    details: Optional[dict] = None


@router.post("/log", response_model=UserEvent)
async def log_event(
    request: LogEventRequest,
    current_user: User = Depends(get_current_user)
):
    """Log a user event"""
    try:
        event = await UserEventService.log_event(
            user_id=current_user.id,
            event_type=request.event_type,
            reservoir_id=request.reservoir_id,
            details=request.details
        )
        return event
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/my-events", response_model=List[UserEvent])
async def get_my_events(
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    """Get events for the current user"""
    return await UserEventService.get_user_events(current_user.id, limit)


@router.get("/reservoir/{reservoir_id}", response_model=List[UserEvent])
async def get_reservoir_events(
    reservoir_id: str,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    """Get all events for a specific reservoir"""
    return await UserEventService.get_reservoir_events(reservoir_id, limit)


@router.get("/all", response_model=List[UserEvent])
async def get_all_events(
    limit: int = 500,
    current_user: User = Depends(get_current_user)
):
    """Get all user events (admin only)"""
    return await UserEventService.get_all_events(limit)


@router.get("/admin/employees", response_model=List[UserEvent])
async def get_employee_events(
    employee_id: Optional[str] = None,
    event_type: Optional[str] = None,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    """Get events from admin's employees"""
    try:
        # Get events for admin's employees
        events = await UserEventService.get_admin_employee_events(
            admin_id=current_user.id,
            employee_id=employee_id,
            event_type=event_type,
            limit=limit
        )
        return events
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

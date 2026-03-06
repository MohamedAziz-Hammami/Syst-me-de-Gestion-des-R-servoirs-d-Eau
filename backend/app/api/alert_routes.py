"""
Alert and Email Testing Routes
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from app.api.auth_routes import get_current_user
from app.models.user import User
from app.services.email_service import email_service
from app.services.alert_service import alert_service

router = APIRouter(prefix="/alerts", tags=["alerts"])


class TestEmailRequest(BaseModel):
    """Request model for test email"""
    email: EmailStr


class TestAlertRequest(BaseModel):
    """Request model for test alert"""
    reservoir_id: str
    reservoir_name: str
    level: float
    alert_type: str  # 'critique_bas' or 'critique_haut'


@router.post("/test-email")
async def send_test_email(
    request: TestEmailRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Send a test email to verify email configuration
    Admin only
    """
    # Check if user is admin
    if not hasattr(current_user, 'role') or current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    success = await email_service.send_test_email(request.email)
    
    if success:
        return {"message": f"Test email sent successfully to {request.email}"}
    else:
        raise HTTPException(status_code=500, detail="Failed to send test email. Check SMTP configuration.")


@router.post("/test-alert")
async def send_test_alert(
    request: TestAlertRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Send a test critical level alert
    Admin only
    """
    # Check if user is admin
    if not hasattr(current_user, 'role') or current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get admin emails
    admin_emails = await alert_service._get_admin_emails(request.reservoir_id)
    
    if not admin_emails:
        raise HTTPException(status_code=404, detail="No admin emails found")
    
    # Send test alert
    success = await email_service.send_critical_level_alert(
        admin_emails=admin_emails,
        reservoir_name=request.reservoir_name,
        current_level=request.level,
        alert_type=request.alert_type,
        reservoir_id=request.reservoir_id
    )
    
    if success:
        return {
            "message": f"Test alert sent successfully to {len(admin_emails)} admin(s)",
            "recipients": admin_emails
        }
    else:
        raise HTTPException(status_code=500, detail="Failed to send test alert")


@router.get("/history")
async def get_alert_history(
    limit: int = 50,
    current_user: User = Depends(get_current_user)
):
    """
    Get alert history
    Admin only
    """
    # Check if user is admin
    if not hasattr(current_user, 'role') or current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    from app.database.mongodb import get_database
    db = get_database()
    
    if db is None:
        raise HTTPException(status_code=500, detail="Database connection error")
    
    # Get alert history
    alerts = await db.alert_history.find().sort("sent_at", -1).limit(limit).to_list(length=limit)
    
    # Convert ObjectId to string
    for alert in alerts:
        alert["id"] = str(alert["_id"])
        del alert["_id"]
    
    return {"alerts": alerts, "total": len(alerts)}

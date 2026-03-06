"""
Service for managing user events
"""
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from ..models.user_event import UserEvent
from ..database.mongodb import get_database


class UserEventService:
    """Service for user event operations"""
    
    @staticmethod
    async def log_event(
        user_id: str,
        event_type: str,
        reservoir_id: Optional[str] = None,
        details: Optional[dict] = None
    ) -> UserEvent:
        """Log a user event"""
        db = get_database()
        
        if db is None:
            raise ConnectionError("Database not available")
        
        event_data = {
            "user_id": user_id,
            "event_type": event_type,
            "reservoir_id": reservoir_id,
            "timestamp": datetime.now(),
            "details": details or {}
        }
        
        result = await db.userevents.insert_one(event_data)
        
        # Return the created event
        created_event = await db.userevents.find_one({"_id": result.inserted_id})
        if created_event:
            created_event["id"] = str(created_event["_id"])
            del created_event["_id"]
        
        return UserEvent(**created_event)
    
    @staticmethod
    async def get_user_events(user_id: str, limit: int = 100) -> List[UserEvent]:
        """Get all events for a specific user"""
        db = get_database()
        
        if db is None:
            return []
        
        events = await db.userevents.find(
            {"user_id": user_id}
        ).sort("timestamp", -1).limit(limit).to_list(length=limit)
        
        result = []
        for event in events:
            event["id"] = str(event["_id"])
            del event["_id"]
            result.append(UserEvent(**event))
        
        return result
    
    @staticmethod
    async def get_reservoir_events(reservoir_id: str, limit: int = 100) -> List[UserEvent]:
        """Get all events for a specific reservoir"""
        db = get_database()
        
        if db is None:
            return []
        
        events = await db.userevents.find(
            {"reservoir_id": reservoir_id}
        ).sort("timestamp", -1).limit(limit).to_list(length=limit)
        
        result = []
        for event in events:
            event["id"] = str(event["_id"])
            del event["_id"]
            result.append(UserEvent(**event))
        
        return result
    
    @staticmethod
    async def get_all_events(limit: int = 500) -> List[UserEvent]:
        """Get all user events"""
        db = get_database()
        
        if db is None:
            return []
        
        events = await db.userevents.find().sort("timestamp", -1).limit(limit).to_list(length=limit)
        
        result = []
        for event in events:
            event["id"] = str(event["_id"])
            del event["_id"]
            result.append(UserEvent(**event))
        
        return result
    
    @staticmethod
    async def get_admin_employee_events(
        admin_id: str,
        employee_id: Optional[str] = None,
        event_type: Optional[str] = None,
        limit: int = 100
    ) -> List[UserEvent]:
        """Get events from admin's employees"""
        db = get_database()
        
        if db is None:
            return []
        
        # First, get all employees for this admin
        print(f"[DEBUG] Fetching employees for admin_id: {admin_id}")
        
        # Try both string and ObjectId formats
        from bson import ObjectId
        
        # DEBUG: Show all employees in database
        all_employees = await db.simpleemployees.find().to_list(length=10)
        print(f"[DEBUG] Sample employees in database: {[(str(e.get('_id')), e.get('admin_id'), e.get('email')) for e in all_employees[:3]]}")
        
        employees = await db.simpleemployees.find({
            "$or": [
                {"admin_id": admin_id},
                {"admin_id": ObjectId(admin_id) if ObjectId.is_valid(admin_id) else None}
            ]
        }).to_list(length=None)
        
        employee_ids = [str(emp["_id"]) for emp in employees]
        print(f"[DEBUG] Found {len(employee_ids)} employees: {employee_ids}")
        
        # If no employees found, return empty
        if not employee_ids:
            print("[DEBUG] No employees found for this admin, returning empty list")
            return []
        
        # Build query
        query = {"user_id": {"$in": employee_ids}}
        
        if employee_id:
            query["user_id"] = employee_id
        
        if event_type:
            query["event_type"] = event_type
        
        print(f"[DEBUG] Query: {query}")
        
        # Get events
        events = await db.userevents.find(query).sort("timestamp", -1).limit(limit).to_list(length=limit)
        print(f"[DEBUG] Found {len(events)} events")
        
        # Fetch employee details for all events
        employee_map = {}
        for emp in employees:
            employee_map[str(emp["_id"])] = {
                "name": f"{emp.get('first_name', '')} {emp.get('last_name', '')}".strip() or emp.get('email', 'Unknown'),
                "email": emp.get('email', '')
            }
        
        result = []
        for event in events:
            event["id"] = str(event["_id"])
            del event["_id"]
            
            # Add user name and email to event
            user_info = employee_map.get(event["user_id"], {"name": "Unknown User", "email": ""})
            event["user_name"] = user_info["name"]
            event["user_email"] = user_info["email"]
            
            result.append(UserEvent(**event))
        
        return result

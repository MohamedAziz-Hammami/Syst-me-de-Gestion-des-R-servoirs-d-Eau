"""
Alert Service for monitoring reservoir levels and triggering notifications
"""
from datetime import datetime, timedelta
from typing import List, Optional
from app.database.mongodb import get_database
from app.services.email_service import email_service


class AlertService:
    """Service for monitoring reservoir levels and sending alerts"""
    
    # Threshold definitions
    CRITICAL_LOW_THRESHOLD = 20.0  # Below 20%
    CRITICAL_HIGH_THRESHOLD = 90.0  # Above 90%
    ALERT_COOLDOWN_MINUTES = 1  # Don't send duplicate emails within 1 minute (reduced for testing)
    
    @staticmethod
    async def check_and_alert(
        reservoir_id: str,
        reservoir_name: str,
        current_level_percentage: float
    ) -> bool:
        """
        Check reservoir level and send alert if critical threshold crossed
        
        Args:
            reservoir_id: ID of the reservoir
            reservoir_name: Name of the reservoir
            current_level_percentage: Current water level as percentage
        
        Returns:
            bool: True if alert was sent, False otherwise
        """
        db = get_database()
        if db is None:
            return False
        
        # Determine if level is critical
        alert_type = None
        
        print(f"\n[ALERT DEBUG] Checking thresholds:")
        print(f"[ALERT DEBUG] Current level: {current_level_percentage:.2f}%")
        print(f"[ALERT DEBUG] Low threshold: < {AlertService.CRITICAL_LOW_THRESHOLD}%")
        print(f"[ALERT DEBUG] High threshold: > {AlertService.CRITICAL_HIGH_THRESHOLD}%")
        
        if current_level_percentage < AlertService.CRITICAL_LOW_THRESHOLD:
            alert_type = "critique_bas"
            print(f"[ALERT DEBUG] ✅ CRITICAL LOW detected! ({current_level_percentage:.2f}% < {AlertService.CRITICAL_LOW_THRESHOLD}%)")
        elif current_level_percentage > AlertService.CRITICAL_HIGH_THRESHOLD:
            alert_type = "critique_haut"
            print(f"[ALERT DEBUG] ✅ CRITICAL HIGH detected! ({current_level_percentage:.2f}% > {AlertService.CRITICAL_HIGH_THRESHOLD}%)")
        else:
            print(f"[ALERT DEBUG] ℹ️ Level is NORMAL ({AlertService.CRITICAL_LOW_THRESHOLD}% <= {current_level_percentage:.2f}% <= {AlertService.CRITICAL_HIGH_THRESHOLD}%)")
        
        # If not critical, no alert needed
        if not alert_type:
            print(f"[ALERT DEBUG] ❌ No alert needed - level is normal\n")
            return False
        
        print(f"[ALERT DEBUG] Alert type: {alert_type}\n")
        
        # ALWAYS send MQTT command to ESP32 (no cooldown)
        mqtt_sent = False
        try:
            from app.services.mqtt_service import mqtt_service
            
            # Send critical status command to trigger buzzer (3 beeps)
            mqtt_result = mqtt_service.publish_led_status_command(
                reservoir_id=reservoir_id,
                water_level_percent=current_level_percentage
            )
            
            if mqtt_result:
                print(f"[ALERT] ✅ MQTT buzzer command sent to ESP32 for {reservoir_name}")
                mqtt_sent = True
            else:
                print(f"[ALERT WARNING] ❌ Failed to send MQTT buzzer command")
                
        except Exception as e:
            print(f"[ALERT ERROR] Failed to send MQTT command: {e}")
            import traceback
            traceback.print_exc()
        
        # Get admin emails from reservoir's admin_id
        admin_emails = await AlertService._get_admin_emails(reservoir_id)
        if not admin_emails:
            print("[ALERT] No admin emails found, cannot send email (but MQTT was sent)")
            return mqtt_sent
        
        # Send email alert IMMEDIATELY (no cooldown check)
        print(f"[ALERT] Sending {alert_type} EMAIL alert for {reservoir_name} ({current_level_percentage:.1f}%)")
        success = await email_service.send_critical_level_alert(
            admin_emails=admin_emails,
            reservoir_name=reservoir_name,
            current_level=current_level_percentage,
            alert_type=alert_type,
            reservoir_id=reservoir_id
        )
        
        # Log alert in database
        if success:
            await AlertService._log_alert(
                reservoir_id=reservoir_id,
                alert_type=alert_type,
                level=current_level_percentage,
                admin_emails=admin_emails
            )
        
        return success or mqtt_sent  # Return True if either email or MQTT succeeded
    
    @staticmethod
    async def _is_alert_recently_sent(reservoir_id: str, alert_type: str) -> bool:
        """Check if an alert was recently sent for this reservoir and type"""
        db = get_database()
        if db is None:
            return False
        
        # Check alert history
        cutoff_time = datetime.now() - timedelta(minutes=AlertService.ALERT_COOLDOWN_MINUTES)
        
        recent_alert = await db.alert_history.find_one({
            "reservoir_id": reservoir_id,
            "alert_type": alert_type,
            "sent_at": {"$gte": cutoff_time}
        })
        
        return recent_alert is not None
    
    @staticmethod
    async def _get_admin_emails(reservoir_id: str) -> List[str]:
        """Get admin email from reservoir's admin_id"""
        db = get_database()
        if db is None:
            return []
        
        try:
            # Get the reservoir to find its admin_id
            from bson import ObjectId
            
            reservoir = await db.reservoirs.find_one({"_id": ObjectId(reservoir_id)})
            if not reservoir:
                print(f"[ALERT] Reservoir {reservoir_id} not found")
                return []
            
            admin_id = reservoir.get("admin_id")
            if not admin_id:
                print(f"[ALERT] No admin_id found for reservoir")
                return []
            
            print(f"[ALERT] Found admin_id: {admin_id}")
            
            # Convert admin_id to ObjectId if it's a string
            if isinstance(admin_id, str):
                try:
                    admin_id = ObjectId(admin_id)
                except:
                    pass  # Keep as string if conversion fails
            
            # Look up admin in simpleusers collection
            admin = await db.simpleusers.find_one({"_id": admin_id})
            
            if not admin:
                print(f"[ALERT] Admin not found in simpleusers, trying users collection")
                admin = await db.users.find_one({"_id": admin_id})
            
            if not admin:
                print(f"[ALERT] Admin {admin_id} not found in any collection")
                return []
            
            admin_email = admin.get("email")
            if not admin_email:
                print(f"[ALERT] Admin {admin_id} has no email set")
                print(f"[ALERT] Admin data: {admin.get('first_name')} {admin.get('last_name')}")
                return []
            
            print(f"[ALERT] Found admin email: {admin_email}")
            return [admin_email]
            
        except Exception as e:
            print(f"[ALERT ERROR] Failed to get admin email: {e}")
            import traceback
            traceback.print_exc()
            return []
    
    @staticmethod
    async def _log_alert(
        reservoir_id: str,
        alert_type: str,
        level: float,
        admin_emails: List[str]
    ):
        """Log sent alert in database"""
        db = get_database()
        if db is None:
            return
        
        try:
            await db.alert_history.insert_one({
                "reservoir_id": reservoir_id,
                "alert_type": alert_type,
                "level": level,
                "admin_emails": admin_emails,
                "sent_at": datetime.now()
            })
            print(f"[ALERT] Logged alert in database")
        except Exception as e:
            print(f"[ALERT ERROR] Failed to log alert: {e}")


# Singleton instance
alert_service = AlertService()

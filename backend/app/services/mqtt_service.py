"""
MQTT Service for ESP32 Communication
Handles bidirectional communication with ESP32 devices
"""
import json
import logging
from typing import Optional, Dict, Any
import paho.mqtt.client as mqtt
from datetime import datetime
from bson import ObjectId

logger = logging.getLogger(__name__)

class MQTTService:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(MQTTService, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
            
        self.client = None
        self.connected = False
        self._initialized = True
        self.db = None  # Will be set from main.py
        
    def initialize(self, broker_host: str = "localhost", broker_port: int = 1883, 
                   username: str = None, password: str = None):
        """Initialize MQTT client and connect to broker"""
        try:
            self.client = mqtt.Client(client_id="aquamanager_backend")
            
            # Set callbacks
            self.client.on_connect = self._on_connect
            self.client.on_message = self._on_message
            self.client.on_disconnect = self._on_disconnect
            
            # Set credentials if provided
            if username and password:
                self.client.username_pw_set(username, password)
            
            # Connect to broker
            self.client.connect(broker_host, broker_port, 60)
            
            # Start loop in background
            self.client.loop_start()
            
            logger.info(f"MQTT Service initialized. Connecting to {broker_host}:{broker_port}")
            
        except Exception as e:
            logger.error(f"Failed to initialize MQTT service: {e}")
            raise
    
    def set_database(self, db):
        """Set database connection"""
        self.db = db
    
    def _on_connect(self, client, userdata, flags, rc):
        """Callback when connected to MQTT broker"""
        if rc == 0:
            self.connected = True
            logger.info("Connected to MQTT broker successfully")
            
            # Subscribe to all sensor topics
            client.subscribe("reservoir/+/sensors")
            logger.info("Subscribed to reservoir/+/sensors")
        else:
            logger.error(f"Failed to connect to MQTT broker. Return code: {rc}")
    
    def _on_disconnect(self, client, userdata, rc):
        """Callback when disconnected from MQTT broker"""
        self.connected = False
        if rc != 0:
            logger.warning(f"Unexpected MQTT disconnection. Return code: {rc}")
        else:
            logger.info("Disconnected from MQTT broker")
    
    def _on_message(self, client, userdata, msg):
        """Callback when message received from MQTT"""
        try:
            # Parse topic to get reservoir_id
            topic_parts = msg.topic.split('/')
            if len(topic_parts) != 3 or topic_parts[2] != 'sensors':
                logger.warning(f"Invalid topic format: {msg.topic}")
                return
            
            reservoir_id = topic_parts[1]
            
            # Parse JSON payload
            payload = json.loads(msg.payload.decode())
            
            logger.info(f"Received sensor data from reservoir {reservoir_id}: {payload}")
            
            # Store sensor data in database
            self._store_sensor_data(reservoir_id, payload)
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse MQTT message: {e}")
        except Exception as e:
            logger.error(f"Error processing MQTT message: {e}")
    
    def _store_sensor_data(self, reservoir_id: str, data: Dict[str, Any]):
        """Store sensor data in database"""
        if self.db is None:
            logger.warning("Database not set. Cannot store sensor data.")
            return
        
        try:
            # Update reservoir with latest sensor data
            self.db.reservoirs.update_one(
                {"_id": ObjectId(reservoir_id)},
                {
                    "$set": {
                        "sensor_data": {
                            "temperature": data.get("temperature", 0),
                            "humidity": data.get("humidity", 0),
                            "gas_level": data.get("gas", 0),
                            "current": data.get("current", 0),
                            "voltage": data.get("voltage", 0),
                            "power": data.get("power", 0),
                            "water_depth_cm": data.get("water_depth_cm", 0),
                            "water_level_percent": data.get("water_level_percent", 0),
                            "last_updated": datetime.utcnow()
                        },
                        "device_status": {
                            "pump": data.get("pump_status", "off"),
                            "fan": data.get("fan_status", "off")
                        }
                    }
                }
            )
            
            # Store in sensor history
            self.db.sensor_history.insert_one({
                "reservoir_id": ObjectId(reservoir_id),
                "timestamp": datetime.utcnow(),
                "temperature": data.get("temperature", 0),
                "humidity": data.get("humidity", 0),
                "gas_level": data.get("gas", 0),
                "current": data.get("current", 0),
                "voltage": data.get("voltage", 0),
                "power": data.get("power", 0),
                "water_depth_cm": data.get("water_depth_cm", 0),
                "water_level_percent": data.get("water_level_percent", 0)
            })
            
            logger.info(f"Stored sensor data for reservoir {reservoir_id}")
            
            # NOTE: LED status commands are sent ONLY during critical alerts
            # (handled by alert_service.py), not on every sensor update
            
        except Exception as e:
            logger.error(f"Failed to store sensor data: {e}")
    
    def publish_pump_command(self, reservoir_id: str, action: str, duration: int = 0):
        """Send pump control command to ESP32"""
        if not self.connected:
            logger.error("MQTT not connected. Cannot send command.")
            return False
        
        try:
            topic = f"reservoir/{reservoir_id}/command"
            payload = {
                "action": action,
                "duration": duration
            }
            
            result = self.client.publish(topic, json.dumps(payload), qos=1)
            
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logger.info(f"Published pump command to {topic}: {payload}")
                return True
            else:
                logger.error(f"Failed to publish pump command. Return code: {result.rc}")
                return False
                
        except Exception as e:
            logger.error(f"Error publishing pump command: {e}")
            return False
    
    def publish_fan_command(self, reservoir_id: str, action: str):
        """Send fan control command to ESP32"""
        if not self.connected:
            logger.error("MQTT not connected. Cannot send command.")
            return False
        
        try:
            topic = f"reservoir/{reservoir_id}/command"
            payload = {
                "action": action
            }
            
            result = self.client.publish(topic, json.dumps(payload), qos=1)
            
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logger.info(f"Published fan command to {topic}: {payload}")
                return True
            else:
                logger.error(f"Failed to publish fan command. Return code: {result.rc}")
                return False
                
        except Exception as e:
            logger.error(f"Error publishing fan command: {e}")
            return False
    
    def publish_buzzer_command(self, reservoir_id: str, duration: int = 1000):
        """Send buzzer alert command to ESP32"""
        if not self.connected:
            logger.error("MQTT not connected. Cannot send command.")
            return False
        
        try:
            topic = f"reservoir/{reservoir_id}/command"
            payload = {
                "action": "buzzer_on",
                "duration": duration
            }
            
            result = self.client.publish(topic, json.dumps(payload), qos=1)
            
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logger.info(f"Published buzzer command to {topic}: {payload}")
                return True
            else:
                logger.error(f"Failed to publish buzzer command. Return code: {result.rc}")
                return False
                
        except Exception as e:
            logger.error(f"Error publishing buzzer command: {e}")
            return False
    
    def publish_led_status_command(self, reservoir_id: str, water_level_percent: float):
        """Send LED status command based on water level percentage"""
        if not self.connected:
            logger.error("MQTT not connected. Cannot send LED command.")
            return False
        
        try:
            # Determine status based on water level (LOW and HIGH critical)
            if water_level_percent < 20.0:
                action = "status_critical"  # Critical LOW
                logger.info(f"🚨 CRITICAL LOW: {water_level_percent:.1f}% < 20%")
            elif water_level_percent > 90.0:
                action = "status_critical"  # Critical HIGH
                logger.info(f"🚨 CRITICAL HIGH: {water_level_percent:.1f}% > 90%")
            elif water_level_percent < 30.0:
                action = "status_warning"   # Warning LOW
                logger.info(f"⚠️ WARNING LOW: {water_level_percent:.1f}% < 30%")
            else:
                action = "status_normal"    # Normal
                logger.info(f"✅ NORMAL: 30% <= {water_level_percent:.1f}% <= 90%")
            
            topic = f"reservoir/{reservoir_id}/command"
            payload = {
                "action": action
            }
            
            result = self.client.publish(topic, json.dumps(payload), qos=1)
            
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logger.info(f"Published LED status command to {topic}: {payload} (level: {water_level_percent:.1f}%)")
                return True
            else:
                logger.error(f"Failed to publish LED status command. Return code: {result.rc}")
                return False
                
        except Exception as e:
            logger.error(f"Error publishing LED status command: {e}")
            return False
    
    def disconnect(self):
        """Disconnect from MQTT broker"""
        if self.client:
            self.client.loop_stop()
            self.client.disconnect()
            logger.info("MQTT Service disconnected")

# Singleton instance
mqtt_service = MQTTService()

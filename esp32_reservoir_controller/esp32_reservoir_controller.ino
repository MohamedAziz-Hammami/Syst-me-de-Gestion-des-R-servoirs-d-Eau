/*
 * ESP32 Reservoir Controller with Sensors + Ultrasonic + LCD
 * 
 * Hardware:
 * - DHT11: Temperature & Humidity (GPIO 4)
 * - MQ5: Gas Sensor (GPIO 34 - ADC)
 * - INA219: Current/Voltage Sensor (I2C)
 * - HC-SR04: Ultrasonic Sensor for Water Depth (TRIG: GPIO 5, ECHO: GPIO 18)
 * - LCD 16x2 I2C: Display (I2C Address: 0x27)
 * - Relay IN1: Water Pump (GPIO 26)
 * - Relay IN2: Fan (GPIO 27)
 * 
 * MQTT Topics:
 * - Subscribe: reservoir/{RESERVOIR_ID}/command
 * - Publish: reservoir/{RESERVOIR_ID}/sensors
 */

#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <Wire.h>
#include <Adafruit_INA219.h>
#include <ArduinoJson.h>
#include <LiquidCrystal_I2C.h>

// ========== CONFIGURATION ==========
// WiFi credentials
const char* ssid = "Administration";
const char* password = "administration";

// MQTT Broker (HiveMQ Public Broker)
const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;
const char* mqtt_user = "";
const char* mqtt_password = "";

// Reservoir ID (IMPORTANT: Change this for each ESP32)
const char* RESERVOIR_ID = "69726fff3c1a02d8d9ea8d68";

// ========== PIN DEFINITIONS ==========
#define DHT_PIN 4
#define DHT_TYPE DHT22
#define MQ5_PIN 34        // Analog pin for MQ5
#define TRIG_PIN 5        // Ultrasonic TRIG
#define ECHO_PIN 18       // Ultrasonic ECHO
#define RELAY_PUMP 26     // IN1 - Water Pump
#define RELAY_FAN 27      // IN2 - Fan
#define BUZZER_PIN 25     // Buzzer for alerts
#define LED_GREEN 15      // Green LED - Normal status
#define LED_RED 2        // Red LED - Critical status

// Reservoir physical parameters
#define RESERVOIR_HEIGHT_CM 200  // Total height of reservoir in cm
#define SENSOR_OFFSET_CM 10      // Distance from sensor to water surface when full

// Critical thresholds for LED status
#define CRITICAL_LOW_PERCENT 20.0   // Below 20% = critical
#define WARNING_LOW_PERCENT 30.0    // Below 30% = warning
#define NORMAL_MIN_PERCENT 30.0     // Above 30% = normal

// ========== OBJECTS ==========
DHT dht(DHT_PIN, DHT_TYPE);
Adafruit_INA219 ina219;
WiFiClient espClient;
PubSubClient mqtt(espClient);
LiquidCrystal_I2C lcd(0x27, 16, 2);  // I2C address 0x27, 16 columns, 2 rows

// ========== VARIABLES ==========
unsigned long lastSensorRead = 0;
const long sensorInterval = 5000;  // Send sensor data every 5 seconds

bool pumpStatus = false;
bool fanStatus = false;

// Auto-stop timer for pump
unsigned long pumpStartTime = 0;
const unsigned long pumpDuration = 5000;  // 5 seconds
bool pumpAutoStop = false;

// MQTT Topics
char topic_command[100];
char topic_sensors[100];

// Sensor readings
float waterDepthCm = 0;
float waterLevelPercent = 0;

// MQTT Buffer size (increase from default 256 to 1024)
#define MQTT_MAX_PACKET_SIZE 1024

// ========== SETUP ==========
void setup() {
  Serial.begin(115200);
  Serial.println("ESP32 Reservoir Controller Starting...");

  // Initialize pins
  pinMode(RELAY_PUMP, OUTPUT);
  pinMode(RELAY_FAN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  
  digitalWrite(RELAY_PUMP, LOW);  // Relays OFF
  digitalWrite(RELAY_FAN, LOW);
  digitalWrite(BUZZER_PIN, HIGH);  // Buzzer OFF (active-low: HIGH = quiet)
  digitalWrite(TRIG_PIN, LOW);
  digitalWrite(LED_GREEN, HIGH);  // Green LED ON initially
  digitalWrite(LED_RED, LOW);     // Red LED OFF initially

  // Initialize LCD
  lcd.init();
  lcd.backlight();
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("AquaFlow System");
  lcd.setCursor(0, 1);
  lcd.print("Initializing...");
  delay(2000);

  // Initialize sensors
  dht.begin();
  
  if (!ina219.begin()) {
    Serial.println("Failed to find INA219 chip");
    lcd.clear();
    lcd.print("INA219 Error!");
    delay(2000);
  }

  // Setup MQTT topics
  sprintf(topic_command, "reservoir/%s/command", RESERVOIR_ID);
  sprintf(topic_sensors, "reservoir/%s/sensors", RESERVOIR_ID);

  // Connect to WiFi
  connectWiFi();

  // Setup MQTT
  mqtt.setBufferSize(MQTT_MAX_PACKET_SIZE);  // Increase buffer size to 1024 bytes
  mqtt.setServer(mqtt_server, mqtt_port);
  mqtt.setCallback(mqttCallback);
  
  lcd.clear();
  lcd.print("System Ready!");
  delay(1000);
  
  Serial.println("Setup complete!");
}

// ========== MAIN LOOP ==========
void loop() {
  // Maintain MQTT connection
  if (!mqtt.connected()) {
    reconnectMQTT();
  }
  mqtt.loop();

  // Auto-stop pump after 5 seconds
  if (pumpAutoStop && pumpStatus) {
    if (millis() - pumpStartTime >= pumpDuration) {
      Serial.println("[AUTO-STOP] Stopping pump after 5 seconds");
      digitalWrite(RELAY_PUMP, LOW);
      pumpStatus = false;
      pumpAutoStop = false;
    }
  }

  // Read and publish sensor data
  unsigned long currentMillis = millis();
  if (currentMillis - lastSensorRead >= sensorInterval) {
    lastSensorRead = currentMillis;
    readAndPublishSensors();
    updateLCD();  // Update LCD display
  }
}

// ========== ULTRASONIC SENSOR ==========
float readWaterDepth() {
  // Send ultrasonic pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  // Read echo pulse
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);  // Timeout 30ms
  
  if (duration == 0) {
    Serial.println("[ULTRASONIC] Timeout - no echo received");
    return -1;  // Error
  }
  
  // Calculate distance in cm (speed of sound = 343 m/s = 0.0343 cm/µs)
  float distanceCm = duration * 0.0343 / 2;
  
  // Calculate water depth (distance from sensor to water surface)
  float waterDepth = RESERVOIR_HEIGHT_CM - distanceCm + SENSOR_OFFSET_CM;
  
  // Ensure valid range
  if (waterDepth < 0) waterDepth = 0;
  if (waterDepth > RESERVOIR_HEIGHT_CM) waterDepth = RESERVOIR_HEIGHT_CM;
  
  return waterDepth;
}

// ========== LCD UPDATE ==========
void updateLCD() {
  lcd.clear();
  
  // Line 1: Water depth
  lcd.setCursor(0, 0);
  lcd.print("Depth:");
  lcd.print(waterDepthCm, 1);
  lcd.print("cm");
  
  // Line 2: Water level percentage
  lcd.setCursor(0, 1);
  lcd.print("Level:");
  lcd.print(waterLevelPercent, 0);
  lcd.print("%");
  
  // Show pump status
  if (pumpStatus) {
    lcd.setCursor(13, 1);
    lcd.print("ON");
  }
}

// ========== WIFI CONNECTION ==========
void connectWiFi() {
  Serial.print("Connecting to WiFi");
  lcd.clear();
  lcd.print("WiFi Connecting");
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    lcd.setCursor(attempts % 16, 1);
    lcd.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
    
    lcd.clear();
    lcd.print("WiFi Connected!");
    lcd.setCursor(0, 1);
    lcd.print(WiFi.localIP());
    delay(2000);
  } else {
    Serial.println("\nWiFi connection failed!");
    lcd.clear();
    lcd.print("WiFi Failed!");
  }
}

// ========== MQTT CONNECTION ==========
void reconnectMQTT() {
  while (!mqtt.connected()) {
    Serial.print("Attempting MQTT connection...");
    lcd.clear();
    lcd.print("MQTT Connecting");
    
    String clientId = "ESP32-" + String(RESERVOIR_ID);
    
    if (mqtt.connect(clientId.c_str(), mqtt_user, mqtt_password)) {
      Serial.println("connected");
      Serial.print("Subscribed to: ");
      Serial.println(topic_command);
      
      mqtt.subscribe(topic_command);
      
      lcd.clear();
      lcd.print("MQTT Connected!");
      delay(1000);
    } else {
      Serial.print("failed, rc=");
      Serial.print(mqtt.state());
      Serial.println(" try again in 5 seconds");
      
      lcd.clear();
      lcd.print("MQTT Failed!");
      lcd.setCursor(0, 1);
      lcd.print("Retry in 5s");
      
      delay(5000);
    }
  }
}

// ========== READ AND PUBLISH SENSORS ==========
void readAndPublishSensors() {
  // Read DHT22
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  
  // Debug: Print raw sensor values
  Serial.println("\n========== SENSOR READINGS ==========");
  Serial.print("Temperature: ");
  Serial.print(temperature);
  Serial.println(" °C");
  Serial.print("Humidity: ");
  Serial.print(humidity);
  Serial.println(" %");
  
  // Read MQ5 Gas Sensor
  int gasRaw = analogRead(MQ5_PIN);
  float gasLevel = (gasRaw / 4095.0) * 100;  // Convert to percentage
  Serial.print("Gas Raw ADC: ");
  Serial.print(gasRaw);
  Serial.print(" -> Gas Level: ");
  Serial.print(gasLevel);
  Serial.println(" %");
  
  // Read INA219
  float current_mA = ina219.getCurrent_mA();
  float voltage_V = ina219.getBusVoltage_V();
  float power_mW = ina219.getPower_mW();
  Serial.print("Current: ");
  Serial.print(current_mA);
  Serial.println(" mA");
  Serial.print("Voltage: ");
  Serial.print(voltage_V);
  Serial.println(" V");
  Serial.print("Power: ");
  Serial.print(power_mW);
  Serial.println(" mW");
  
  // Read Ultrasonic Sensor
  waterDepthCm = readWaterDepth();
  waterLevelPercent = (waterDepthCm / RESERVOIR_HEIGHT_CM) * 100;
  Serial.print("Water Depth: ");
  Serial.print(waterDepthCm);
  Serial.println(" cm");
  Serial.print("Water Level: ");
  Serial.print(waterLevelPercent);
  Serial.println(" %");
  Serial.println("=====================================\n");
  
  // ========== AUTOMATIC SAFETY CONTROL ==========
  // Turn on fan if temperature > 25°C OR gas level > 30%
  bool shouldFanBeOn = false;
  String alertMessage = "";
  
  if (!isnan(temperature) && temperature > 25.0) {
    shouldFanBeOn = true;
    alertMessage = "High Temp!";
    Serial.println("[SAFETY] Temperature > 25°C - Activating fan");
  }
  
  if (gasLevel > 30.0) {
    shouldFanBeOn = true;
    if (alertMessage != "") alertMessage += " ";
    alertMessage += "High Gas!";
    Serial.println("[SAFETY] Gas level > 30% - Activating fan");
  }
  
  // Control fan based on safety conditions
  if (shouldFanBeOn && !fanStatus) {
    digitalWrite(RELAY_FAN, HIGH);
    fanStatus = true;
    
    // Sound buzzer alert (3 short beeps) - Active-low buzzer
    for (int i = 0; i < 3; i++) {
      digitalWrite(BUZZER_PIN, LOW);   // LOW = sound
      delay(100);
      digitalWrite(BUZZER_PIN, HIGH);  // HIGH = quiet
      delay(100);
    }
    
    Serial.println("[SAFETY] Fan turned ON automatically");
    
    // Show alert on LCD
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("ALERT!");
    lcd.setCursor(0, 1);
    lcd.print(alertMessage);
    delay(2000);
  } 
  else if (!shouldFanBeOn && fanStatus) {
    // Turn off fan if conditions are normal
    digitalWrite(RELAY_FAN, LOW);
    fanStatus = false;
    Serial.println("[SAFETY] Conditions normal - Fan turned OFF");
  }
  
  // Create JSON payload (backend will determine status and send LED commands)
  StaticJsonDocument<512> doc;
  doc["temperature"] = isnan(temperature) ? 0 : temperature;
  doc["humidity"] = isnan(humidity) ? 0 : humidity;
  doc["gas"] = gasLevel;
  doc["current"] = current_mA;
  doc["voltage"] = voltage_V;
  doc["power"] = power_mW;
  doc["water_depth_cm"] = waterDepthCm;
  doc["water_level_percent"] = waterLevelPercent;
  doc["pump_status"] = pumpStatus ? "on" : "off";
  doc["fan_status"] = fanStatus ? "on" : "off";
  doc["reservoir_id"] = RESERVOIR_ID;
  doc["timestamp"] = millis();
  
  // Serialize and publish
  char jsonBuffer[512];
  serializeJson(doc, jsonBuffer);
  
  // Check MQTT connection before publishing
  if (!mqtt.connected()) {
    Serial.println("[MQTT] Not connected! Attempting to reconnect...");
    reconnectMQTT();
  }
  
  if (mqtt.publish(topic_sensors, jsonBuffer)) {
    Serial.println("[MQTT] Sensor data published:");
    Serial.println(jsonBuffer);
  } else {
    Serial.println("[MQTT] Failed to publish sensor data");
    Serial.print("[MQTT] Connection state: ");
    Serial.println(mqtt.state());
  }
}

// ========== MQTT CALLBACK ==========
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.print("[MQTT] Message received on topic: ");
  Serial.println(topic);
  
  // Parse JSON command
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, payload, length);
  
  if (error) {
    Serial.print("[MQTT] JSON parse error: ");
    Serial.println(error.c_str());
    return;
  }
  
  const char* action = doc["action"];
  
  Serial.print("[MQTT] Action: ");
  Serial.println(action);
  
  // Handle pump commands
  if (strcmp(action, "pump_on") == 0) {
    digitalWrite(RELAY_PUMP, HIGH);
    pumpStatus = true;
    pumpStartTime = millis();
    pumpAutoStop = true;  // Enable auto-stop
    Serial.println("[PUMP] ON (will auto-stop in 5 seconds)");
    
    lcd.clear();
    lcd.print("PUMP ON");
    lcd.setCursor(0, 1);
    lcd.print("Auto-stop: 5s");
  }
  else if (strcmp(action, "pump_off") == 0) {
    digitalWrite(RELAY_PUMP, LOW);
    pumpStatus = false;
    pumpAutoStop = false;
    Serial.println("[PUMP] OFF");
    
    lcd.clear();
    lcd.print("PUMP OFF");
    delay(1000);
  }
  // Handle fan commands
  else if (strcmp(action, "fan_on") == 0) {
    digitalWrite(RELAY_FAN, HIGH);
    fanStatus = true;
    Serial.println("[FAN] ON");
  }
  else if (strcmp(action, "fan_off") == 0) {
    digitalWrite(RELAY_FAN, LOW);
    fanStatus = false;
    Serial.println("[FAN] OFF");
  }
  // Handle LED status commands (sent by backend based on reservoir level)
  else if (strcmp(action, "status_normal") == 0) {
    // NORMAL: Green LED ON, Red LED OFF
    digitalWrite(LED_GREEN, HIGH);
    digitalWrite(LED_RED, LOW);
    Serial.println("[STATUS] NORMAL - Green LED ON");
  }
  else if (strcmp(action, "status_warning") == 0) {
    // WARNING: Red LED ON, Green LED OFF
    digitalWrite(LED_RED, HIGH);
    digitalWrite(LED_GREEN, LOW);
    Serial.println("[STATUS] WARNING - Red LED ON");
  }
  else if (strcmp(action, "status_critical") == 0) {
    // CRITICAL: Red LED ON, Green LED OFF, Buzzer alert (3 short beeps)
    digitalWrite(LED_RED, HIGH);
    digitalWrite(LED_GREEN, LOW);
    
    // Sound buzzer 3 short beeps - Active-low buzzer
    for (int i = 0; i < 3; i++) {
      digitalWrite(BUZZER_PIN, LOW);   // LOW = sound
      delay(200);                       // Short beep
      digitalWrite(BUZZER_PIN, HIGH);  // HIGH = quiet
      delay(200);                       // Short pause
    }
    
    Serial.println("[STATUS] CRITICAL - Red LED ON + 3 Buzzer beeps");
    
    // Show critical alert on LCD
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("CRITICAL LEVEL!");
    lcd.setCursor(0, 1);
    lcd.print("REFILL NOW!");
    delay(2000);
  }
  else {
    Serial.println("[MQTT] Unknown action");
  }
  
  // Send immediate sensor update
  readAndPublishSensors();
}

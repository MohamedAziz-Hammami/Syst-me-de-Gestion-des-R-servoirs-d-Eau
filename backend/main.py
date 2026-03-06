"""
Application principale FastAPI pour la simulation de réservoir d'eau
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

from app.database.mongodb import connect_to_mongo, close_mongo_connection
from app.api import reservoir_routes, simulation_routes, evenement_routes, auth_routes, settings_routes, chatbot_routes, admin_user_routes, simple_user_routes, user_event_routes, urgence_technique_routes, alert_routes

# Charger les variables d'environnement EN PREMIER
from dotenv import load_dotenv
load_dotenv()  # Load .env file explicitly
print(f"[ENV] Loaded SMTP_USER: {os.getenv('SMTP_USER', 'NOT SET')}")
print(f"[ENV] Loaded SMTP_PASSWORD length: {len(os.getenv('SMTP_PASSWORD', ''))}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestion du cycle de vie de l'application"""
    # Démarrage
    await connect_to_mongo()
    
    # Initialize MQTT service
    from app.services.mqtt_service import mqtt_service
    from app.database.mongodb import get_database
    try:
        mqtt_service.initialize(
            broker_host=os.getenv("MQTT_BROKER_HOST", "localhost"),
            broker_port=int(os.getenv("MQTT_BROKER_PORT", "1883")),
            username=os.getenv("MQTT_USERNAME", ""),
            password=os.getenv("MQTT_PASSWORD", "")
        )
        mqtt_service.set_database(get_database())
        print("[MQTT] Service initialized successfully")
    except Exception as e:
        print(f"[MQTT] Failed to initialize: {e}")
    
    yield
    
    # Arrêt
    try:
        mqtt_service.disconnect()
    except:
        pass
    await close_mongo_connection()


# Créer l'application FastAPI
app = FastAPI(
    title="Simulation de Gestion de Réservoir d'Eau",
    description="API pour simuler et gérer un réservoir d'eau avec alertes et statistiques",
    version="1.0.0",
    lifespan=lifespan
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000", 
        "http://127.0.0.1:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Inclure les routes
app.include_router(auth_routes.router, prefix="/api")
app.include_router(reservoir_routes.router, prefix="/api")
app.include_router(simulation_routes.router, prefix="/api")
app.include_router(evenement_routes.router, prefix="/api")
app.include_router(settings_routes.router, prefix="/api")
app.include_router(chatbot_routes.router, prefix="/api")
app.include_router(admin_user_routes.router, prefix="/api")
app.include_router(simple_user_routes.router, prefix="/api")
app.include_router(user_event_routes.router, prefix="/api")
app.include_router(urgence_technique_routes.router, prefix="/api")
app.include_router(alert_routes.router, prefix="/api")


@app.get("/")
async def root():
    """Route de base"""
    return {
        "message": "API Simulation de Gestion de Réservoir d'Eau",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Vérification de santé de l'API"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


"""
Routes API pour les simulations
"""
from fastapi import APIRouter, HTTPException, status, Depends
from typing import List
from app.models.reservoir import (
    Reservoir, Flux, FluxCreate, Evenement, Statistiques
)
from app.models.user import User
from app.services.reservoir_service import ReservoirService
from app.services.simulation_service import SimulationService
from app.services.evenement_service import EvenementService
from app.services.user_event_service import UserEventService
from app.api.auth_routes import get_current_user

router = APIRouter(prefix="/simulation", tags=["simulation"])


@router.post("/{reservoir_id}/flux", response_model=dict)
async def appliquer_flux(
    reservoir_id: str, 
    flux: FluxCreate,
    current_user: User = Depends(get_current_user)
):
    """Applique un flux d'eau au réservoir"""
    reservoir = await ReservoirService.get_reservoir(reservoir_id)
    if not reservoir:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Réservoir non trouvé"
        )
    
    # Créer le flux avec l'ID du réservoir
    flux_dict = flux.model_dump(exclude={"reservoir_id"})
    flux_obj = Flux(**flux_dict, reservoir_id=reservoir_id)
    
    # Appliquer le flux
    reservoir_updated, evenements = await SimulationService.appliquer_flux(reservoir, flux_obj)
    
    # Sauvegarder le réservoir mis à jour
    await ReservoirService.update_reservoir(reservoir_id, reservoir_updated)
    
    # Sauvegarder les événements
    if evenements:
        await EvenementService.create_evenements(evenements)
    
    # Log user event to userevenements collection
    event_type = "add_water" if flux.type == "entrée" else "remove_water"
    await UserEventService.log_event(
        user_id=current_user.id,
        event_type=event_type,
        reservoir_id=reservoir_id,
        details={
            "debit": flux.debit,
            "duree": flux.duree,
            "volume": flux.debit * flux.duree
        }
    )
    
    # Send MQTT command to ESP32 to control pump
    print(f"\n{'='*80}")
    print(f"[MQTT DEBUG] Single Flux - Starting MQTT command...")
    print(f"{'='*80}")
    
    try:
        from app.services.mqtt_service import mqtt_service
        from app.models.reservoir import FluxType
        
        print(f"[MQTT DEBUG] Flux type: {flux.type}")
        print(f"[MQTT DEBUG] Reservoir ID: {reservoir_id}")
        
        if flux.type == FluxType.ENTREE or flux.type == "entrée":
            print(f"[MQTT DEBUG] 🚰 Flux ENTREE - Sending pump_on command...")
            result = mqtt_service.publish_pump_command(reservoir_id, "pump_on", duration=5000)
            if result:
                print(f"[MQTT DEBUG] ✅ pump_on sent successfully!")
            else:
                print(f"[MQTT DEBUG] ❌ Failed to send pump_on")
                
        elif flux.type == FluxType.SORTIE or flux.type == "sortie":
            print(f"[MQTT DEBUG] 🚰 Flux SORTIE - Sending pump_off command...")
            result = mqtt_service.publish_pump_command(reservoir_id, "pump_off")
            if result:
                print(f"[MQTT DEBUG] ✅ pump_off sent successfully!")
            else:
                print(f"[MQTT DEBUG] ❌ Failed to send pump_off")
    except Exception as e:
        print(f"[MQTT ERROR] ❌ Exception: {e}")
    
    print(f"{'='*80}\n")
    
    return {
        "reservoir": reservoir_updated.model_dump(),
        "evenements": [e.model_dump() for e in evenements],
        "flux_applique": flux_obj.model_dump()
    }


@router.post("/{reservoir_id}/flux/multiple", response_model=dict)
async def appliquer_flux_multiple(reservoir_id: str, flux_list: List[FluxCreate]):
    """Applique plusieurs flux d'eau successivement"""
    reservoir = await ReservoirService.get_reservoir(reservoir_id)
    if not reservoir:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Réservoir non trouvé"
        )
    
    tous_evenements = []
    
    for flux_data in flux_list:
        flux_dict = flux_data.model_dump(exclude={"reservoir_id"})
        flux_obj = Flux(**flux_dict, reservoir_id=reservoir_id)
        reservoir, evenements = await SimulationService.appliquer_flux(reservoir, flux_obj)
        tous_evenements.extend(evenements)
    
    # Sauvegarder le réservoir final
    await ReservoirService.update_reservoir(reservoir_id, reservoir)
    
    # Sauvegarder tous les événements
    if tous_evenements:
        await EvenementService.create_evenements(tous_evenements)
    
    # Calculer les statistiques
    stats = await SimulationService.calculer_statistiques(reservoir_id, tous_evenements)
    
    # Check for critical levels and send alerts
    try:
        from app.services.alert_service import alert_service
        current_level_percentage = (reservoir.niveau_actuel / reservoir.capacite_max) * 100
        
        print(f"\n{'='*60}")
        print(f"[ALERT CHECK] Reservoir: {reservoir.nom}")
        print(f"[ALERT CHECK] Current Level: {current_level_percentage:.1f}%")
        print(f"[ALERT CHECK] Capacity: {reservoir.niveau_actuel}L / {reservoir.capacite_max}L")
        print(f"[ALERT CHECK] Thresholds: Low < 20%, High > 90%")
        print(f"{'='*60}\n")
        
        alert_sent = await alert_service.check_and_alert(
            reservoir_id=reservoir_id,
            reservoir_name=reservoir.nom,
            current_level_percentage=current_level_percentage
        )
        
        if alert_sent:
            print(f"[ALERT] ✅ Alert email sent successfully!")
        else:
            print(f"[ALERT] ℹ️ No alert sent (level normal or cooldown active)")
    except Exception as e:
        print(f"[ALERT ERROR] Failed to check/send alert: {e}")
        import traceback
        traceback.print_exc()
    
    # Send MQTT command to ESP32 to control pump
    print(f"\n{'='*80}")
    print(f"[MQTT DEBUG] Starting MQTT command process...")
    print(f"{'='*80}")
    
    try:
        from app.services.mqtt_service import mqtt_service
        
        print(f"[MQTT DEBUG] MQTT service imported successfully")
        print(f"[MQTT DEBUG] MQTT connected: {mqtt_service.connected}")
        print(f"[MQTT DEBUG] Number of flux in list: {len(flux_list)}")
        
        # Check if any flux was applied
        if flux_list:
            last_flux = flux_list[-1]
            print(f"[MQTT DEBUG] Last flux type: {last_flux.type}")
            print(f"[MQTT DEBUG] Reservoir ID: {reservoir_id}")
            
            # Import FluxType enum for comparison
            from app.models.reservoir import FluxType
            
            if last_flux.type == FluxType.ENTREE or last_flux.type == "entrée":
                print(f"[MQTT DEBUG] 🚰 Flux ENTREE detected - Sending pump_on command...")
                # Turn pump ON for inflow (5 seconds duration)
                result = mqtt_service.publish_pump_command(reservoir_id, "pump_on", duration=5000)
                if result:
                    print(f"[MQTT DEBUG] ✅ pump_on command sent successfully!")
                    print(f"[MQTT DEBUG] Topic: reservoir/{reservoir_id}/command")
                    print(f"[MQTT DEBUG] Payload: {{'action': 'pump_on', 'duration': 5000}}")
                else:
                    print(f"[MQTT DEBUG] ❌ Failed to send pump_on command")
                    
            elif last_flux.type == FluxType.SORTIE or last_flux.type == "sortie":
                print(f"[MQTT DEBUG] 🚰 Flux SORTIE detected - Sending pump_off command...")
                # Turn pump OFF for outflow
                result = mqtt_service.publish_pump_command(reservoir_id, "pump_off")
                if result:
                    print(f"[MQTT DEBUG] ✅ pump_off command sent successfully!")
                    print(f"[MQTT DEBUG] Topic: reservoir/{reservoir_id}/command")
                    print(f"[MQTT DEBUG] Payload: {{'action': 'pump_off'}}")
                else:
                    print(f"[MQTT DEBUG] ❌ Failed to send pump_off command")
            else:
                print(f"[MQTT DEBUG] ⚠️ Unknown flux type: {last_flux.type}")
        else:
            print(f"[MQTT DEBUG] ⚠️ No flux in list - skipping MQTT command")
            
    except Exception as e:
        print(f"[MQTT ERROR] ❌ Exception occurred: {e}")
        import traceback
        traceback.print_exc()
    
    print(f"{'='*80}")
    print(f"[MQTT DEBUG] MQTT command process completed")
    print(f"{'='*80}\n")
    
    return {
        "reservoir": reservoir.model_dump(),
        "evenements": [e.model_dump() for e in tous_evenements],
        "statistiques": stats.model_dump()
    }


@router.get("/{reservoir_id}/statistiques", response_model=Statistiques)
async def get_statistiques(reservoir_id: str):
    """Récupère les statistiques d'un réservoir"""
    reservoir = await ReservoirService.get_reservoir(reservoir_id)
    if not reservoir:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Réservoir non trouvé"
        )
    
    evenements = await EvenementService.get_evenements_by_reservoir(reservoir_id, limit=1000)
    stats = await SimulationService.calculer_statistiques(reservoir_id, evenements)
    
    return stats

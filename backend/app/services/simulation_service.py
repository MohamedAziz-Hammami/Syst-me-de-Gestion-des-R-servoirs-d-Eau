"""
Service de simulation du réservoir
"""
from typing import List, Optional
from datetime import datetime
from app.models.reservoir import (
    Reservoir, Flux, Evenement, EvenementType, 
    Statistiques, FluxType
)
from app.database.mongodb import get_database


class SimulationService:
    """Service pour gérer les simulations de réservoir"""
    
    @staticmethod
    async def appliquer_flux(reservoir: Reservoir, flux: Flux) -> tuple:
        """
        Applique un flux d'eau au réservoir et retourne le réservoir mis à jour
        et la liste des événements générés
        """
        evenements = []
        niveau_avant = reservoir.niveau_actuel
        volume_change = flux.debit * flux.duree
        
        # Calculer le nouveau niveau
        if flux.type == FluxType.ENTREE:
            nouveau_niveau = min(reservoir.niveau_actuel + volume_change, reservoir.capacite_max)
        else:  # SORTIE
            nouveau_niveau = max(reservoir.niveau_actuel - volume_change, 0.0)
        
        niveau_apres = nouveau_niveau
        volume_effectif = niveau_apres - niveau_avant
        
        # Mettre à jour le réservoir
        reservoir.niveau_actuel = niveau_apres
        
        # Créer événement de flux
        type_evenement = EvenementType.REMPLISSAGE if flux.type == FluxType.ENTREE else EvenementType.VIDANGE
        evenement = Evenement(
            reservoir_id=reservoir.id,
            type=type_evenement,
            date=datetime.now(),
            niveau_avant=niveau_avant,
            niveau_apres=niveau_apres,
            volume_change=volume_effectif,
            message=f"{flux.type.capitalize()} de {abs(volume_effectif):.2f}L ({flux.debit}L/min pendant {flux.duree}min)"
        )
        evenements.append(evenement)
        
        # Vérifier les alertes
        if niveau_apres >= reservoir.seuil_max:
            alerte = Evenement(
                reservoir_id=reservoir.id,
                type=EvenementType.ALERTE_DEBORDEMENT,
                date=datetime.now(),
                niveau_avant=niveau_avant,
                niveau_apres=niveau_apres,
                volume_change=0.0,
                message=f"⚠️ Risque de débordement! Niveau: {niveau_apres:.2f}L / {reservoir.seuil_max:.2f}L"
            )
            evenements.append(alerte)
        
        if niveau_apres <= reservoir.seuil_min:
            alerte = Evenement(
                reservoir_id=reservoir.id,
                type=EvenementType.ALERTE_NIVEAU_CRITIQUE,
                date=datetime.now(),
                niveau_avant=niveau_avant,
                niveau_apres=niveau_apres,
                volume_change=0.0,
                message=f"🚨 Niveau critique bas! Niveau: {niveau_apres:.2f}L / {reservoir.seuil_min:.2f}L"
            )
            evenements.append(alerte)
        
        return reservoir, evenements
    
    @staticmethod
    async def calculer_statistiques(
        reservoir_id: str,
        evenements: List[Evenement]
    ) -> Statistiques:
        """Calcule les statistiques à partir des événements"""
        if not evenements:
            return Statistiques()
        
        volume_total_entre = 0.0
        volume_total_sorti = 0.0
        nombre_alertes = 0
        somme_niveaux = 0.0
        nombre_mesures = 0
        
        # Calculer les totaux
        for event in evenements:
            if event.type == EvenementType.REMPLISSAGE:
                volume_total_entre += event.volume_change
            elif event.type == EvenementType.VIDANGE:
                volume_total_sorti += abs(event.volume_change)
            elif event.type in [EvenementType.ALERTE_DEBORDEMENT, EvenementType.ALERTE_NIVEAU_CRITIQUE]:
                nombre_alertes += 1
            
            # Calculer niveau moyen (en prenant la moyenne des niveaux après)
            somme_niveaux += event.niveau_apres
            nombre_mesures += 1
        
        niveau_moyen = somme_niveaux / nombre_mesures if nombre_mesures > 0 else 0.0
        
        # Calculer la durée totale (approximative basée sur les événements)
        if len(evenements) > 1:
            duree_totale = int((evenements[-1].date - evenements[0].date).total_seconds() / 60)
        else:
            duree_totale = 0
        
        consommation_nette = volume_total_entre - volume_total_sorti
        
        return Statistiques(
            volume_total_entre=volume_total_entre,
            volume_total_sorti=volume_total_sorti,
            nombre_alertes=nombre_alertes,
            niveau_moyen=niveau_moyen,
            duree_totale=duree_totale,
            consommation_nette=consommation_nette,
            nombre_evenements=len(evenements)
        )


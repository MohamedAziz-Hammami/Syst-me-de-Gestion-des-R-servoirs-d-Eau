/**
 * Types TypeScript pour l'application
 */

export enum FluxType {
  ENTREE = "entrée",
  SORTIE = "sortie"
}

export enum EvenementType {
  ALERTE_DEBORDEMENT = "Risque de débordement",
  ALERTE_NIVEAU_CRITIQUE = "Niveau critique bas",
  REMPLISSAGE = "Remplissage",
  VIDANGE = "Vidange",
  SIMULATION_DEBUT = "Début de simulation",
  SIMULATION_FIN = "Fin de simulation"
}

export interface SensorData {
  temperature: number;
  humidity: number;
  gas_level: number;
  current: number;
  voltage: number;
  power: number;
  water_depth_cm: number;
  water_level_percent: number;
  last_updated: string;
}

export interface DeviceStatus {
  pump: string;
  fan: string;
}

export interface Reservoir {
  id?: string;
  nom?: string;
  capacite_max: number;
  niveau_actuel: number;
  seuil_min: number;
  seuil_max: number;
  admin_id?: string;
  date_creation?: string;
  sensor_data?: SensorData;
  device_status?: DeviceStatus;
  // Legacy fields for backward compatibility
  temperature?: number; // °C
  gas_level?: number; // ppm
  humidity?: number; // %
  pressure?: number; // bar
  ph_level?: number; // pH
  turbidity?: number; // NTU
  flow_rate?: number; // L/min
  power_consumption?: number; // kWh
}

export interface Flux {
  id?: string;
  type: FluxType;
  debit: number;
  duree: number;
  reservoir_id?: string;
  date?: string;
  volume_total?: number;
}

export interface FluxCreate {
  type: FluxType;
  debit: number;
  duree: number;
}

export interface Evenement {
  id?: string;
  reservoir_id?: string;
  type: EvenementType;
  date: string;
  niveau_avant: number;
  niveau_apres: number;
  volume_change: number;
  message?: string;
}

export interface Statistiques {
  volume_total_entre: number;
  volume_total_sorti: number;
  nombre_alertes: number;
  niveau_moyen: number;
  duree_totale: number;
  consommation_nette: number;
  nombre_evenements: number;
}

export interface SimulationResponse {
  reservoir: Reservoir;
  evenements: Evenement[];
  flux_applique?: Flux;
}

export interface User {
  id?: string;
  email: string;
  first_name: string;
  last_name: string;
  date_creation?: string;
}


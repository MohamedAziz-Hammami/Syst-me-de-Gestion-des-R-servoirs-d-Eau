/**
 * Service API pour communiquer avec le backend
 */
import axios, { AxiosError } from 'axios';
import type {
  Reservoir,
  FluxCreate,
  Evenement,
  Statistiques,
  SimulationResponse
} from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 secondes
});

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs globalement
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Timeout: La requête a pris trop de temps');
    } else if (error.response) {
      // Le serveur a répondu avec un code d'erreur
      console.error('Erreur API:', error.response.status, error.response.data);
    } else if (error.request) {
      // La requête a été faite mais aucune réponse n'a été reçue
      console.error('Aucune réponse du serveur. Vérifiez que le backend est démarré.');
    }
    return Promise.reject(error);
  }
);

// Gestion des réservoirs
export const reservoirApi = {
  create: async (reservoir: Omit<Reservoir, 'id'>): Promise<Reservoir> => {
    try {
      const response = await api.post<Reservoir>('/api/reservoirs/', reservoir);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création du réservoir:', error);
      throw error;
    }
  },

  getAll: async (): Promise<Reservoir[]> => {
    const response = await api.get<Reservoir[]>('/api/reservoirs/');
    return response.data;
  },

  getById: async (id: string): Promise<Reservoir> => {
    try {
      const response = await api.get<Reservoir>(`/api/reservoirs/${id}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Réservoir non trouvé');
      }
      throw error;
    }
  },

  update: async (id: string, reservoir: Reservoir): Promise<Reservoir> => {
    const response = await api.put<Reservoir>(`/api/reservoirs/${id}`, reservoir);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/reservoirs/${id}`);
  },

  getEvents: async (id: string): Promise<Evenement[]> => {
    try {
      const response = await api.get<Evenement[]>(`/api/evenements/reservoir/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching events:', error);
      return [];
    }
  },
};

// Simulation
export const simulationApi = {
  applyFlux: async (reservoirId: string, flux: FluxCreate): Promise<SimulationResponse> => {
    const response = await api.post<SimulationResponse>(
      `/api/simulation/${reservoirId}/flux`,
      flux
    );
    return response.data;
  },

  applyMultipleFlux: async (
    reservoirId: string,
    fluxList: FluxCreate[]
  ): Promise<SimulationResponse & { statistiques: Statistiques }> => {
    const response = await api.post<SimulationResponse & { statistiques: Statistiques }>(
      `/api/simulation/${reservoirId}/flux/multiple`,
      fluxList
    );
    return response.data;
  },

  getStatistiques: async (reservoirId: string): Promise<Statistiques> => {
    const response = await api.get<Statistiques>(
      `/api/simulation/${reservoirId}/statistiques`
    );
    return response.data;
  },
};

// Événements
export const evenementApi = {
  getAll: async (limit: number = 500): Promise<Evenement[]> => {
    const response = await api.get<Evenement[]>('/api/evenements/', {
      params: { limit }
    });
    return response.data;
  },

  getByReservoir: async (reservoirId: string, limit: number = 100): Promise<Evenement[]> => {
    const response = await api.get<Evenement[]>(
      `/api/evenements/reservoir/${reservoirId}`,
      { params: { limit } }
    );
    return response.data;
  },
};

// Authentification
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  id?: string;
  email: string;
  first_name: string;
  last_name: string;
  date_creation?: string;
}

// Intercepteur pour ajouter le token aux requêtes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: async (data: RegisterData): Promise<User> => {
    const response = await api.post<User>('/api/auth/register', {
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      password: data.password,
    });
    return response.data;
  },

  login: async (credentials: LoginCredentials): Promise<TokenResponse> => {
    const response = await api.post<TokenResponse>('/api/auth/login/json', credentials);
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/api/auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },
};

// Paramètres
export interface Settings {
  theme: string;
  notifications: boolean;
  language: string;
}


export const settingsApi = {
  getSettings: async (): Promise<Settings> => {
    const response = await api.get<Settings>('/api/settings/');
    return response.data;
  },

  updateSettings: async (settings: Settings): Promise<{ message: string; settings: Settings }> => {
    const response = await api.put<{ message: string; settings: Settings }>('/api/settings/', settings);
    return response.data;
  },
};

// Urgences Techniques
export interface UrgenceTechnique {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  reservoir_id: string;
  reservoir_name: string;
  urgence_type: 'critique' | 'haute' | 'moyenne' | 'basse';
  titre: string;
  description: string;
  status: 'en_attente' | 'en_cours' | 'resolu';
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  resolved_by?: string;
}

export interface UrgenceTechniqueCreate {
  reservoir_id: string;
  urgence_type: 'critique' | 'haute' | 'moyenne' | 'basse';
  titre: string;
  description: string;
}

export interface UrgenceTechniqueUpdate {
  status: 'en_attente' | 'en_cours' | 'resolu';
  resolved_by?: string;
}

export interface UrgenceTechniqueStatistics {
  total: number;
  en_attente: number;
  en_cours: number;
  resolu: number;
  critique: number;
  haute: number;
  moyenne: number;
  basse: number;
}

export const urgenceApi = {
  createUrgence: async (urgence: UrgenceTechniqueCreate): Promise<UrgenceTechnique> => {
    const response = await api.post<UrgenceTechnique>('/api/urgences', urgence);
    return response.data;
  },

  getAllUrgences: async (status?: string, urgence_type?: string): Promise<UrgenceTechnique[]> => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (urgence_type) params.append('urgence_type', urgence_type);
    const response = await api.get<UrgenceTechnique[]>(`/api/urgences?${params.toString()}`);
    return response.data;
  },

  getUrgencesByUser: async (userId: string): Promise<UrgenceTechnique[]> => {
    const response = await api.get<UrgenceTechnique[]>(`/api/urgences/user/${userId}`);
    return response.data;
  },

  getUrgencesByReservoir: async (reservoirId: string): Promise<UrgenceTechnique[]> => {
    const response = await api.get<UrgenceTechnique[]>(`/api/urgences/reservoir/${reservoirId}`);
    return response.data;
  },

  getUrgenceById: async (urgenceId: string): Promise<UrgenceTechnique> => {
    const response = await api.get<UrgenceTechnique>(`/api/urgences/${urgenceId}`);
    return response.data;
  },

  updateUrgenceStatus: async (urgenceId: string, update: UrgenceTechniqueUpdate): Promise<UrgenceTechnique> => {
    const response = await api.patch<UrgenceTechnique>(`/api/urgences/${urgenceId}/status`, update);
    return response.data;
  },

  getStatistics: async (): Promise<UrgenceTechniqueStatistics> => {
    const response = await api.get<UrgenceTechniqueStatistics>('/api/urgences/statistics');
    return response.data;
  },
};

export default api;


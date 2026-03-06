/**
 * Simulation API Service
 * Handles simulation-related API calls
 */

import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Get auth token
const getAuthToken = () => {
    const token = localStorage.getItem('token');
    return token ? `Bearer ${token}` : '';
};

export const simulationApi = {
    /**
     * Apply a single flux to a reservoir
     */
    async applyFlux(reservoirId: string, fluxData: any) {
        const response = await axios.post(
            `${API_URL}/simulation/${reservoirId}/flux`,
            fluxData,
            {
                headers: {
                    Authorization: getAuthToken(),
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
    },

    /**
     * Apply multiple flux to a reservoir
     */
    async applyMultipleFlux(reservoirId: string, fluxList: any[]) {
        const response = await axios.post(
            `${API_URL}/simulation/${reservoirId}/flux/multiple`,
            { flux_list: fluxList },
            {
                headers: {
                    Authorization: getAuthToken(),
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data;
    },

    /**
     * Get simulation statistics
     */
    async getStatistics(reservoirId: string) {
        const response = await axios.get(
            `${API_URL}/simulation/${reservoirId}/statistiques`,
            {
                headers: {
                    Authorization: getAuthToken(),
                },
            }
        );
        return response.data;
    },
};

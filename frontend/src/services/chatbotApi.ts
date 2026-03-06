import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/chatbot';

export interface ChatMessage {
    message: string;
    context?: Record<string, any>;
}

export interface ChatResponse {
    response: string;
    type: string;
    data?: any;
    suggestions?: string[];
}

export const chatbotApi = {
    async sendMessage(message: string, context?: Record<string, any>): Promise<ChatResponse> {
        const response = await axios.post(`${API_BASE_URL}/query`, {
            message,
            context
        });
        return response.data;
    },

    async getSuggestions(): Promise<string[]> {
        const response = await axios.get(`${API_BASE_URL}/suggestions`);
        return response.data.suggestions;
    },

    async predict(reservoirId: string, daysAhead: number = 7): Promise<any> {
        const response = await axios.post(`${API_BASE_URL}/predict`, {
            reservoir_id: reservoirId,
            days_ahead: daysAhead
        });
        return response.data;
    },

    async analyze(reservoirId: string, days: number = 7): Promise<any> {
        const response = await axios.get(`${API_BASE_URL}/analyze/${reservoirId}`, {
            params: { days }
        });
        return response.data;
    },

    async getRecommendation(reservoirId: string): Promise<any> {
        const response = await axios.get(`${API_BASE_URL}/recommendation/${reservoirId}`);
        return response.data;
    },

    async getOverview(): Promise<any> {
        const response = await axios.get(`${API_BASE_URL}/overview`);
        return response.data;
    }
};

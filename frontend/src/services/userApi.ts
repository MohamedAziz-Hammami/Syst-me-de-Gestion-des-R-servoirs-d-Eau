import axios from 'axios';

const API_URL = 'http://localhost:8000/api/simple-users';

// Create axios instance with auth interceptor
const apiClient = axios.create({
    baseURL: 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to all requests
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface SimpleUser {
    id: string;
    nom: string;
    email: string;
    admin_id: string;
    created_at: string;
    updated_at: string;
    is_active: boolean;
}

export interface SimpleUserCreate {
    nom: string;
    email: string;
    password: string;
}

export interface SimpleUserUpdate {
    nom?: string;
    email?: string;
    password?: string;
}

export const simpleUserApi = {
    async getAll(): Promise<SimpleUser[]> {
        const response = await apiClient.get(API_URL);
        return response.data;
    },

    async create(user: SimpleUserCreate): Promise<SimpleUser> {
        const response = await apiClient.post(API_URL, user);
        return response.data;
    },

    async update(id: string, user: SimpleUserUpdate): Promise<SimpleUser> {
        const response = await apiClient.put(`${API_URL}/${id}`, user);
        return response.data;
    },

    async delete(id: string): Promise<void> {
        await apiClient.delete(`${API_URL}/${id}`);
    },

    async generatePassword(): Promise<string> {
        const response = await apiClient.post(`${API_URL}/generate-password`);
        return response.data.password;
    },
};

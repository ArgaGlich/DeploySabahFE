import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://web-production-940cb.up.railway.app';

const apiClient = axios.create({
    baseURL: API_URL,
});

// Auto-inject JWT token on every request
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('sipena_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auto-redirect to login on 401/403
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            localStorage.removeItem('sipena_token');
            localStorage.removeItem('sipena_user');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

export default apiClient;

// services/api.js
// Centralized API Client with Automatic Token Management
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_BASE,
    timeout: 30000, // 30 seconds timeout
    headers: {
        'Content-Type': 'application/json'
    }
});

// ✅ REQUEST INTERCEPTOR - Automatically attach token to all requests
apiClient.interceptors.request.use(
    (config) => {
        // ✅ Use sessionStorage for tab-specific authentication
        const token = sessionStorage.getItem('token');
        const schoolId = sessionStorage.getItem('schoolId');

        // Log for debugging
        if (import.meta.env.DEV) {
            console.log(`📡 Request to: ${config.url} | Token exists: ${!!token}`);
        }

        // Automatically attach Authorization header if token exists
        if (token) {
            config.headers = config.headers || {};
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        // For MASTER users accessing a specific school
        if (schoolId) {
            config.headers['x-school-id'] = schoolId;
        }

        return config;
    },
    (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// ✅ RESPONSE INTERCEPTOR - Automatically handle common errors
apiClient.interceptors.response.use(
    (response) => {
        // Log successful response in development
        if (import.meta.env.DEV) {
            console.log('✅ API Response:', response.config.url, response.status);
        }
        return response;
    },
    (error) => {
        const { response } = error;

        if (response) {
            switch (response.status) {
                case 401:
                    // Unauthorized - Token expired or invalid
                    console.error('🔒 Unauthorized - Redirecting to login');
                    // ✅ Clear sessionStorage for tab-specific auth
                    sessionStorage.removeItem('token');
                    sessionStorage.removeItem('user');
                    sessionStorage.removeItem('schoolId');

                    // Redirect to login page
                    if (window.location.pathname !== '/login') {
                        window.location.href = '/login';
                    }
                    break;

                case 403:
                    // Forbidden - Insufficient permissions
                    console.error('🚫 Access Denied:', response.data?.message);
                    alert(response.data?.message || 'Access denied. You do not have permission to perform this action.');
                    break;

                case 404:
                    console.error('❌ Not Found:', response.config.url);
                    break;

                case 500:
                    console.error('💥 Server Error:', response.data?.message);
                    alert('Server error occurred. Please try again later.');
                    break;

                default:
                    console.error(`❌ Error ${response.status}:`, response.data?.message);
            }
        } else if (error.request) {
            // Request was made but no response received
            console.error('🌐 Network Error - No response from server');
            alert('Network error. Please check your internet connection.');
        } else {
            // Something else happened
            console.error('❌ Error:', error.message);
        }

        return Promise.reject(error);
    }
);

// Export the configured axios instance
export default apiClient;

// Export convenient method aliases
export const api = {
    get: (url, config) => apiClient.get(url, config),
    post: (url, data, config) => apiClient.post(url, data, config),
    put: (url, data, config) => apiClient.put(url, data, config),
    patch: (url, data, config) => apiClient.patch(url, data, config),
    delete: (url, config) => apiClient.delete(url, config),
};

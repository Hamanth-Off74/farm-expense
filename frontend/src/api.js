import axios from 'axios';

// Live production API endpoint configuration
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export default api;

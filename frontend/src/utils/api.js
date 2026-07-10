import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 60000, // 60 seconds to allow for Render free tier cold starts
});

// Request interceptor — attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    if (error.response?.status === 429) {
      // 429 handled silently — individual components show inline error messages
      console.warn('⚠️ Rate limit hit (429). Please wait before retrying.');
    }
    return Promise.reject(error);
  }
);

// ── Auth ────────────────────────────────────
export const registerUser  = (data) => API.post('/auth/register', data);
export const loginUser     = (data) => API.post('/auth/login', data);
export const getMe         = ()     => API.get('/auth/me');

// ── Products ────────────────────────────────
export const getProducts   = (params) => API.get('/products', { params });
export const getProduct    = (id)     => API.get(`/products/${id}`);
export const createProduct = (data)   => API.post('/products', data);
export const updateProduct = (id, d)  => API.put(`/products/${id}`, d);
export const deleteProduct = (id)     => API.delete(`/products/${id}`);

// ── Search ───────────────────────────────────
export const searchProducts    = (params) => API.get('/search', { params });
export const searchSuggestions = (q)      => API.get('/search/suggestions', { params: { q } });

// ── Health ───────────────────────────────────
export const getHealth = () => API.get('/health');

export default API;

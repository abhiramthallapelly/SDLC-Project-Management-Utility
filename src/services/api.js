import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';
const API_KEY = 'sdlc_secure_api_key_2026';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
  },
});

export default api;

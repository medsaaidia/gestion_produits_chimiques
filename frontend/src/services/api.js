import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('chimica_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      // ne pas boucler si on est déjà sur login
      if (location.pathname !== '/login') {
        localStorage.removeItem('chimica_token');
        localStorage.removeItem('chimica_user');
        // laisser le router gérer
      }
    }
    return Promise.reject(err);
  }
);

export default api;

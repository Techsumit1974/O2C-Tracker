import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000/api' });

// Attach token from localStorage on every request automatically
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('o2c_user');
  if (stored) {
    const user = JSON.parse(stored);
    if (user?.token) {
      config.headers['Authorization'] = `Bearer ${user.token}`;
    }
  }
  return config;
});

export const authAPI = {
  login:    (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  me:       ()  => api.get('/auth/me'),
};

export const ordersAPI = {
  getAll:   (params) => api.get('/orders', { params }),
  getOne:   (id)     => api.get(`/orders/${id}`),
  create:   (d)      => api.post('/orders', d),
  update:   (id, d)  => api.put(`/orders/${id}`, d),
  advance:  (id, d)  => api.patch(`/orders/${id}/advance`, d),
  delete:   (id)     => api.delete(`/orders/${id}`),
};

export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

export default api;
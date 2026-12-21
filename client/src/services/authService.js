
import api from './api';

const authService = {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  async getCurrentAdmin() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await api.patch('/auth/profile', profileData);
    return response.data;
  },

  async changePassword(passwordData) {
    const response = await api.patch('/auth/password', passwordData);
    return response.data;
  },
};

export default authService;

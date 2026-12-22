import api from './api';

const userService = {
  async getUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data;
  },

  async getUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  async createUser(userData) {
    const response = await api.post('/users', userData);
    return response.data;
  },

  async updateUser(id, userData) {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  async deactivateUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  async activateUser(id) {
    const response = await api.patch(`/users/${id}/activate`);
    return response.data;
  },
};

export default userService;

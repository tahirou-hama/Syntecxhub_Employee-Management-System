import api from './api';

const dashboardService = {
  async getOverview() {
    const [
      employeesResponse,
      activeResponse,
      inactiveResponse,
      categoriesResponse,
      recentResponse,
    ] = await Promise.all([
      api.get('/employees', {
        params: { page: 1, limit: 1 },
      }),
      api.get('/employees', {
        params: { page: 1, limit: 1, status: 'active' },
      }),
      api.get('/employees', {
        params: { page: 1, limit: 1, status: 'inactive' },
      }),
      api.get('/categories'),
      api.get('/employees', {
        params: { page: 1, limit: 5 },
      }),
    ]);

    return {
      totalEmployees: employeesResponse.data.totalEmployees,
      activeEmployees: activeResponse.data.totalEmployees,
      inactiveEmployees: inactiveResponse.data.totalEmployees,
      totalCategories: categoriesResponse.data.count,
      recentEmployees: recentResponse.data.data,
    };
  },
};

export default dashboardService;

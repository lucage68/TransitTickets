import axiosInstance from './axiosInstance';

export const reportAPI = {
  getDashboard: () => axiosInstance.get('/reports/dashboard'),
  getTicketReport: (params) => axiosInstance.get('/reports/tickets', { params }),
  getDailySalesReport: (params) => axiosInstance.get('/reports/daily-sales', { params }),
};

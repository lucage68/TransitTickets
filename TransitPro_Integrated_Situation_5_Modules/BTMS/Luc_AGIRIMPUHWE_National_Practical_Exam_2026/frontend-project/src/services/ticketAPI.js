import axiosInstance from './axiosInstance';

export const ticketAPI = {
  getAll: () => axiosInstance.get('/tickets'),
  getOne: (id) => axiosInstance.get(`/tickets/${id}`),
  create: (data) => axiosInstance.post('/tickets', data),
  update: (id, data) => axiosInstance.put(`/tickets/${id}`, data),
  remove: (id) => axiosInstance.delete(`/tickets/${id}`),
};
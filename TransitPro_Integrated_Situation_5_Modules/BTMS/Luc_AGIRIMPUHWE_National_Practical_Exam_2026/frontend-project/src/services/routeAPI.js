import axiosInstance from './axiosInstance';

export const routeAPI = {
  getAll: () => axiosInstance.get('/routes'),
  getOne: (id) => axiosInstance.get(`/routes/${id}`),
  create: (data) => axiosInstance.post('/routes', data),
  update: (id, data) => axiosInstance.put(`/routes/${id}`, data),
  remove: (id) => axiosInstance.delete(`/routes/${id}`),
};
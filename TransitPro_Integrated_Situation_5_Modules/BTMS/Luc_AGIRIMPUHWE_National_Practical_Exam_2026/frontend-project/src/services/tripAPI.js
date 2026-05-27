import axiosInstance from './axiosInstance';

export const tripAPI = {
  getAll: () => axiosInstance.get('/trips'),
  getOne: (id) => axiosInstance.get(`/trips/${id}`),
  create: (data) => axiosInstance.post('/trips', data),
  update: (id, data) => axiosInstance.put(`/trips/${id}`, data),
  remove: (id) => axiosInstance.delete(`/trips/${id}`),
};
import axiosInstance from './axiosInstance';

export const busAPI = {
  getAll: () => axiosInstance.get('/buses'),
  getOne: (id) => axiosInstance.get(`/buses/${id}`),
  create: (data) => axiosInstance.post('/buses', data),
  update: (id, data) => axiosInstance.put(`/buses/${id}`, data),
  remove: (id) => axiosInstance.delete(`/buses/${id}`),
};
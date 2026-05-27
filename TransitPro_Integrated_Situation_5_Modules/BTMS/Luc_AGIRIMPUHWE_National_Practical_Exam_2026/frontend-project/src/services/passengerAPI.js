import axiosInstance from './axiosInstance';

export const passengerAPI = {
  getAll: () => axiosInstance.get('/passengers'),
  getOne: (id) => axiosInstance.get(`/passengers/${id}`),
  create: (data) => axiosInstance.post('/passengers', data),
  update: (id, data) => axiosInstance.put(`/passengers/${id}`, data),
  remove: (id) => axiosInstance.delete(`/passengers/${id}`),
};
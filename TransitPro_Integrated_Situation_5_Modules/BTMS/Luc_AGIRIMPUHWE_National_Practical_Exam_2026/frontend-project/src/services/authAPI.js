import axiosInstance from './axiosInstance';

export const authAPI = {
  login: (data) => axiosInstance.post('/auth/login', data),
  logout: () => axiosInstance.post('/auth/logout'),
  getMe: () => axiosInstance.get('/auth/me'),
  register: (data) => axiosInstance.post('/auth/register', data),
  resetPassword: (data) => axiosInstance.post('/auth/reset-password', data),
};
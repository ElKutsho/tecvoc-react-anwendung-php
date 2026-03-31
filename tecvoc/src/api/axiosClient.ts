import axios from 'axios';
import config from '../config';

const axiosClient = axios.create({
  baseURL: config.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.request.use((req) => {
  const token = localStorage.getItem(config.tokenKey);
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const token = localStorage.getItem(config.tokenKey);
      if (token) {
        localStorage.removeItem(config.tokenKey);
        localStorage.removeItem(config.userKey);
        window.location.href = '/';
      }
    }
    return Promise.reject(err);
  }
);

export default axiosClient;

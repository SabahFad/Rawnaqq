import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor: إضافة التوكن تلقائياً ──────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rawnaq_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // FormData (رفع صور): لازم نشيل Content-Type الثابت عشان المتصفح
    // يحدد multipart/form-data; boundary=... بنفسه تلقائياً وبشكل صحيح
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: معالجة انتهاء الجلسة ─────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('rawnaq_token');
      localStorage.removeItem('rawnaq_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
import axiosInstance from './axios';

// تسجيل مستخدم جديد
export const registerUser = async (userData) => {
  const { data } = await axiosInstance.post('/auth/register', userData);
  return data;
};

// تسجيل الدخول
export const loginUser = async (credentials) => {
  const { data } = await axiosInstance.post('/auth/login', credentials);
  return data;
};

// جلب بيانات المستخدم الحالي
export const getMe = async () => {
  const { data } = await axiosInstance.get('/auth/me');
  return data;
};

// تحديث بيانات الملف الشخصي
export const updateMe = async (profileData) => {
  const { data } = await axiosInstance.put('/auth/me', profileData);
  return data;
};

// تغيير كلمة المرور
export const changePassword = async (passwordData) => {
  const { data } = await axiosInstance.put('/auth/change-password', passwordData);
  return data;
};

// طلب استرجاع كلمة المرور (نسيت كلمة المرور)
export const forgotPassword = async (email) => {
  const { data } = await axiosInstance.post('/auth/forgot-password', { email });
  return data;
};

// إعادة تعيين كلمة المرور عبر التوكن
export const resetPassword = async (token, password) => {
  const { data } = await axiosInstance.put(`/auth/reset-password/${token}`, { password });
  return data;
};
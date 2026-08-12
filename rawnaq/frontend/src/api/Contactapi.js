import axiosInstance from './axios';

// ─── Public: إرسال رسالة تواصل جديدة ─────────────────────────────
export const sendMessage = async (payload) => {
  const { data } = await axiosInstance.post('/contact', payload);
  return data;
};

// ─── Admin: جلب كل رسائل التواصل ──────────────────────────────────
export const getMessages = async (params = {}) => {
  const { data } = await axiosInstance.get('/contact', { params });
  return data;
};

// ─── Admin: جلب رسالة واحدة ────────────────────────────────────────
export const getMessageById = async (id) => {
  const { data } = await axiosInstance.get(`/contact/${id}`);
  return data;
};

// ─── Admin: تعليم رسالة كمقروءة/غير مقروءة ─────────────────────────
export const updateMessageStatus = async (id, isRead) => {
  const { data } = await axiosInstance.patch(`/contact/${id}/read`, { isRead });
  return data;
};

// ─── Admin: حذف رسالة ────────────────────────────────────────────────
export const deleteMessage = async (id) => {
  const { data } = await axiosInstance.delete(`/contact/${id}`);
  return data;
};
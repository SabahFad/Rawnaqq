import axiosInstance from './axios';

// ─── Admin: جلب كل الطلبات ───────────────────────────────────
export const getAllOrders = async (params = {}) => {
  const { data } = await axiosInstance.get('/orders', { params });
  return data;
};

// ─── Admin: إحصائيات الطلبات ─────────────────────────────────
export const getOrderStats = async () => {
  const { data } = await axiosInstance.get('/orders/admin/stats');
  return data;
};

// ─── Admin: تعديل حالة الطلب ─────────────────────────────────
export const updateOrderStatus = async (id, status) => {
  const { data } = await axiosInstance.put(`/orders/${id}/status`, { status });
  return data;
};

// ─── Admin: حذف طلب ───────────────────────────────────────────
export const deleteOrder = async (id) => {
  const { data } = await axiosInstance.delete(`/orders/${id}`);
  return data;
};

// ─── User: طلباتي ─────────────────────────────────────────────
export const getMyOrders = async () => {
  const { data } = await axiosInstance.get('/orders/my');
  return data;
};

// ─── User: جلب طلب واحد ───────────────────────────────────────
export const getOrderById = async (id) => {
  const { data } = await axiosInstance.get(`/orders/${id}`);
  return data;
};

// ─── User: إنشاء طلب جديد ──────────────────────────────────────
export const createOrder = async (orderData) => {
  const { data } = await axiosInstance.post('/orders', orderData);
  return data;
};
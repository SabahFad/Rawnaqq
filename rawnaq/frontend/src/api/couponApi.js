import axiosInstance from './axios';

// ─── User: التحقق من صلاحية كوبون عند الدفع ──────────────────────
export const validateCoupon = async (code, orderAmount) => {
  const { data } = await axiosInstance.post('/coupons/validate', { code, orderAmount });
  return data;
};

// ─── Admin: جلب كل الكوبونات ──────────────────────────────────────
export const getCoupons = async (params = {}) => {
  const { data } = await axiosInstance.get('/coupons', { params });
  return data;
};

// ─── Admin: جلب كوبون واحد ─────────────────────────────────────────
export const getCouponById = async (id) => {
  const { data } = await axiosInstance.get(`/coupons/${id}`);
  return data;
};

// ─── Admin: إنشاء كوبون جديد ────────────────────────────────────────
export const createCoupon = async (couponData) => {
  const { data } = await axiosInstance.post('/coupons', couponData);
  return data;
};

// ─── Admin: تعديل كوبون ─────────────────────────────────────────────
export const updateCoupon = async (id, couponData) => {
  const { data } = await axiosInstance.put(`/coupons/${id}`, couponData);
  return data;
};

// ─── Admin: حذف كوبون ────────────────────────────────────────────────
export const deleteCoupon = async (id) => {
  const { data } = await axiosInstance.delete(`/coupons/${id}`);
  return data;
};

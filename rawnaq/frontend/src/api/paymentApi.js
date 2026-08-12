import axiosInstance from './axios';

// ─── إنشاء جلسة دفع Stripe لطلب موجود مسبقاً ─────────────────
export const createCheckoutSession = async (orderId) => {
  const { data } = await axiosInstance.post('/payments/create-checkout-session', { orderId });
  return data; // { url }
};
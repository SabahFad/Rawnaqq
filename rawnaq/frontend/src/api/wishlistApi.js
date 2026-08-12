import axiosInstance from './axios';

// ─── جلب قائمة أمنيات المستخدم الحالي (مع بيانات المنتجات) ───────
export const getWishlist = async () => {
  const { data } = await axiosInstance.get('/auth/wishlist');
  return data;
};

// ─── تبديل حالة منتج بقائمة الأمنيات (إضافة إن لم يكن موجوداً / إزالة إن كان موجوداً) ───
export const toggleWishlist = async (productId) => {
  const { data } = await axiosInstance.post(`/auth/wishlist/${productId}`);
  return data;
};
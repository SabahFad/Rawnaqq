import axiosInstance from './axios';

export const getProducts = async (params = {}) => {
  const { data } = await axiosInstance.get('/products', { params });
  return data;
};

export const getProductById = async (id) => {
  const { data } = await axiosInstance.get(`/products/${id}`);
  return data;
};

export const getFeaturedProducts = async () => {
  const { data } = await axiosInstance.get('/products/featured');
  return data;
};

export const getNewArrivals = async () => {
  const { data } = await axiosInstance.get('/products/new-arrivals');
  return data;
};

// ─── جلب المنتجات يلي عليها خصم (discountPercent > 0) ───────
export const getOffers = async () => {
  const { data } = await axiosInstance.get('/products', {
    params: { limit: 8, sort: 'newest' },
  });
  const list = data.products ?? data;
  return Array.isArray(list) ? list.filter((p) => p.discountPercent > 0) : [];
};

export const addReview = async (id, reviewData) => {
  const { data } = await axiosInstance.post(`/products/${id}/reviews`, reviewData);
  return data;
};

// ─── Admin: جلب كل المنتجات (بدون فلتر isActive) مع ترقيم صفحات ──
export const getAllProductsAdmin = async (params = {}) => {
  const { data } = await axiosInstance.get('/products/admin/all', { params });
  return data;
};

// ─── Admin: إنشاء منتج جديد (FormData لدعم رفع الصور) ────────────
export const createProduct = async (formData) => {
  const { data } = await axiosInstance.post('/products', formData);
  return data;
};

// ─── Admin: تعديل منتج (FormData لدعم رفع/استبدال الصور) ─────────
export const updateProduct = async (id, formData) => {
  const { data } = await axiosInstance.put(`/products/${id}`, formData);
  return data;
};

// ─── Admin: حذف منتج ──────────────────────────────────────────────
export const deleteProduct = async (id) => {
  const { data } = await axiosInstance.delete(`/products/${id}`);
  return data;
};
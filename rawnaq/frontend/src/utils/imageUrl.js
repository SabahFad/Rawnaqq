const API_URL =
  import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export const getImageUrl = (img) => {
  if (!img) return '/placeholder.png';
  if (img.startsWith('http')) return img;
  // الباك يحفظ الصور كـ "/uploads/filename.jpg" — نضيف الـ origin فقط
  return `${API_URL}${img.startsWith('/') ? '' : '/'}${img}`;
};
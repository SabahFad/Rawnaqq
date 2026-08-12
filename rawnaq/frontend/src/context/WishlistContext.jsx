import { createContext, useState, useEffect, useCallback } from 'react';
import {
  getWishlist as fetchWishlist,
  toggleWishlist as toggleWishlistApi,
} from '../api/wishlistApi';
import useAuth from '../hooks/useAuth';

export const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);

  // ─── تحميل قائمة الأمنيات من السيرفر ─────────────────────────
  // (فقط لو المستخدم مسجّل دخول — القائمة مرتبطة بالحساب وليست بالمتصفح)
  const loadWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWishlist();
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  // ─── هل منتج معيّن موجود بالقائمة؟ ───────────────────────────
  const isInWishlist = useCallback(
    (productId) => items.some((p) => p._id === productId),
    [items]
  );

  // ─── إضافة/إزالة منتج (toggle) ───────────────────────────────
  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        return { success: false, requiresAuth: true };
      }
      try {
        const res = await toggleWishlistApi(productId);
        // إعادة تحميل القائمة كاملة (مع بيانات المنتجات) بعد التبديل
        await loadWishlist();
        return { success: true, added: res.added, message: res.message };
      } catch (err) {
        return {
          success: false,
          message: err.response?.data?.message || 'تعذّر تحديث قائمة الأمنيات',
        };
      }
    },
    [isAuthenticated, loadWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        count: items.length,
        isInWishlist,
        toggleWishlist,
        refreshWishlist: loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
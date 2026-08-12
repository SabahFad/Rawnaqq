import { createContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, getMe } from '../api/authApi';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'rawnaq_token';
const USER_KEY  = 'rawnaq_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // ─── تحميل المستخدم عند بدء التطبيق ────────────────────────
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await getMe();
        setUser(res.data);  // الباك بيرجع { success, data: {...} }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // ─── تسجيل الدخول ────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      const res = await loginUser(credentials);
      // res = { success, data: { _id, name, email, role, ... }, token }
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data));
      setUser(res.data);
      return res;
    } catch (err) {
      const message = err.response?.data?.message || 'حدث خطأ أثناء تسجيل الدخول';
      setError(message);
      throw new Error(message);
    }
  }, []);

  // ─── تسجيل حساب جديد ─────────────────────────────────────────
  const register = useCallback(async (userData) => {
    setError(null);
    try {
      const res = await registerUser(userData);
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data));
      setUser(res.data);
      return res;
    } catch (err) {
      const message = err.response?.data?.message || 'حدث خطأ أثناء إنشاء الحساب';
      setError(message);
      throw new Error(message);
    }
  }, []);

  // ─── تسجيل الخروج ────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setError(null);
  }, []);

  // ─── تحديث بيانات المستخدم محلياً ───────────────────────────
  const updateUser = useCallback((updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
    const stored = localStorage.getItem(USER_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      localStorage.setItem(USER_KEY, JSON.stringify({ ...parsed, ...updatedData }));
    }
  }, []);

  const isAdmin         = user?.role === 'admin';
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        updateUser,
        setError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
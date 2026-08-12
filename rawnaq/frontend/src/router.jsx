import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import Home            from './pages/Home';
import Products        from './pages/Products';
import ProductDetail   from './pages/ProductDetail';
import Cart            from './pages/Cart';
import Checkout        from './pages/Checkout';
import PaymentSuccess  from './pages/PaymentSuccess';
import PaymentCancel   from './pages/PaymentCancel';
import Orders          from './pages/Orders';
import Wishlist        from './pages/Wishlist';
import Profile         from './pages/Profile';
import Login           from './pages/Login';
import Register        from './pages/Register';
import ForgotPassword  from './pages/ForgotPassword';
import ResetPassword   from './pages/ResetPassword';
import Contact         from './pages/Contact';

// Admin Pages
import Dashboard       from './pages/admin/Dashboard';
import AdminProducts   from './pages/admin/AdminProducts';
import AdminOrders     from './pages/admin/AdminOrders';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCoupons    from './pages/admin/AdminCoupons';
import AdminUsers      from './pages/admin/AdminUsers';
import AdminContact    from './pages/admin/AdminContact';
import AdminLayout     from './components/admin/AdminLayout';

// Route Guards
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/common/ProtectedRoute';

// Layout عام يتضمن Navbar
const RootLayout = () => (
  <>
    <Navbar />
    <main style={{ flex: 1 }}>
      <Outlet />
    </main>
    <Footer />
  </>
);

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // ─── Public ─────────────────────────────────────────────
      { path: '/',             element: <Home /> },
      { path: '/products',     element: <Products /> },
      { path: '/products/:id', element: <ProductDetail /> },
      { path: '/contact',      element: <Contact /> },

      // ─── Guest Only ──────────────────────────────────────────
      {
        element: <GuestRoute />,
        children: [
          { path: '/login',    element: <Login /> },
          { path: '/register', element: <Register /> },
          { path: '/forgot-password',       element: <ForgotPassword /> },
          { path: '/reset-password/:token', element: <ResetPassword /> },
        ],
      },

      // ─── Protected ───────────────────────────────────────────
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/cart',     element: <Cart /> },
          { path: '/checkout', element: <Checkout /> },
          { path: '/payment/success', element: <PaymentSuccess /> },
          { path: '/payment/cancel',  element: <PaymentCancel /> },
          { path: '/orders',   element: <Orders /> },
          { path: '/wishlist', element: <Wishlist /> },
          { path: '/profile',  element: <Profile /> },
        ],
      },

      // ─── Admin ───────────────────────────────────────────────
      {
        path: '/admin',
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true,        element: <Dashboard /> },
              { path: 'products',   element: <AdminProducts /> },
              { path: 'orders',     element: <AdminOrders /> },
              { path: 'categories', element: <AdminCategories /> },
              { path: 'coupons',    element: <AdminCoupons /> },
              { path: 'users',      element: <AdminUsers /> },
              { path: 'contact-messages', element: <AdminContact /> },
            ],
          },
        ],
      },

      // ─── 404 ─────────────────────────────────────────────────
      {
        path: '*',
        element: (
          <div style={{ textAlign: 'center', padding: '80px 20px', direction: 'rtl' }}>
            <h1 style={{ fontSize: '64px', color: '#c2185b', margin: '0 0 16px' }}>404</h1>
            <p style={{ fontSize: '18px', color: '#888', marginBottom: '24px' }}>الصفحة غير موجودة</p>
            <a href="/" style={{
                background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
                color: '#fff', textDecoration: 'none',
                borderRadius: '12px', padding: '12px 28px',
                fontSize: '15px', fontWeight: 700,
              }}>العودة للرئيسية</a>
          </div>
        ),
      },
    ],
  },
]);

const AppRouter = () => <RouterProvider router={router} />;

export default AppRouter;
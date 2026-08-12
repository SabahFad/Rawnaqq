import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { path: '/admin',            label: 'لوحة المعلومات', icon: '📊', end: true },
  { path: '/admin/products',   label: 'المنتجات',        icon: '🛍️' },
  { path: '/admin/orders',     label: 'الطلبات',          icon: '📦' },
  { path: '/admin/categories', label: 'الأقسام',          icon: '🗂️' },
  { path: '/admin/coupons',    label: 'الكوبونات',        icon: '🎟️' },
  { path: '/admin/users',      label: 'المستخدمين',       icon: '👥' },
  { path: '/admin/contact-messages', label: 'رسائل التواصل', icon: '✉️' },
];

const AdminSidebar = ({ onNavigate }) => {
  const location = useLocation();

  const isActive = (item) =>
    item.end ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <nav
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        padding: '20px 14px',
        height: '100%',
        direction: 'rtl',
      }}
    >
      <div
        style={{
          fontSize: '18px',
          fontWeight: 900,
          color: 'var(--primary)',
          padding: '0 10px 18px',
        }}
      >
        ⚙️ لوحة التحكم
      </div>

      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '14.5px',
              fontWeight: active ? 800 : 600,
              color: active ? '#fff' : 'var(--text-primary)',
              background: active ? 'var(--gradient)' : 'transparent',
              textDecoration: 'none',
              transition: 'background 0.2s',
            }}
          >
            <span style={{ fontSize: '17px' }}>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default AdminSidebar;
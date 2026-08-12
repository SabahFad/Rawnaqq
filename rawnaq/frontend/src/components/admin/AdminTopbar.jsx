import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const AdminTopbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      style={{
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '0 20px',
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-light)',
        direction: 'rtl',
      }}
    >
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="فتح القائمة"
        style={{
          display: 'none',
          width: '38px',
          height: '38px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-light)',
          background: 'var(--bg-light)',
          fontSize: '18px',
          cursor: 'pointer',
        }}
        className="admin-menu-btn"
      >
        ☰
      </button>

      <div style={{ flex: 1 }} />

      <Link
        to="/"
        style={{
          fontSize: '13.5px',
          fontWeight: 700,
          color: 'var(--text-secondary)',
          textDecoration: 'none',
        }}
      >
        ↩ العودة للمتجر
      </Link>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          paddingRight: '14px',
          marginRight: '4px',
          borderRight: '1px solid var(--border-light)',
        }}
      >
        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            background: 'var(--gradient)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '14px',
          }}
        >
          {user?.name?.charAt(0) || 'A'}
        </div>
        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {user?.name || 'الأدمن'}
        </span>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        style={{
          padding: '9px 16px',
          borderRadius: 'var(--radius-sm)',
          border: 'none',
          background: 'var(--bg-light)',
          color: 'var(--primary-dark)',
          fontWeight: 700,
          fontSize: '13.5px',
          cursor: 'pointer',
        }}
      >
        تسجيل خروج
      </button>
    </header>
  );
};

export default AdminTopbar;
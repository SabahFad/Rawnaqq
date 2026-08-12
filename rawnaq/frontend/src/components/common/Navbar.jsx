import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';
import useWishlist from '../../hooks/useWishlist';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen,    setMenuOpen]    = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => { setMenuOpen(false); setProfileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleLogout = () => { logout(); navigate('/'); };

  const linkStyle = (path) => ({
    fontSize: '14.5px',
    fontWeight: isActive(path) ? 800 : 600,
    color: isActive(path) ? 'var(--primary)' : 'var(--text-secondary)',
    textDecoration: 'none',
    padding: '8px 4px',
    borderBottom: isActive(path) ? '2.5px solid var(--primary)' : '2.5px solid transparent',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  });

  const mobileLinkStyle = (path) => ({
    display: 'block',
    padding: '14px 22px',
    fontSize: '15px',
    fontWeight: isActive(path) ? 800 : 600,
    color: isActive(path) ? 'var(--primary)' : 'var(--text-primary)',
    textDecoration: 'none',
    background: isActive(path) ? 'var(--bg-light)' : 'transparent',
    borderRight: isActive(path) ? '3px solid var(--primary)' : '3px solid transparent',
    transition: 'all 0.2s',
  });

  const iconBtnStyle = (active) => ({
    position: 'relative',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: '42px', height: '42px',
    borderRadius: 'var(--radius-pill)',
    background: active ? 'var(--bg-light)' : 'transparent',
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '19px',
    transition: 'background 0.2s',
  });

  const iconBadgeStyle = {
    position: 'absolute', top: '0px', left: '0px',
    background: 'var(--primary)', color: '#fff',
    fontSize: '10px', fontWeight: 800,
    width: '18px', height: '18px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
  };

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, right: 0, left: 0, zIndex: 1000,
        background: 'rgba(255,248,250,0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border-light)',
        height: '72px',
        display: 'flex', alignItems: 'center',
        direction: 'rtl',
      }}>
        <div style={{
          maxWidth: '1280px', margin: '0 auto', padding: '0 24px', width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '18px',
        }}>

          {/* اللوجو */}
          <Link to="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '24px' }}>🌸</span>
              <div>
                <span style={{
                  fontSize: '20px', fontWeight: 900,
                  background: 'var(--gradient)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  lineHeight: 1,
                }}>
                  رونق
                </span>
                <span style={{
                  display: 'block', fontSize: '8.5px', color: 'var(--gold)',
                  fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
                }}>
                  Cosmetics
                </span>
              </div>
            </div>
          </Link>

          {/* روابط Desktop */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flex: 1, justifyContent: 'center' }} className="desktop-nav">
            <Link to="/"         style={linkStyle('/')}>الرئيسية</Link>
            <Link to="/products" style={linkStyle('/products')}>أقسام المتجر</Link>
            <Link to="/products" style={linkStyle('/offers')}>تخفيضات وعروض</Link>
            <Link to="/contact"  style={linkStyle('/contact')}>تواصل معنا</Link>
            {isAdmin && <Link to="/admin" style={linkStyle('/admin')}>لوحة التحكم</Link>}
          </div>

          {/* أيقونات اليمين */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <Link to="/wishlist" style={iconBtnStyle(isActive('/wishlist'))} aria-label="قائمة الأمنيات">
              ♥
              {wishlistCount > 0 && (
                <span style={iconBadgeStyle}>
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            <Link to="/cart" style={iconBtnStyle(isActive('/cart'))}>
              🛒
              {itemCount > 0 && (
                <span style={iconBadgeStyle}>
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    background: profileOpen ? 'var(--bg-light)' : 'transparent',
                    border: 'none', borderRadius: 'var(--radius-pill)',
                    padding: '6px 10px', cursor: 'pointer',
                    fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)',
                    fontFamily: 'inherit', transition: 'background 0.2s',
                  }}
                >
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: 'var(--gradient)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: '13px', fontWeight: 700, flexShrink: 0,
                  }}>
                    {user?.name?.charAt(0) || 'م'}
                  </div>
                  <span className="hide-mobile" style={{ maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>

                {profileOpen && (
                  <div style={{
                    position: 'absolute', top: '50px', left: 0, minWidth: '210px',
                    background: '#fff', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)', overflow: 'hidden',
                    zIndex: 100, boxShadow: 'var(--shadow-lg)', animation: 'fadeIn 0.15s ease',
                  }}>
                    {[
                      { to: '/profile',  label: 'الملف الشخصي',   icon: '👤' },
                      { to: '/orders',   label: 'طلباتي',         icon: '📦' },
                      { to: '/wishlist', label: 'قائمة الأمنيات', icon: '♥' },
                      ...(isAdmin ? [{ to: '/admin', label: 'لوحة التحكم', icon: '⚙️' }] : []),
                    ].map((item) => (
                      <Link key={item.to} to={item.to} style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '12px 18px', fontSize: '13.5px', fontWeight: 600,
                        color: 'var(--text-primary)', textDecoration: 'none', transition: 'background 0.15s',
                      }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-light)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <span>{item.icon}</span>{item.label}
                      </Link>
                    ))}
                    <div style={{ borderTop: '1px solid var(--border-light)' }}>
                      <button onClick={handleLogout} style={{
                        display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                        padding: '12px 18px', fontSize: '13.5px', fontWeight: 600,
                        color: 'var(--error)', background: 'none', border: 'none',
                        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'right', transition: 'background 0.15s',
                      }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#fdf0f0'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <span>🚪</span>تسجيل الخروج
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link to="/login" style={{
                  fontSize: '13px', fontWeight: 800, color: 'var(--primary)', textDecoration: 'none',
                  padding: '8px 18px', border: '2px solid var(--primary)', borderRadius: 'var(--radius-pill)', transition: 'all 0.2s',
                }}>
                  دخول
                </Link>
                <Link to="/register" className="hide-mobile" style={{
                  fontSize: '13px', fontWeight: 800, color: '#fff', textDecoration: 'none',
                  padding: '8px 18px', background: 'var(--gradient)', borderRadius: 'var(--radius-pill)',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  تسجيل
                </Link>
              </div>
            )}

            <button onClick={() => setMenuOpen((v) => !v)} className="mobile-menu-btn" style={{
              display: 'none', background: 'none', border: 'none', fontSize: '22px',
              cursor: 'pointer', padding: '4px', color: 'var(--text-primary)', lineHeight: 1,
            }} aria-label="القائمة">
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div style={{ position: 'fixed', top: '72px', right: 0, left: 0, bottom: 0, background: 'rgba(43,22,32,0.4)', zIndex: 999 }} onClick={() => setMenuOpen(false)}>
          <div style={{
            background: '#fff', width: '280px', marginRight: 'auto', height: '100%',
            overflowY: 'auto', direction: 'rtl', animation: 'fadeIn 0.2s ease',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '20px', background: 'var(--gradient)', color: '#fff' }}>
              {isAuthenticated ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(255,255,255,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 700,
                  }}>
                    {user?.name?.charAt(0) || 'م'}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '14px', margin: 0 }}>{user?.name}</p>
                    <p style={{ fontSize: '11px', opacity: 0.8, margin: 0 }}>{user?.email}</p>
                  </div>
                </div>
              ) : (
                <p style={{ fontWeight: 800, fontSize: '16px', margin: 0 }}>🌸 رونق كوزمتيكس</p>
              )}
            </div>

            <div style={{ paddingTop: '8px' }}>
              <Link to="/"         style={mobileLinkStyle('/')}>🏠 الرئيسية</Link>
              <Link to="/products" style={mobileLinkStyle('/products')}>💄 أقسام المتجر</Link>
              <Link to="/cart"     style={mobileLinkStyle('/cart')}>🛒 السلة {itemCount > 0 && `(${itemCount})`}</Link>
              <Link to="/wishlist" style={mobileLinkStyle('/wishlist')}>♥ قائمة الأمنيات {wishlistCount > 0 && `(${wishlistCount})`}</Link>
              {isAuthenticated && (
                <>
                  <Link to="/orders"  style={mobileLinkStyle('/orders')}>📦 طلباتي</Link>
                  <Link to="/profile" style={mobileLinkStyle('/profile')}>👤 الملف الشخصي</Link>
                  {isAdmin && <Link to="/admin" style={mobileLinkStyle('/admin')}>⚙️ لوحة التحكم</Link>}
                </>
              )}
              <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '8px', paddingTop: '8px' }}>
                {isAuthenticated ? (
                  <button onClick={handleLogout} style={{
                    display: 'block', width: '100%', textAlign: 'right', padding: '14px 22px',
                    fontSize: '15px', fontWeight: 600, color: 'var(--error)', background: 'none',
                    border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  }}>
                    🚪 تسجيل الخروج
                  </button>
                ) : (
                  <>
                    <Link to="/login"    style={mobileLinkStyle('/login')}>🔑 تسجيل الدخول</Link>
                    <Link to="/register" style={mobileLinkStyle('/register')}>✨ إنشاء حساب</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav  { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .hide-mobile  { display: none !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>

      <div style={{ height: '72px' }} />
    </>
  );
};

export default Navbar;
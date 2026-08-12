import { Link } from 'react-router-dom';

const Footer = () => (
  <footer
    style={{
      background: 'var(--bg-dark)',
      color: 'var(--text-on-dark)',
      direction: 'rtl',
    }}
  >
    {/* ─── القسم الرئيسي ─── */}
    <div
      className="container"
      style={{ padding: '60px 20px 40px' }}
    >
      <div
        className="footer-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.6fr 1fr 1fr 1.2fr',
          gap: '48px',
        }}
      >
        {/* العلامة التجارية */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '18px',
            }}
          >
            <span style={{ fontSize: '28px' }}>🌸</span>
            <div>
              <span
                style={{
                  fontSize: '22px',
                  fontWeight: 900,
                  background: 'var(--gradient)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  lineHeight: 1,
                }}
              >
                رونق
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: '8.5px',
                  color: 'var(--gold)',
                  fontWeight: 700,
                  letterSpacing: '3px',
                  textTransform: 'uppercase',
                }}
              >
                Cosmetics
              </span>
            </div>
          </div>

          <p
            style={{
              fontSize: '13.5px',
              color: 'rgba(241,231,218,0.6)',
              lineHeight: 1.8,
              maxWidth: '240px',
              margin: '0 0 22px',
            }}
          >
            وجهتكِ الأولى لمستحضرات التجميل الفاخرة والمنتجات الأصلية المختارة بعناية.
          </p>

          {/* أيقونات التواصل */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              { icon: '📘', label: 'فيسبوك', href: '#' },
              { icon: '📸', label: 'إنستغرام', href: '#' },
              { icon: '🐦', label: 'تويتر', href: '#' },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  border: '1px solid rgba(241,231,218,0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '17px',
                  transition: 'border-color 0.2s, background 0.2s',
                  textDecoration: 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.background = 'rgba(224,69,122,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(241,231,218,0.18)';
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* روابط سريعة */}
        <div>
          <h5
            style={{
              fontSize: '14px',
              fontWeight: 800,
              color: 'var(--text-on-dark)',
              marginBottom: '20px',
              letterSpacing: '0.5px',
            }}
          >
            روابط سريعة
          </h5>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { to: '/',          label: 'الرئيسية' },
              { to: '/products',  label: 'أقسام المتجر' },
              { to: '/products',  label: 'تخفيضات وعروض' },
              { to: '/contact',   label: 'تواصل معنا' },
            ].map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  style={{
                    fontSize: '13.5px',
                    color: 'rgba(241,231,218,0.6)',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(241,231,218,0.6)')}
                >
                  ← {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* حسابي */}
        <div>
          <h5
            style={{
              fontSize: '14px',
              fontWeight: 800,
              color: 'var(--text-on-dark)',
              marginBottom: '20px',
            }}
          >
            حسابي
          </h5>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { to: '/profile', label: 'الملف الشخصي' },
              { to: '/orders',  label: 'طلباتي' },
              { to: '/cart',    label: 'سلة التسوق' },
              { to: '/login',   label: 'تسجيل الدخول' },
            ].map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  style={{
                    fontSize: '13.5px',
                    color: 'rgba(241,231,218,0.6)',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(241,231,218,0.6)')}
                >
                  ← {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* تواصل معنا */}
        <div>
          <h5
            style={{
              fontSize: '14px',
              fontWeight: 800,
              color: 'var(--text-on-dark)',
              marginBottom: '20px',
            }}
          >
            تواصل معنا
          </h5>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              fontSize: '13px',
              color: 'rgba(241,231,218,0.6)',
              lineHeight: 1.7,
            }}
          >
            <p style={{ margin: 0, display: 'flex', gap: '8px' }}>
              <span>📧</span> rawnaq@example.com
            </p>
            <p style={{ margin: 0, display: 'flex', gap: '8px' }}>
              <span>📞</span> 059-xxx-xxxx
            </p>
            <p style={{ margin: 0, display: 'flex', gap: '8px' }}>
              <span>📍</span> فلسطين
            </p>
          </div>

          {/* نشرة بريدية بسيطة */}
          <div style={{ marginTop: '24px' }}>
            <p
              style={{
                fontSize: '12.5px',
                color: 'rgba(241,231,218,0.5)',
                marginBottom: '10px',
              }}
            >
              اشتركي في نشرتنا البريدية
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="email"
                placeholder="بريدكِ الإلكتروني"
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid rgba(241,231,218,0.18)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--text-on-dark)',
                  fontSize: '12.5px',
                  fontFamily: 'inherit',
                  outline: 'none',
                  direction: 'rtl',
                }}
              />
              <button
                style={{
                  padding: '9px 16px',
                  background: 'var(--gradient)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  whiteSpace: 'nowrap',
                }}
              >
                اشتركي
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* ─── فاصل ─── */}
    <div
      style={{
        borderTop: '1px solid rgba(241,231,218,0.1)',
        padding: '18px 20px',
        textAlign: 'center',
        fontSize: '12px',
        color: 'rgba(241,231,218,0.35)',
      }}
    >
      © {new Date().getFullYear()} رونق كوزمتيكس — جميع الحقوق محفوظة 🌸
    </div>

    <style>{`
      @media (max-width: 1024px) {
        .footer-grid {
          grid-template-columns: 1fr 1fr !important;
        }
      }
      @media (max-width: 600px) {
        .footer-grid {
          grid-template-columns: 1fr !important;
          gap: 32px !important;
        }
      }
    `}</style>
  </footer>
);

export default Footer;
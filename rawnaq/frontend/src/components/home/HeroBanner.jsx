import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const slides = [
  {
    id: 1,
    badge: '✦ مجموعة الصيف الجديدة',
    title: 'جمالكِ',
    titleAccent: 'أولويتنا',
    subtitle: 'اكتشفي أحدث مستحضرات التجميل الفاخرة المختارة بعناية لكِ',
    cta: 'تسوّقي الآن',
    ctaLink: '/products',
    img: '/img/hero-1.png',
  },
  {
    id: 2,
    badge: '⭐ عروض حصرية',
    title: 'خصومات',
    titleAccent: 'لا تفوّتيها',
    subtitle: 'وفّري حتى 50% على أفضل العلامات التجارية العالمية',
    cta: 'اكتشفي العروض',
    ctaLink: '/products',
    img: '/img/hero-2.png',
  },
  {
    
    id: 3,
    badge: '🌹 العناية بالبشرة',
    title: 'بشرة',
    titleAccent: 'مشرقة دائماً',
    subtitle: 'مجموعة متكاملة من منتجات العناية لبشرة صحية ومتألقة',
    cta: 'تصفّحي المنتجات',
    ctaLink: '/products',
    img: '/img/hero-3.png',
  },
];

const HeroBanner = () => {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => goTo((current + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [current]);

  const goTo = (idx) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 400);
    setCurrent(idx);
  };

  const slide = slides[current];

  return (
    <>
      <section
        style={{
          background: 'var(--gradient-soft)',
          minHeight: 'clamp(380px, 52vw, 540px)',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          position: 'relative',
          borderRadius: 'var(--radius-xl)',
          margin: '20px auto 0',
          maxWidth: 'calc(var(--max-width) - 40px)',
        }}
        className="container"
      >
        {/* زخرفة دائرة خلفية */}
        <div
          style={{
            position: 'absolute',
            width: '420px',
            height: '420px',
            borderRadius: '50%',
            background: 'rgba(224,69,122,0.08)',
            top: '-140px',
            left: '-120px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            border: '2px solid var(--gold-light)',
            bottom: '40px',
            right: '8%',
            pointerEvents: 'none',
          }}
        />

        <div style={{ width: '100%', padding: '0 40px', position: 'relative', zIndex: 1 }}>
          <div
            className="hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              alignItems: 'center',
              gap: '32px',
              minHeight: 'clamp(320px, 46vw, 480px)',
            }}
          >
            {/* النص */}
            <div
              style={{
                opacity: isAnimating ? 0 : 1,
                transform: isAnimating ? 'translateY(12px)' : 'translateY(0)',
                transition: 'opacity 0.4s, transform 0.4s',
              }}
            >
              {/* Badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  background: '#fff',
                  color: 'var(--primary)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '7px 18px',
                  fontSize: '13px',
                  fontWeight: 700,
                  marginBottom: '22px',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {slide.badge}
              </div>

              <h1
                style={{
                  fontSize: 'clamp(34px, 4.6vw, 58px)',
                  fontWeight: 900,
                  lineHeight: 1.15,
                  margin: '0 0 16px',
                  color: 'var(--text-primary)',
                }}
              >
                {slide.title}{' '}
                <span
                  style={{
                    background: 'var(--gradient)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {slide.titleAccent}
                </span>
              </h1>

              <p
                style={{
                  fontSize: 'clamp(14px, 1.6vw, 17px)',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.75,
                  marginBottom: '30px',
                  maxWidth: '420px',
                }}
              >
                {slide.subtitle}
              </p>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link
                  to={slide.ctaLink}
                  style={{
                    background: 'var(--gradient)',
                    color: '#fff',
                    padding: '15px 36px',
                    borderRadius: 'var(--radius-pill)',
                    fontWeight: 800,
                    fontSize: '15px',
                    textDecoration: 'none',
                    boxShadow: 'var(--shadow-md)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    display: 'inline-block',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                  }}
                >
                  {slide.cta}
                </Link>
                <Link
                  to="/products"
                  style={{
                    border: '2px solid var(--primary)',
                    color: 'var(--primary)',
                    background: '#fff',
                    padding: '13px 30px',
                    borderRadius: 'var(--radius-pill)',
                    fontWeight: 700,
                    fontSize: '15px',
                    textDecoration: 'none',
                    transition: 'all 0.2s',
                    display: 'inline-block',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--primary)';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#fff';
                    e.currentTarget.style.color = 'var(--primary)';
                  }}
                >
                  كل المنتجات
                </Link>
              </div>

              {/* نقاط التنقل */}
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '34px',
                  alignItems: 'center',
                }}
              >
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    aria-label={`الشريحة ${i + 1}`}
                    style={{
                      width: i === current ? '26px' : '8px',
                      height: '8px',
                      borderRadius: 'var(--radius-pill)',
                      border: 'none',
                      background:
                        i === current
                          ? 'var(--primary)'
                          : 'rgba(224,69,122,0.25)',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* الصورة */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
              }}
            >
              {/* هالة وردية خلف الصورة */}
              <div
                style={{
                  position: 'absolute',
                  width: '300px',
                  height: '300px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(224,69,122,0.14) 0%, transparent 70%)',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              />
              <img
                src={slide.img}
                alt="رونق - مستحضرات تجميل"
                style={{
                  maxHeight: 'clamp(200px, 34vw, 380px)',
                  objectFit: 'contain',
                  position: 'relative',
                  zIndex: 1,
                  opacity: isAnimating ? 0 : 1,
                  transform: isAnimating ? 'scale(0.96)' : 'scale(1)',
                  transition: 'opacity 0.4s, transform 0.4s',
                  filter: 'drop-shadow(0 16px 36px rgba(224,69,122,0.22))',
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              {/* Fallback إيموجي إذا ما فيت الصورة */}
              <div
                style={{
                  display: 'none',
                  width: '260px',
                  height: '260px',
                  borderRadius: '50%',
                  background: 'var(--gradient)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '90px',
                  boxShadow: 'var(--shadow-lg)',
                }}
              >
                💄
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 768px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .hero-grid > div:first-child {
            order: 1;
          }
          .hero-grid > div:last-child {
            order: 0;
          }
        }
      `}</style>
    </>
  );
};

export default HeroBanner;
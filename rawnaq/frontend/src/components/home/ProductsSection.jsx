import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../product/ProductCard';

/* ─── Skeleton card أثناء التحميل ─────────────────────────── */
const ProductCardSkeleton = () => (
  <div
    style={{
      background: '#fff',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      border: '1px solid var(--border-light)',
    }}
  >
    <div
      style={{
        paddingTop: '88%',
        background:
          'linear-gradient(90deg, #fce8f0 25%, #f7d9e8 50%, #fce8f0 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.4s infinite',
      }}
    />
    <div style={{ padding: '16px' }}>
      {[55, 90, 70, 45].map((w, i) => (
        <div
          key={i}
          style={{
            height: i === 1 ? '13px' : '9px',
            width: `${w}%`,
            background:
              'linear-gradient(90deg, #fce8f0 25%, #f7d9e8 50%, #fce8f0 75%)',
            backgroundSize: '200% 100%',
            marginBottom: '10px',
            borderRadius: '4px',
            animation: 'shimmer 1.4s infinite',
          }}
        />
      ))}
    </div>
  </div>
);

/* ─── المكوّن الرئيسي ──────────────────────────────────────── */
const ProductsSection = ({
  title,
  subtitle,
  fetchFn,
  linkTo = '/products',
  linkText = 'عرض الكل',
  emptyIcon = '◆',
  emptyText = 'لا توجد منتجات حالياً',
}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchFn();
        setProducts(Array.isArray(data) ? data : data.products ?? []);
      } catch {
        setError('تعذّر تحميل المنتجات');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <section style={{ padding: '72px 0' }}>
      <div className="container">
        {/* ─── Header ─── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '40px',
            flexWrap: 'wrap',
            gap: '16px',
            borderBottom: '1px solid var(--border)',
            paddingBottom: '20px',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <span className="gold-divider" />
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--gold)',
                  letterSpacing: '2.5px',
                  textTransform: 'uppercase',
                }}
              >
                {subtitle}
              </span>
            </div>
            <h2 style={{ fontSize: 'clamp(26px, 3vw, 36px)', margin: 0 }}>
              {title}
            </h2>
          </div>

          <Link
            to={linkTo}
            style={{
              fontSize: '13.5px',
              fontWeight: 700,
              color: 'var(--primary)',
              border: '2px solid var(--primary)',
              borderRadius: 'var(--radius-pill)',
              padding: '9px 20px',
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--primary)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--primary)';
            }}
          >
            {linkText} ←
          </Link>
        </div>

        {/* ─── Skeleton ─── */}
        {loading && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '20px',
            }}
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* ─── Error ─── */}
        {error && (
          <div
            style={{ textAlign: 'center', padding: '40px', color: 'var(--error)' }}
          >
            <span style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>
              ⚠
            </span>
            {error}
          </div>
        )}

        {/* ─── Empty ─── */}
        {!loading && !error && products.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '60px',
              color: 'var(--text-muted)',
            }}
          >
            <span
              style={{
                fontSize: '36px',
                display: 'block',
                marginBottom: '12px',
                color: 'var(--gold)',
              }}
            >
              {emptyIcon}
            </span>
            <p style={{ fontSize: '15px' }}>{emptyText}</p>
          </div>
        )}

        {/* ─── Grid ─── */}
        {!loading && !error && products.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '20px',
            }}
          >
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
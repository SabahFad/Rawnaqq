import { Link } from 'react-router-dom';
import useWishlist from '../hooks/useWishlist';
import ProductGrid from '../components/product/ProductGrid';

const Wishlist = () => {
  const { items, loading } = useWishlist();

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 20px 60px', direction: 'rtl' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--primary)', margin: '0 0 6px' }}>
        ♥ قائمة الأمنيات
      </h1>
      <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: '28px' }}>
        المنتجات التي أعجبتكِ وحفظتِها لوقت لاحق ({items.length})
      </p>

      <ProductGrid
        products={items}
        loading={loading}
        emptyMessage="قائمة أمنياتكِ فارغة حتى الآن"
      />

      {!loading && items.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '4px' }}>
          <Link
            to="/products"
            style={{
              display: 'inline-block',
              marginTop: '10px',
              background: 'var(--gradient)',
              color: '#fff',
              padding: '11px 28px',
              borderRadius: 'var(--radius-pill)',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '14px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            تصفّحي المنتجات
          </Link>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
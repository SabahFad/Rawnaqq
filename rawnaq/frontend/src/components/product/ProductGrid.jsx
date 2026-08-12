import ProductCard from './ProductCard';

const shimmer = `
  @keyframes shimmer {
    0%   { background-position: -400px 0; }
    100% { background-position: 400px 0; }
  }
`;

const SkeletonCard = () => (
  <>
    <style>{shimmer}</style>
    <div style={{
      background: '#fff',
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
    }}>
      <div style={{
        paddingTop: '78%',
        background: 'linear-gradient(90deg,#f5eaf0 25%,#fde8f2 50%,#f5eaf0 75%)',
        backgroundSize: '400px 100%',
        animation: 'shimmer 1.4s infinite linear',
      }} />
      <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
        {[40, 75, 55, 35].map((w, i) => (
          <div key={i} style={{
            height: i === 0 ? '10px' : i === 1 ? '14px' : i === 2 ? '14px' : '16px',
            width: `${w}%`,
            background: 'linear-gradient(90deg,#f5eaf0 25%,#fde8f2 50%,#f5eaf0 75%)',
            backgroundSize: '400px 100%',
            animation: 'shimmer 1.4s infinite linear',
            borderRadius: '6px',
          }} />
        ))}
      </div>
    </div>
  </>
);

const ProductGrid = ({ products, loading, emptyMessage }) => {
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
    gap: '20px',
    direction: 'rtl',
  };

  if (loading) {
    return (
      <div style={gridStyle}>
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 20px',
        color: '#999',
        direction: 'rtl',
        animation: 'fadeIn 0.4s ease',
      }}>
        <div style={{ fontSize: '52px', marginBottom: '14px', opacity: 0.6 }}>🌸</div>
        <p style={{ fontSize: '16px', fontWeight: 700, color: '#c2185b', marginBottom: '6px' }}>
          {emptyMessage || 'لا توجد منتجات'}
        </p>
        <p style={{ fontSize: '13px', color: '#bbb' }}>جرّبي تغيير الفلتر أو كلمة البحث</p>
      </div>
    );
  }

  return (
    <div style={gridStyle}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
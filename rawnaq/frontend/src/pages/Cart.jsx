import { Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';

const Cart = () => {
  const { items, clearCart, itemCount } = useCart();

  if (items.length === 0) {
    return (
      <div
        style={{
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          direction: 'rtl',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '72px', marginBottom: '20px' }}>🛒</div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#1a1a1a', margin: '0 0 10px' }}>
          سلة التسوق فارغة
        </h2>
        <p style={{ fontSize: '14px', color: '#888', margin: '0 0 28px' }}>
          لم تضيفي أي منتجات بعد
        </p>
        <Link
          to="/products"
          style={{
            background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '12px',
            padding: '13px 32px',
            fontSize: '15px',
            fontWeight: 700,
          }}
        >
          تسوّقي الآن
        </Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fdf6f9', direction: 'rtl' }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #c2185b 0%, #7b1fa2 100%)',
          padding: '40px 24px 28px',
          textAlign: 'center',
          color: '#fff',
        }}
      >
        <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 6px' }}>
          سلة التسوق
        </h1>
        <p style={{ fontSize: '14px', opacity: 0.85, margin: 0 }}>
          {itemCount} منتج
        </p>
      </div>

      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '28px 20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* قائمة المنتجات */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#1a1a1a' }}>
              المنتجات
            </h2>
            <button
              onClick={clearCart}
              style={{
                background: 'none', border: 'none',
                color: '#e53935', fontSize: '13px',
                cursor: 'pointer', fontWeight: 600,
                fontFamily: 'inherit',
              }}
            >
              مسح الكل ✕
            </button>
          </div>

          {items.map((item) => (
            <CartItem key={item._id} item={item} />
          ))}

          <Link
            to="/products"
            style={{
              textAlign: 'center',
              color: '#c2185b',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
              padding: '12px',
              border: '1.5px dashed #e0b4c8',
              borderRadius: '12px',
              marginTop: '4px',
            }}
          >
            + إضافة المزيد من المنتجات
          </Link>
        </div>

        {/* ملخص الطلب */}
        <div style={{ position: 'sticky', top: '20px' }}>
          <CartSummary />
        </div>
      </div>
    </div>
  );
};

export default Cart;
import useCart from '../../hooks/useCart';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const getImageUrl = (img) => {
  if (!img) return '/placeholder.png';
  if (img.startsWith('http')) return img;
  return `${API_URL}/${img}`;
};

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '16px',
        background: '#fff',
        borderRadius: '14px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
        direction: 'rtl',
      }}
    >
      {/* الصورة */}
      <div
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '10px',
          overflow: 'hidden',
          flexShrink: 0,
          background: '#fafafa',
        }}
      >
        <img
          src={getImageUrl(item.image)}
          alt={item.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => { e.target.src = '/placeholder.png'; }}
        />
      </div>

      {/* التفاصيل */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '11px', color: '#c2185b', fontWeight: 600, margin: '0 0 2px' }}>
          {item.brand}
        </p>
        <h4
          style={{
            fontSize: '14px',
            fontWeight: 700,
            color: '#1a1a1a',
            margin: '0 0 8px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.name}
        </h4>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          {/* التحكم في الكمية */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              border: '1.5px solid #e0b4c8',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            <button
              onClick={() =>
                item.quantity === 1
                  ? removeFromCart(item._id)
                  : updateQuantity(item._id, item.quantity - 1)
              }
              style={{
                width: '30px', height: '30px', border: 'none',
                background: '#fdf6f9', cursor: 'pointer',
                fontSize: '16px', color: '#c2185b', fontWeight: 700,
              }}
            >
              −
            </button>
            <span style={{ padding: '0 12px', fontSize: '14px', fontWeight: 700 }}>
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item._id, item.quantity + 1)}
              disabled={item.quantity >= item.stock}
              style={{
                width: '30px', height: '30px', border: 'none',
                background: item.quantity >= item.stock ? '#f5f5f5' : '#fdf6f9',
                cursor: item.quantity >= item.stock ? 'not-allowed' : 'pointer',
                fontSize: '16px', color: '#c2185b', fontWeight: 700,
              }}
            >
              +
            </button>
          </div>

          {/* السعر */}
          <span style={{ fontSize: '15px', fontWeight: 800, color: '#c2185b' }}>
            ₪{(item.price * item.quantity).toFixed(2)}
          </span>
        </div>
      </div>

      {/* زر الحذف */}
      <button
        onClick={() => removeFromCart(item._id)}
        style={{
          background: 'none', border: 'none',
          color: '#bbb', cursor: 'pointer', fontSize: '18px',
          padding: '4px', lineHeight: 1, flexShrink: 0,
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#e53935'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#bbb'; }}
        title="حذف"
      >
        ✕
      </button>
    </div>
  );
};

export default CartItem;
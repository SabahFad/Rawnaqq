import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import useWishlist from '../../hooks/useWishlist';
import useAuth from '../../hooks/useAuth';

/* ─── مساعد URL الصورة ────────────────────────────────────── */
const API_URL =
  import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const getImageUrl = (img) => {
  if (!img) return '/placeholder.png';
  if (img.startsWith('http')) return img;
  return `${API_URL}${img}`;
};

/* ─── نجوم التقييم ────────────────────────────────────────── */
const StarRating = ({ rating }) => (
  <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span
        key={star}
        style={{
          fontSize: '13px',
          color: star <= Math.round(rating) ? 'var(--gold)' : '#f0d9e3',
        }}
      >
        ★
      </span>
    ))}
    <span
      style={{
        fontSize: '11px',
        color: 'var(--text-muted)',
        marginRight: '3px',
      }}
    >
      ({rating?.toFixed(1) || '0.0'})
    </span>
  </div>
);

/* ─── الكرت الرئيسي ────────────────────────────────────────── */
const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount  = product.discountPercent > 0;
  const inWishlist   = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (wishBusy) return;
    setWishBusy(true);
    await toggleWishlist(product._id);
    setWishBusy(false);
  };

  return (
    <Link to={`/products/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div
        style={{
          background: '#fff',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-light)',
          transition: 'transform 0.22s, box-shadow 0.22s',
          cursor: 'pointer',
          direction: 'rtl',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        }}
      >
        {/* ─── صورة المنتج ─── */}
        <div
          style={{
            position: 'relative',
            paddingTop: '88%',
            background: 'var(--gradient-soft)',
            flexShrink: 0,
          }}
        >
          <img
            src={getImageUrl(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            onError={(e) => {
              e.target.src = '/placeholder.png';
            }}
          />

          {/* ─── زر قائمة الأمنيات ─── */}
          <button
            onClick={handleToggleWishlist}
            aria-label={inWishlist ? 'إزالة من قائمة الأمنيات' : 'إضافة لقائمة الأمنيات'}
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.92)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '16px',
              lineHeight: 1,
              boxShadow: 'var(--shadow-sm)',
              color: inWishlist ? 'var(--primary)' : '#b3a3ac',
              opacity: wishBusy ? 0.6 : 1,
              transition: 'transform 0.15s, color 0.15s',
              zIndex: 2,
            }}
          >
            {inWishlist ? '♥' : '♡'}
          </button>

          {/* ─── Badges ─── */}
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            {hasDiscount && (
              <span
                style={{
                  background: 'var(--gradient)',
                  color: '#fff',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-pill)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                خصم {product.discountPercent}%
              </span>
            )}
            {product.isNewArrival && (
              <span
                style={{
                  background: 'var(--bg-dark)',
                  color: 'var(--gold-light)',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '4px 11px',
                  borderRadius: 'var(--radius-pill)',
                }}
              >
                جديد ✨
              </span>
            )}
          </div>

          {/* ─── نفذ المخزون overlay ─── */}
          {product.stock === 0 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(43,22,32,0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '13px',
                  background: 'rgba(0,0,0,0.45)',
                  padding: '6px 16px',
                  borderRadius: 'var(--radius-pill)',
                }}
              >
                نفذ المخزون
              </span>
            </div>
          )}
        </div>

        {/* ─── معلومات المنتج ─── */}
        <div
          style={{
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            flex: 1,
            textAlign: 'center',
          }}
        >
          {/* البراند */}
          <p
            style={{
              fontSize: '11px',
              color: 'var(--gold)',
              fontWeight: 700,
              margin: 0,
              letterSpacing: '0.5px',
            }}
          >
            {product.brand}
          </p>

          {/* الاسم */}
          <h3
            style={{
              fontSize: '14.5px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              margin: 0,
              lineHeight: '1.45',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              flex: 1,
            }}
          >
            {product.name}
          </h3>

          {/* التقييم */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <StarRating rating={product.rating} />
          </div>

          {/* السعر */}
          <div style={{ marginTop: '4px' }}>
            {hasDiscount && (
              <span
                style={{
                  fontSize: '12.5px',
                  color: 'var(--text-muted)',
                  textDecoration: 'line-through',
                  marginLeft: '8px',
                }}
              >
                ₪{product.price}
              </span>
            )}
            <span
              style={{
                fontSize: '18px',
                fontWeight: 900,
                color: 'var(--primary)',
              }}
            >
              ₪{displayPrice}
            </span>
          </div>

          {/* زر إضافة للسلة */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            style={{
              marginTop: '8px',
              width: '100%',
              background:
                product.stock === 0
                  ? '#e8e0e4'
                  : added
                  ? 'var(--success)'
                  : 'var(--gradient)',
              color: product.stock === 0 ? '#a89aa1' : '#fff',
              border: 'none',
              borderRadius: 'var(--radius-pill)',
              padding: '11px',
              fontSize: '13.5px',
              fontWeight: 800,
              cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.25s',
              boxShadow: product.stock === 0 ? 'none' : 'var(--shadow-sm)',
              fontFamily: 'inherit',
            }}
          >
            {product.stock === 0
              ? 'نفذ المخزون'
              : added
              ? '✓ تمت الإضافة'
              : 'إضافة للسلة'}
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById, addReview } from '../api/productApi';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import useWishlist from '../hooks/useWishlist';
import { getImageUrl } from '../utils/imageUrl';

const StarRating = ({ rating, size = 18 }) => (
  <div style={{ display: 'flex', gap: '2px' }}>
    {[1, 2, 3, 4, 5].map((s) => (
      <span key={s} style={{ fontSize: `${size}px`, color: s <= Math.round(rating) ? '#f4a300' : '#ddd' }}>★</span>
    ))}
  </div>
);

// ─── مُدخل نجوم قابل للنقر لفورم إضافة تقييم ─────────────────────
const StarInput = ({ value, onChange, size = 26 }) => {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          style={{
            fontSize: `${size}px`, cursor: 'pointer', lineHeight: 1,
            color: s <= (hover || value) ? '#f4a300' : '#ddd',
            transition: 'color 0.15s',
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct]             = useState(null);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity]           = useState(1);
  const [addedMsg, setAddedMsg]           = useState(false);
  const [wishBusy, setWishBusy]           = useState(false);

  // ─── فورم إضافة تقييم ────────────────────────────────────────
  const [myRating, setMyRating]           = useState(0);
  const [myComment, setMyComment]         = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError]     = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        setError(err.response?.status === 404 ? 'المنتج غير موجود' : 'حدث خطأ في التحميل');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock === 0) return;
    addToCart(product, quantity);
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 2000);
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (wishBusy) return;
    setWishBusy(true);
    const res = await toggleWishlist(product._id);
    setWishBusy(false);
    if (res.success) {
      showSuccess(res.message);
    } else if (!res.requiresAuth) {
      showError(res.message || 'تعذّر تحديث قائمة الأمنيات');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (myRating === 0) { setReviewError('اختاري تقييم بالنجوم أولاً'); return; }

    setReviewError('');
    setSubmittingReview(true);
    try {
      await addReview(id, { rating: myRating, comment: myComment.trim() });
      showSuccess('تم إضافة تقييمك بنجاح، شكراً لكِ 🌸');
      setMyRating(0);
      setMyComment('');
      // إعادة جلب المنتج لعرض التقييم الجديد والمتوسط المحدث
      const data = await getProductById(id);
      setProduct(data);
    } catch (err) {
      const msg = err.response?.data?.message || 'تعذر إرسال التقييم';
      setReviewError(msg);
      showError(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const alreadyReviewed = Boolean(
    user && product?.reviews?.some((r) => (r.user?._id || r.user) === user._id)
  );

  if (loading) {
    return (
      <div style={{ maxWidth: '1100px', margin: '40px auto', padding: '0 20px', direction: 'rtl' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
          <div style={{ background: '#f0f0f0', borderRadius: '16px', paddingTop: '100%' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '20px' }}>
            {[80, 50, 30, 60, 40].map((w, i) => (
              <div key={i} style={{ height: '18px', background: '#f0f0f0', borderRadius: '6px', width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', direction: 'rtl' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>😕</div>
        <p style={{ fontSize: '18px', color: '#c2185b', fontWeight: 700 }}>{error}</p>
        <button
          onClick={() => navigate('/products')}
          style={{
            marginTop: '16px', background: '#c2185b', color: '#fff',
            border: 'none', borderRadius: '10px', padding: '12px 24px',
            fontSize: '14px', cursor: 'pointer', fontWeight: 600,
          }}
        >
          العودة للمنتجات
        </button>
      </div>
    );
  }

  if (!product) return null;

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount  = product.discountPercent > 0;
  const inWishlist   = isInWishlist(product._id);

  return (
    <div style={{ minHeight: '100vh', background: '#fdf6f9', direction: 'rtl' }}>
      {/* Breadcrumb */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '16px 20px', fontSize: '13px', color: '#888' }}>
        <Link to="/" style={{ color: '#c2185b', textDecoration: 'none' }}>الرئيسية</Link>
        <span style={{ margin: '0 6px' }}>›</span>
        <Link to="/products" style={{ color: '#c2185b', textDecoration: 'none' }}>المنتجات</Link>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: '#555' }}>{product.name}</span>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px 48px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '40px',
          background: '#fff',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
        }}>
          {/* ─── قسم الصور ─────────────────────────────────── */}
          <div>
            <div style={{
              borderRadius: '16px', overflow: 'hidden',
              background: '#fafafa', marginBottom: '12px',
              paddingTop: '100%', position: 'relative',
            }}>
              <img
                src={getImageUrl(product.images?.[selectedImage])}
                alt={product.name}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = '/placeholder.png'; }}
              />
              {hasDiscount && (
                <span style={{
                  position: 'absolute', top: '12px', right: '12px',
                  background: '#e53935', color: '#fff',
                  fontSize: '13px', fontWeight: 700,
                  padding: '4px 10px', borderRadius: '20px',
                }}>
                  -{product.discountPercent}%
                </span>
              )}

              {/* ─── زر قائمة الأمنيات ─── */}
              <button
                onClick={handleToggleWishlist}
                aria-label={inWishlist ? 'إزالة من قائمة الأمنيات' : 'إضافة لقائمة الأمنيات'}
                style={{
                  position: 'absolute', top: '12px', left: '12px',
                  width: '40px', height: '40px', borderRadius: '50%',
                  border: 'none', background: 'rgba(255,255,255,0.92)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: '19px', lineHeight: 1,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.12)',
                  color: inWishlist ? '#c2185b' : '#b3a3ac',
                  opacity: wishBusy ? 0.6 : 1,
                }}
              >
                {inWishlist ? '♥' : '♡'}
              </button>
            </div>

            {product.images?.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {product.images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    style={{
                      width: '64px', height: '64px', borderRadius: '10px',
                      overflow: 'hidden', cursor: 'pointer',
                      border: i === selectedImage ? '2.5px solid #c2185b' : '2px solid #eee',
                      transition: 'border-color 0.2s',
                    }}
                  >
                    <img
                      src={getImageUrl(img)}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = '/placeholder.png'; }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ─── تفاصيل المنتج ──────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '13px', color: '#c2185b', fontWeight: 700, margin: 0 }}>
              {product.brand}
              {product.category && (
                <span style={{ color: '#aaa', fontWeight: 400, marginRight: '8px' }}>
                  · {product.category.name}
                </span>
              )}
            </p>

            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1a1a1a', margin: 0, lineHeight: 1.4 }}>
              {product.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <StarRating rating={product.rating} />
              <span style={{ fontSize: '13px', color: '#888' }}>{product.numReviews} تقييم</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#c2185b' }}>₪{displayPrice}</span>
              {hasDiscount && (
                <span style={{ fontSize: '16px', color: '#aaa', textDecoration: 'line-through' }}>₪{product.price}</span>
              )}
            </div>

            {product.description && (
              <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.8, margin: 0 }}>
                {product.description}
              </p>
            )}

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              background: product.stock > 0 ? '#e8f5e9' : '#ffebee',
              color: product.stock > 0 ? '#2e7d32' : '#c62828',
              borderRadius: '8px', padding: '6px 12px', fontSize: '13px', fontWeight: 600,
            }}>
              {product.stock > 0 ? `✓ متوفر (${product.stock} قطعة)` : '✕ نفذ المخزون'}
            </div>

            {product.stock > 0 && (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', border: '1.5px solid #e0b4c8',
                  borderRadius: '10px', overflow: 'hidden',
                }}>
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{ width: '36px', height: '40px', border: 'none', background: '#fdf6f9', cursor: 'pointer', fontSize: '18px', color: '#c2185b' }}>−</button>
                  <span style={{ padding: '0 16px', fontWeight: 700, fontSize: '15px' }}>{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    style={{ width: '36px', height: '40px', border: 'none', background: '#fdf6f9', cursor: 'pointer', fontSize: '18px', color: '#c2185b' }}>+</button>
                </div>

                <button
                  onClick={handleAddToCart}
                  style={{
                    flex: 1, minWidth: '160px',
                    background: addedMsg
                      ? 'linear-gradient(135deg, #2e7d32, #388e3c)'
                      : 'linear-gradient(135deg, #c2185b, #7b1fa2)',
                    color: '#fff', border: 'none', borderRadius: '12px',
                    padding: '12px 24px', fontSize: '15px', fontWeight: 700,
                    cursor: 'pointer', transition: 'background 0.3s',
                  }}
                >
                  {addedMsg ? '✓ تمت الإضافة!' : '🛒 أضيفي للسلة'}
                </button>

                <button
                  onClick={handleToggleWishlist}
                  style={{
                    width: '48px', height: '44px',
                    background: inWishlist ? '#fdf0f5' : '#fdf6f9',
                    border: `1.5px solid ${inWishlist ? '#c2185b' : '#e0b4c8'}`,
                    borderRadius: '12px', color: inWishlist ? '#c2185b' : '#b3a3ac',
                    fontSize: '19px', cursor: 'pointer', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: wishBusy ? 0.6 : 1,
                  }}
                  aria-label={inWishlist ? 'إزالة من قائمة الأمنيات' : 'إضافة لقائمة الأمنيات'}
                >
                  {inWishlist ? '♥' : '♡'}
                </button>
              </div>
            )}

            {!isAuthenticated && (
              <p style={{ fontSize: '13px', color: '#888' }}>
                <Link to="/login" style={{ color: '#c2185b', fontWeight: 600 }}>سجّلي دخولك</Link>
                {' '}لإتمام الشراء أو حفظ منتجاتكِ المفضّلة
              </p>
            )}
          </div>
        </div>

        {/* ─── قسم التقييمات ────────────────────────────────── */}
        <div style={{
          background: '#fff', borderRadius: '20px',
          padding: '28px', marginTop: '24px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#1a1a1a', margin: '0 0 20px' }}>
            آراء العملاء ({product.numReviews})
          </h2>

          {product.reviews?.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
              {product.reviews.map((review) => (
                <div key={review._id} style={{
                  padding: '16px', background: '#fdf6f9',
                  borderRadius: '12px', borderRight: '3px solid #c2185b',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px' }}>{review.name}</span>
                    <StarRating rating={review.rating} size={14} />
                  </div>
                  {review.comment && (
                    <p style={{ fontSize: '13px', color: '#555', margin: 0, lineHeight: 1.7 }}>
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ─── فورم إضافة تقييم ───────────────────────────── */}
          {isAuthenticated ? (
            alreadyReviewed ? (
              <p style={{ fontSize: '13.5px', color: '#888', background: '#fdf6f9', padding: '12px 16px', borderRadius: '10px' }}>
                ✓ لقد قمتِ بتقييم هذا المنتج من قبل، شكراً لكِ 🌸
              </p>
            ) : (
              <form onSubmit={handleSubmitReview} style={{
                borderTop: product.reviews?.length > 0 ? '1px solid #f0dce8' : 'none',
                paddingTop: product.reviews?.length > 0 ? '24px' : 0,
              }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1a1a1a', margin: '0 0 12px' }}>
                  أضيفي تقييمكِ
                </h3>
                <div style={{ marginBottom: '12px' }}>
                  <StarInput value={myRating} onChange={setMyRating} />
                </div>
                <textarea
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                  placeholder="شاركينا رأيكِ بالمنتج (اختياري)"
                  rows={3}
                  style={{
                    width: '100%', padding: '12px 14px', borderRadius: '10px',
                    border: '1.5px solid #e0b4c8', fontSize: '13.5px',
                    fontFamily: 'inherit', direction: 'rtl', resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
                {reviewError && (
                  <p style={{ fontSize: '12.5px', color: '#e53935', margin: '8px 0 0' }}>{reviewError}</p>
                )}
                <button
                  type="submit"
                  disabled={submittingReview}
                  style={{
                    marginTop: '12px',
                    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
                    color: '#fff', border: 'none', borderRadius: '10px',
                    padding: '10px 24px', fontSize: '14px', fontWeight: 700,
                    cursor: submittingReview ? 'not-allowed' : 'pointer',
                    opacity: submittingReview ? 0.7 : 1,
                  }}
                >
                  {submittingReview ? 'جاري الإرسال...' : 'إرسال التقييم'}
                </button>
              </form>
            )
          ) : (
            <p style={{ fontSize: '13.5px', color: '#888' }}>
              <Link to="/login" style={{ color: '#c2185b', fontWeight: 600 }}>سجّلي دخولك</Link>
              {' '}لإضافة تقييمكِ على هذا المنتج
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import axiosInstance from '../../api/axios';

const CartSummary = ({ showCheckoutButton = true, couponApplied = null }) => {
  const { subtotal, shipping, totalPrice, items } = useCart();
  const navigate = useNavigate();

  const [couponCode, setCouponCode]   = useState('');
  const [couponData, setCouponData]   = useState(couponApplied);
  const [couponError, setCouponError] = useState('');
  const [validating, setValidating]   = useState(false);

  const discount = couponData?.discountAmount || 0;
  const finalTotal = totalPrice - discount;

  const handleCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true);
    setCouponError('');
    try {
      const { data } = await axiosInstance.post('/coupons/validate', {
        code: couponCode,
        orderAmount: subtotal,
      });
      setCouponData(data);
    } catch (err) {
      setCouponError(err.response?.data?.message || 'كود غير صحيح');
      setCouponData(null);
    } finally {
      setValidating(false);
    }
  };

  const rowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
    color: '#555',
    padding: '6px 0',
  };

  const dividerStyle = {
    border: 'none',
    borderTop: '1px solid #f0dce8',
    margin: '12px 0',
  };

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
        direction: 'rtl',
      }}
    >
      <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 20px', color: '#1a1a1a' }}>
        ملخص الطلب
      </h3>

      <div style={rowStyle}>
        <span>المجموع الفرعي</span>
        <span style={{ fontWeight: 600 }}>₪{subtotal.toFixed(2)}</span>
      </div>

      <div style={rowStyle}>
        <span>الشحن</span>
        <span style={{ fontWeight: 600, color: shipping === 0 ? '#2e7d32' : '#555' }}>
          {shipping === 0 ? (subtotal === 0 ? '₪0' : 'مجاني 🎉') : `₪${shipping}`}
        </span>
      </div>

      {shipping > 0 && (
        <p style={{ fontSize: '11px', color: '#aaa', margin: '2px 0 0', textAlign: 'left' }}>
          شحن مجاني على الطلبات فوق ₪200
        </p>
      )}

      {/* حقل الكوبون */}
      <hr style={dividerStyle} />
      <div style={{ marginBottom: '8px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="كود الخصم"
            value={couponCode}
            onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponData(null); setCouponError(''); }}
            style={{
              flex: 1, padding: '9px 12px',
              border: '1.5px solid #e0b4c8', borderRadius: '8px',
              fontSize: '13px', outline: 'none',
              fontFamily: 'inherit', direction: 'rtl',
            }}
          />
          <button
            onClick={handleCoupon}
            disabled={validating || !couponCode.trim()}
            style={{
              background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
              color: '#fff', border: 'none', borderRadius: '8px',
              padding: '9px 16px', fontSize: '13px', fontWeight: 600,
              cursor: validating || !couponCode.trim() ? 'not-allowed' : 'pointer',
              opacity: validating || !couponCode.trim() ? 0.6 : 1,
            }}
          >
            {validating ? '...' : 'تطبيق'}
          </button>
        </div>

        {couponError && (
          <p style={{ fontSize: '12px', color: '#e53935', margin: '6px 0 0' }}>{couponError}</p>
        )}
        {couponData && (
          <p style={{ fontSize: '12px', color: '#2e7d32', margin: '6px 0 0', fontWeight: 600 }}>
            ✓ خصم ₪{couponData.discountAmount} تم تطبيقه
          </p>
        )}
      </div>

      {discount > 0 && (
        <div style={{ ...rowStyle, color: '#2e7d32', fontWeight: 600 }}>
          <span>الخصم</span>
          <span>-₪{discount.toFixed(2)}</span>
        </div>
      )}

      <hr style={dividerStyle} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '16px', fontWeight: 800, color: '#1a1a1a' }}>الإجمالي</span>
        <span style={{ fontSize: '22px', fontWeight: 800, color: '#c2185b' }}>
          ₪{Math.max(0, finalTotal).toFixed(2)}
        </span>
      </div>

      {showCheckoutButton && (
        <button
          onClick={() => navigate('/checkout', { state: { coupon: couponData } })}
          disabled={items.length === 0}
          style={{
            width: '100%', marginTop: '20px',
            background: items.length === 0
              ? '#e0e0e0'
              : 'linear-gradient(135deg, #c2185b, #7b1fa2)',
            color: items.length === 0 ? '#aaa' : '#fff',
            border: 'none', borderRadius: '12px',
            padding: '14px', fontSize: '15px', fontWeight: 700,
            cursor: items.length === 0 ? 'not-allowed' : 'pointer',
            transition: 'opacity 0.2s',
          }}
        >
          إتمام الشراء →
        </button>
      )}
    </div>
  );
};

export default CartSummary;
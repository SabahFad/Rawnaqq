import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import axiosInstance from '../api/axios';
import { createCheckoutSession } from '../api/paymentApi';

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  border: '1.5px solid #e0b4c8',
  borderRadius: '10px',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'Cairo, Tajawal, "Segoe UI", sans-serif', // تم تحديثه هنا لدعم العربية
  background: '#fff',
  boxSizing: 'border-box',
  direction: 'rtl',
};

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 600,
  color: '#444',
  marginBottom: '6px',
};

const PAYMENT_METHODS = [
  { value: 'cash',     label: 'الدفع عند الاستلام', icon: '💵' },
  { value: 'card',     label: 'بطاقة بنكية',         icon: '💳' },
  { value: 'transfer', label: 'تحويل بنكي',          icon: '🏦' },
];

const Checkout = () => {
  const navigate    = useNavigate();
  const location    = useLocation();
  const { items, subtotal, shipping, totalPrice, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const coupon    = location.state?.coupon || null;
  const discount  = coupon?.discountAmount || 0;
  const finalTotal = Math.max(0, totalPrice - discount);

  const [form, setForm] = useState({
    fullName:    user?.name  || '',
    phone:       user?.phone || '',
    city:        '',
    address:     '',
    notes:       '',
    paymentMethod: 'cash',
  });

  const [errors,      setErrors]      = useState({});
  const [submitting,  setSubmitting]  = useState(false);
  const [serverError, setServerError] = useState('');

  if (!isAuthenticated) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', direction: 'rtl' }}>
        <h2 style={{ color: '#c2185b', marginBottom: '16px' }}>يجب تسجيل الدخول أولاً</h2>
        <Link
          to="/login"
          style={{
            background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
            color: '#fff', textDecoration: 'none',
            borderRadius: '10px', padding: '12px 28px',
            fontSize: '14px', fontWeight: 700,
          }}
        >
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', direction: 'rtl' }}>
        <h2 style={{ color: '#888', marginBottom: '16px' }}>السلة فارغة</h2>
        <Link to="/products" style={{ color: '#c2185b', fontWeight: 700 }}>تسوّقي الآن</Link>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    if (!form.fullName.trim())  e.fullName = 'الاسم مطلوب';
    if (!form.phone.trim())     e.phone    = 'رقم الهاتف مطلوب';
    if (!form.city.trim())      e.city     = 'المدينة مطلوبة';
    if (!form.address.trim())   e.address  = 'العنوان مطلوب';
    return e;
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setServerError('');
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setSubmitting(true);
    setServerError('');

    try {
      const orderData = {
        items: items.map((i) => ({ product: i._id, quantity: i.quantity })),
        shippingAddress: {
          // ⚠️ الباك اند والموديل يتوقعان name و street (وليس fullName و address)
          // — كانت هذه القيم بالأصل مسمّاة بشكل مختلف مما كان يفشّل كل طلب
          name:    form.fullName,
          phone:   form.phone,
          city:    form.city,
          street:  form.address,
          details: form.notes || '',
        },
        paymentMethod: form.paymentMethod,
        notes:         form.notes,
        ...(coupon ? { couponCode: coupon.code } : {}),
      };

      const { data: order } = await axiosInstance.post('/orders', orderData);

      // ─── الدفع بالبطاقة: نفتح جلسة Stripe Checkout ونحوّل المستخدم إليها ──
      if (form.paymentMethod === 'card') {
        try {
          const { url } = await createCheckoutSession(order._id);
          clearCart();
          window.location.href = url; // تحويل فعلي لصفحة الدفع من Stripe
          return;
        } catch (payErr) {
          // الطلب اتسجل بنجاح لكن فشل فتح صفحة الدفع — نوجّه المستخدم
          // لصفحة طلباته بدل ما نفقد الطلب أو نكرره
          clearCart();
          navigate('/orders', { state: { newOrderId: order._id, paymentFailed: true } });
          return;
        }
      }

      // ─── الدفع عند الاستلام / التحويل البنكي: نفس التدفّق السابق ─────────
      clearCart();
      navigate('/orders', { state: { newOrderId: order._id } });
    } catch (err) {
      setServerError(err.response?.data?.message || 'حدث خطأ أثناء تقديم الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (key) =>
    errors[key] ? (
      <p style={{ fontSize: '12px', color: '#e53935', margin: '4px 0 0' }}>{errors[key]}</p>
    ) : null;

  const sectionTitle = (title) => (
    <h3 style={{
      fontSize: '15px', fontWeight: 700, color: '#c2185b',
      margin: '0 0 16px', paddingBottom: '8px',
      borderBottom: '2px solid #f9e0ec',
    }}>
      {title}
    </h3>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#fdf6f9', direction: 'rtl' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #c2185b 0%, #7b1fa2 100%)',
        padding: '40px 24px 28px', textAlign: 'center', color: '#fff',
      }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0 }}>إتمام الطلب</h1>
      </div>

      <div style={{
        maxWidth: '1000px', margin: '0 auto', padding: '28px 20px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px', alignItems: 'start',
      }}>

        {/* ─── نموذج الشحن ──────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* بيانات الشحن */}
          <div style={{
            background: '#fff', borderRadius: '16px', padding: '24px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}>
            {sectionTitle('🚚 بيانات الشحن')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

              <div>
                <label style={labelStyle}>الاسم الكامل *</label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  style={{ ...inputStyle, borderColor: errors.fullName ? '#e53935' : '#e0b4c8' }}
                  placeholder="أدخلي اسمك الكامل"
                />
                {fieldError('fullName')}
              </div>

              <div>
                <label style={labelStyle}>رقم الهاتف *</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  style={{ ...inputStyle, borderColor: errors.phone ? '#e53935' : '#e0b4c8' }}
                  placeholder="05XXXXXXXX"
                />
                {fieldError('phone')}
              </div>

              <div>
                <label style={labelStyle}>المدينة *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  style={{ ...inputStyle, borderColor: errors.city ? '#e53935' : '#e0b4c8' }}
                  placeholder="مثال: رام الله"
                />
                {fieldError('city')}
              </div>

              <div>
                <label style={labelStyle}>العنوان التفصيلي *</label>
                <textarea
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  rows={3}
                  style={{ ...inputStyle, resize: 'vertical', borderColor: errors.address ? '#e53935' : '#e0b4c8' }}
                  placeholder="الشارع، الحي، رقم المبنى..."
                />
                {fieldError('address')}
              </div>

              <div>
                <label style={labelStyle}>ملاحظات (اختياري)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  rows={2}
                  style={inputStyle}
                  placeholder="أي تعليمات إضافية للتوصيل..."
                />
              </div>
            </div>
          </div>

          {/* طريقة الدفع */}
          <div style={{
            background: '#fff', borderRadius: '16px', padding: '24px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}>
            {sectionTitle('💳 طريقة الدفع')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.value}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '12px 16px', borderRadius: '10px', cursor: 'pointer',
                    border: `1.5px solid ${form.paymentMethod === method.value ? '#c2185b' : '#eee'}`,
                    background: form.paymentMethod === method.value ? '#fdf0f5' : '#fff',
                    transition: 'all 0.2s',
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.value}
                    checked={form.paymentMethod === method.value}
                    onChange={() => handleChange('paymentMethod', method.value)}
                    style={{ accentColor: '#c2185b' }}
                  />
                  <span style={{ fontSize: '18px' }}>{method.icon}</span>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>
                    {method.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* ─── ملخص الطلب ───────────────────────── */}
        <div style={{ position: 'sticky', top: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            background: '#fff', borderRadius: '16px', padding: '24px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
          }}>
            {sectionTitle('🛍️ ملخص الطلب')}

            {/* المنتجات */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              {items.map((item) => (
                <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#555' }}>
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginLeft: '10px' }}>
                    {item.name} × {item.quantity}
                  </span>
                  <span style={{ fontWeight: 600, flexShrink: 0 }}>
                    ₪{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #f0dce8', margin: '12px 0' }} />

            {[
              { label: 'المجموع الفرعي', value: `₪${subtotal.toFixed(2)}` },
              { label: 'الشحن', value: shipping === 0 ? 'مجاني' : `₪${shipping}` },
              ...(discount > 0 ? [{ label: 'الخصم', value: `-₪${discount.toFixed(2)}`, green: true }] : []),
            ].map((row) => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: row.green ? '#2e7d32' : '#666', padding: '4px 0' }}>
                <span>{row.label}</span>
                <span style={{ fontWeight: 600 }}>{row.value}</span>
              </div>
            ))}

            <hr style={{ border: 'none', borderTop: '1px solid #f0dce8', margin: '12px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>الإجمالي</span>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#c2185b' }}>
                ₪{finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* رسالة خطأ */}
          {serverError && (
            <div style={{
              background: '#fff0f3', border: '1px solid #f8b4c8',
              borderRadius: '10px', padding: '12px 16px',
              color: '#c2185b', fontSize: '13px', fontWeight: 600, textAlign: 'center',
            }}>
              {serverError}
            </div>
          )}

          {/* زر تأكيد */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              width: '100%',
              background: submitting
                ? '#ddd'
                : 'linear-gradient(135deg, #c2185b, #7b1fa2)',
              color: submitting ? '#999' : '#fff',
              border: 'none', borderRadius: '14px',
              padding: '16px', fontSize: '16px', fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              transition: 'opacity 0.2s',
            }}
          >
            {submitting
              ? (form.paymentMethod === 'card' ? 'جاري تحويلك لصفحة الدفع...' : 'جاري تقديم الطلب...')
              : (form.paymentMethod === 'card' ? '💳 المتابعة للدفع بالبطاقة' : '✓ تأكيد الطلب')}
          </button>

          <Link
            to="/cart"
            style={{ textAlign: 'center', color: '#888', fontSize: '13px', textDecoration: 'none' }}
          >
            ← العودة للسلة
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
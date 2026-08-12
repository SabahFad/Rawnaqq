import { Link, useSearchParams } from 'react-router-dom';

const PaymentCancel = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div style={{
      minHeight: '70vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      textAlign: 'center', padding: '40px 20px', direction: 'rtl',
    }}>
      <div style={{ fontSize: '64px', marginBottom: '16px' }}>⚠️</div>
      <h2 style={{ color: '#c2185b', margin: '0 0 12px' }}>تم إلغاء عملية الدفع</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '24px', maxWidth: '420px' }}>
        لم تكتمل عملية الدفع بالبطاقة. طلبك محفوظ ولا يزال بانتظار الدفع.
        تقدر تتواصلي معنا لإتمام الدفع بطريقة أخرى.
        {orderId && (
          <>
            <br />
            رقم الطلب: <strong>#{orderId.slice(-6).toUpperCase()}</strong>
          </>
        )}
      </p>
      <Link
        to="/orders"
        style={{
          background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
          color: '#fff', textDecoration: 'none',
          borderRadius: '12px', padding: '13px 32px',
          fontSize: '14px', fontWeight: 700,
        }}
      >
        عرض طلباتي
      </Link>
    </div>
  );
};

export default PaymentCancel;
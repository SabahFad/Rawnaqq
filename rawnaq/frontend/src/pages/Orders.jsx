import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axios';

// ─── ثوابت الحالات ───────────────────────────────────────────
const STATUS_MAP = {
  pending:    { label: 'قيد الانتظار',   color: '#f57c00' },
  confirmed:  { label: 'مؤكد',           color: '#1565c0' },
  processing: { label: 'جاري التجهيز',   color: '#1565c0' },
  shipped:    { label: 'تم الشحن',       color: '#7b1fa2' },
  delivered:  { label: 'تم التسليم',     color: '#2e7d32' },
  cancelled:  { label: 'ملغي',           color: '#c62828' },
};

// ─── مساعدات ─────────────────────────────────────────────────
const shortId    = (id) => id?.slice(-6).toUpperCase() ?? '------';
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('ar-EG', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
const itemsCount = (items) =>
  items?.reduce((sum, i) => sum + (i.quantity ?? 1), 0) ?? 0;

// ─── Styles ──────────────────────────────────────────────────
const S = {
  page: {
    minHeight: '100vh',
    background: '#fdf6f9',
    fontFamily: "'Cairo', sans-serif",
    direction: 'rtl',
    padding: '32px 16px 60px',
  },
  inner: {
    maxWidth: '780px',
    margin: '0 auto',
  },
  pageTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#c2185b',
    marginBottom: '24px',
    paddingBottom: '12px',
    borderBottom: '2px solid #f8bbd0',
  },
  spinnerWrap: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '300px',
  },
  spinner: {
    width: '44px',
    height: '44px',
    border: '4px solid #f8bbd0',
    borderTop: '4px solid #c2185b',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  emptyWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '320px',
    gap: '12px',
    color: '#aaa',
  },
  emptyIcon: { fontSize: '64px' },
  emptyText: { fontSize: '16px', fontWeight: 600, color: '#999' },
  emptyBtn: {
    marginTop: '8px',
    padding: '10px 28px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 700,
    fontFamily: "'Cairo', sans-serif",
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px 24px',
    marginBottom: '16px',
    boxShadow: '0 2px 12px rgba(194,24,91,0.08)',
    border: '1px solid #fce4ec',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
  },
  orderId: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#333',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 700,
    color: '#fff',
  },
  divider: {
    height: '1px',
    background: '#f5f5f5',
    margin: '12px 0',
  },
  cardBottom: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
  },
  meta: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
  },
  metaItem: {
    fontSize: '13px',
    color: '#777',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  metaLabel: { color: '#bbb' },
  total: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#c2185b',
  },
  errorBox: {
    background: '#fdecea',
    border: '1px solid #f5c6cb',
    borderRadius: '12px',
    padding: '14px 18px',
    color: '#c62828',
    fontSize: '14px',
    fontWeight: 600,
    textAlign: 'center',
  },
};

const spinnerCss = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
  @keyframes spin { to { transform: rotate(360deg); } }
`;

// ─── Component ───────────────────────────────────────────────
const Orders = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axiosInstance.get('/orders/my');
        setOrders(Array.isArray(data) ? data : data.orders ?? []);
      } catch (err) {
        setError(err.response?.data?.message || 'تعذّر تحميل الطلبات، حاول مجدداً');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const renderStatus = (status) => {
    const s = STATUS_MAP[status] ?? { label: status, color: '#888' };
    return (
      <span style={{ ...S.badge, background: s.color }}>{s.label}</span>
    );
  };

  return (
    <>
      <style>{spinnerCss}</style>
      <div style={S.page}>
        <div style={S.inner}>
          <h1 style={S.pageTitle}>طلباتي</h1>

          {loading && (
            <div style={S.spinnerWrap}>
              <div style={S.spinner} />
            </div>
          )}

          {!loading && error && (
            <div style={S.errorBox}>{error}</div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div style={S.emptyWrap}>
              <span style={S.emptyIcon}>📦</span>
              <p style={S.emptyText}>لا توجد طلبات بعد</p>
              <Link to="/products" style={S.emptyBtn}>تصفّح المنتجات</Link>
            </div>
          )}

          {!loading && !error && orders.map((order) => (
            <div key={order._id} style={S.card}>
              <div style={S.cardTop}>
                <span style={S.orderId}>طلب #{shortId(order._id)}</span>
                {renderStatus(order.status)}
              </div>
              <div style={S.divider} />
              <div style={S.cardBottom}>
                <div style={S.meta}>
                  <span style={S.metaItem}>
                    <span style={S.metaLabel}>📅</span>
                    {formatDate(order.createdAt)}
                  </span>
                  <span style={S.metaItem}>
                    <span style={S.metaLabel}>🛍</span>
                    {itemsCount(order.items)} منتج
                  </span>
                  {order.shippingAddress?.city && (
                    <span style={S.metaItem}>
                      <span style={S.metaLabel}>📍</span>
                      {order.shippingAddress.city}
                    </span>
                  )}
                </div>
                <span style={S.total}>₪ {Number(order.totalPrice).toFixed(2)}</span>
              </div>
            </div>
          ))}

        </div>
      </div>
    </>
  );
};

export default Orders;
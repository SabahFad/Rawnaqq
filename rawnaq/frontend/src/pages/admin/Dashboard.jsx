import { useState, useEffect } from 'react';
import { getOrderStats } from '../../api/orderApi';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/common/Spinner';
import RevenueChart from '../../components/admin/RevenueChart';
import { getImageUrl } from '../../utils/imageUrl';

const STATUS_MAP = {
  pending:    { label: 'قيد الانتظار', color: '#f59e0b', bg: '#fef3c7' },
  confirmed:  { label: 'تم التأكيد',   color: '#3b82f6', bg: '#dbeafe' },
  processing: { label: 'جاري التجهيز', color: '#8b5cf6', bg: '#ede9fe' },
  shipped:    { label: 'تم الشحن',     color: '#06b6d4', bg: '#cffafe' },
  delivered:  { label: 'تم التسليم',   color: 'var(--success)', bg: '#dcfce7' },
  cancelled:  { label: 'ملغي',         color: 'var(--error)',   bg: '#fee2e2' },
};

const Dashboard = () => {
  const { showError } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrderStats()
      .then(setStats)
      .catch(() => showError('تعذر تحميل الإحصائيات'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <Spinner text="جاري تحميل البيانات..." />;

  const totalOrders       = stats?.totalOrders       || 0;
  const totalRevenue      = stats?.totalRevenue      || 0;
  const totalProducts     = stats?.totalProducts     || 0;
  const totalUsers        = stats?.totalUsers        || 0;
  const revenueLast30Days = stats?.revenueLast30Days || 0;
  const statusCounts      = stats?.statusCounts      || {};
  const topProducts       = stats?.topProducts       || [];
  const revenueByDay      = stats?.revenueByDay       || [];

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: '22px', color: 'var(--primary)', marginBottom: '24px' }}>
        📊 لوحة المعلومات
      </h1>

      {/* ─── بطاقات الملخص ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <StatCard
          icon="📦"
          label="إجمالي الطلبات"
          value={totalOrders}
          color="var(--primary)"
          bg="var(--primary-light)"
        />
        <StatCard
          icon="💰"
          label="إجمالي الإيرادات"
          value={`${totalRevenue.toLocaleString('ar-PS')} ₪`}
          color="var(--success)"
          bg="#dcfce7"
        />
        <StatCard
          icon="🛍️"
          label="عدد المنتجات"
          value={totalProducts}
          color="#8b5cf6"
          bg="#ede9fe"
        />
        <StatCard
          icon="👥"
          label="عدد المستخدمين"
          value={totalUsers}
          color="#06b6d4"
          bg="#cffafe"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard
          icon="⏳"
          label="طلبات معلقة"
          value={statusCounts.pending || 0}
          color="#f59e0b"
          bg="#fef3c7"
        />
        <StatCard
          icon="🚚"
          label="قيد الشحن"
          value={statusCounts.shipped || 0}
          color="#06b6d4"
          bg="#cffafe"
        />
        <StatCard
          icon="📈"
          label="إيرادات آخر 30 يوم"
          value={`${revenueLast30Days.toLocaleString('ar-PS')} ₪`}
          color="var(--primary)"
          bg="var(--primary-light)"
        />
      </div>

      {/* ─── رسم بياني: إيرادات آخر 7 أيام ─── */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>الإيرادات خلال آخر 7 أيام</h2>
        <RevenueChart data={revenueByDay} />
      </div>

      {/* ─── أكثر 5 منتجات مبيعاً ─── */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>الأكثر مبيعاً</h2>
        {topProducts.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
            لا توجد بيانات مبيعات كافية بعد
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {topProducts.map((p, i) => (
              <div
                key={p.productId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <span style={{
                  width: '26px', height: '26px', borderRadius: '50%',
                  background: 'var(--gradient)', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: 800, flexShrink: 0,
                }}>
                  {i + 1}
                </span>
                <img
                  src={getImageUrl(p.image)}
                  alt=""
                  onError={(e) => { e.target.src = '/placeholder.png'; }}
                  style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                />
                <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </span>
                <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {p.totalSold} قطعة مباعة
                </span>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--success)', whiteSpace: 'nowrap' }}>
                  {p.revenue.toLocaleString('ar-PS')} ₪
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── توزيع الطلبات حسب الحالة ─── */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>توزيع الطلبات حسب الحالة</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
          {Object.entries(STATUS_MAP).map(([key, { label, color, bg }]) => (
            <div key={key} style={{ ...statusCardStyle, borderColor: color }}>
              <span style={{ fontSize: '22px', fontWeight: 900, color }}>{statusCounts[key] || 0}</span>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: '6px',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: bg,
                  color,
                }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── روابط سريعة ─── */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>روابط سريعة</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          {[
            { href: '/admin/products',   icon: '🛍️', label: 'إدارة المنتجات'  },
            { href: '/admin/orders',     icon: '📦', label: 'إدارة الطلبات'    },
            { href: '/admin/categories', icon: '🗂️', label: 'إدارة الأقسام'   },
            { href: '/admin/users',      icon: '👥', label: 'إدارة المستخدمين' },
          ].map(({ href, icon, label }) => (
            <a key={href} href={href} style={quickLinkStyle}>
              <span style={{ fontSize: '24px' }}>{icon}</span>
              <span style={{ fontWeight: 700, fontSize: '14px' }}>{label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── StatCard ─── */
const StatCard = ({ icon, label, value, color, bg }) => (
  <div
    style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)',
      padding: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      boxShadow: 'var(--shadow-sm)',
    }}
  >
    <div
      style={{
        width: '52px',
        height: '52px',
        borderRadius: 'var(--radius-sm)',
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '24px',
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{label}</p>
      <p style={{ fontSize: '20px', fontWeight: 900, color }}>{value}</p>
    </div>
  </div>
);

/* ─── Styles ─── */
const sectionStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-light)',
  borderRadius: 'var(--radius-md)',
  padding: '20px',
  marginBottom: '20px',
  boxShadow: 'var(--shadow-sm)',
};

const sectionTitleStyle = {
  fontSize: '16px',
  fontWeight: 800,
  marginBottom: '16px',
  color: 'var(--text-primary)',
  paddingBottom: '12px',
  borderBottom: '1px solid var(--border-light)',
};

const statusCardStyle = {
  background: 'var(--bg-main)',
  border: '1px solid',
  borderRadius: 'var(--radius-sm)',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4px',
  textAlign: 'center',
};

const quickLinkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '14px 18px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-light)',
  background: 'var(--bg-main)',
  color: 'var(--text-primary)',
  textDecoration: 'none',
  fontWeight: 600,
  transition: 'all 0.2s',
};

export default Dashboard;
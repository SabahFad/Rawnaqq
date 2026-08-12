import { useState, useEffect, useCallback } from 'react';
import { getAllOrders, updateOrderStatus, deleteOrder } from '../../api/orderApi';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import useToast from '../../hooks/useToast';

const STATUS_MAP = {
  pending:    { label: 'قيد الانتظار', color: '#f59e0b', bg: '#fef3c7' },
  confirmed:  { label: 'تم التأكيد',   color: '#3b82f6', bg: '#dbeafe' },
  processing: { label: 'جاري التجهيز', color: '#8b5cf6', bg: '#ede9fe' },
  shipped:    { label: 'تم الشحن',     color: '#06b6d4', bg: '#cffafe' },
  delivered:  { label: 'تم التسليم',   color: 'var(--success)', bg: '#dcfce7' },
  cancelled:  { label: 'ملغي',         color: 'var(--error)',   bg: '#fee2e2' },
};

const PAYMENT_MAP = {
  cash:     'كاش',
  card:     'بطاقة',
  transfer: 'تحويل',
};

/* ─── OrderDetailModal ─── */
const OrderDetailModal = ({ order, onClose, onStatusChange }) => {
  const [status, setStatus]   = useState(order.status);
  const [saving, setSaving]   = useState(false);
  const { showSuccess, showError } = useToast();

  const handleSave = async () => {
    if (status === order.status) { onClose(); return; }
    setSaving(true);
    try {
      await updateOrderStatus(order._id, status);
      showSuccess('تم تحديث حالة الطلب');
      onStatusChange();
      onClose();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر تحديث الحالة');
    } finally {
      setSaving(false);
    }
  };

  const st = STATUS_MAP[order.status] || STATUS_MAP.pending;

  return (
    <div onClick={onClose} style={overlayStyle}>
      <div onClick={(e) => e.stopPropagation()} style={{ ...modalStyle, maxWidth: '560px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '17px' }}>تفاصيل الطلب #{order._id.slice(-6).toUpperCase()}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
        </div>

        {/* العميل والعنوان */}
        <div style={infoBlock}>
          <p style={infoRow}><strong>العميل:</strong> {order.user?.name || '—'}</p>
          <p style={infoRow}><strong>البريد:</strong> {order.user?.email || '—'}</p>
          <p style={infoRow}><strong>الهاتف:</strong> {order.shippingAddress?.phone}</p>
          <p style={infoRow}><strong>العنوان:</strong> {order.shippingAddress?.city} – {order.shippingAddress?.street}</p>
          <p style={infoRow}><strong>طريقة الدفع:</strong> {PAYMENT_MAP[order.paymentMethod] || order.paymentMethod}</p>
          <p style={infoRow}><strong>تاريخ الطلب:</strong> {new Date(order.createdAt).toLocaleString('ar-EG')}</p>
        </div>

        {/* المنتجات */}
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px' }}>المنتجات</h3>
          {order.items.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)', fontSize: '13.5px' }}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontWeight: 700 }}>{(item.price * item.quantity).toFixed(2)} ₪</span>
            </div>
          ))}
          <div style={{ marginTop: '10px', fontSize: '13.5px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
            <span>المجموع الجزئي: <strong>{order.subtotal?.toFixed(2)} ₪</strong></span>
            {order.couponDiscount > 0 && <span style={{ color: 'var(--success)' }}>خصم الكوبون: −{order.couponDiscount?.toFixed(2)} ₪</span>}
            <span>الشحن: <strong>{order.shippingPrice > 0 ? `${order.shippingPrice} ₪` : 'مجاني'}</strong></span>
            <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--primary)' }}>الإجمالي: {order.totalPrice?.toFixed(2)} ₪</span>
          </div>
        </div>

        {/* تحديث الحالة */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-secondary)' }}>
            تغيير الحالة
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
            {Object.entries(STATUS_MAP).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
          <button onClick={handleSave} disabled={saving} style={submitBtnStyle}>
            {saving ? 'جاري الحفظ...' : 'حفظ الحالة'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── AdminOrders ─── */
const AdminOrders = () => {
  const { showSuccess, showError } = useToast();

  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmOpen, setConfirmOpen]     = useState(false);
  const [toDelete, setToDelete]           = useState(null);
  const [deleting, setDeleting]           = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllOrders({ page, limit: 10, status: statusFilter || undefined });
      setOrders(data.orders || []);
      setTotalPages(data.pages || 1);
    } catch {
      showError('تعذر تحميل الطلبات');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    {
      key: '_id',
      label: 'رقم الطلب',
      render: (row) => <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '13px' }}>#{row._id.slice(-6).toUpperCase()}</span>,
    },
    {
      key: 'user',
      label: 'العميل',
      render: (row) => (
        <div>
          <p style={{ fontWeight: 700, fontSize: '13.5px' }}>{row.user?.name || '—'}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{row.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'totalPrice',
      label: 'الإجمالي',
      render: (row) => <strong>{row.totalPrice?.toFixed(2)} ₪</strong>,
    },
    {
      key: 'status',
      label: 'الحالة',
      render: (row) => {
        const s = STATUS_MAP[row.status] || STATUS_MAP.pending;
        return (
          <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 'var(--radius-pill)', fontSize: '12px', fontWeight: 700, background: s.bg, color: s.color }}>
            {s.label}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'تاريخ الطلب',
      render: (row) => <span style={{ fontSize: '13px' }}>{new Date(row.createdAt).toLocaleDateString('ar-EG')}</span>,
    },
  ];

  const handleDeleteClick = (order) => { setToDelete(order); setConfirmOpen(true); };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteOrder(toDelete._id);
      showSuccess('تم حذف الطلب');
      setConfirmOpen(false);
      setToDelete(null);
      if (orders.length === 1 && page > 1) setPage((p) => p - 1);
      else load();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر حذف الطلب');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '22px', color: 'var(--primary)' }}>إدارة الطلبات</h1>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '14px', fontFamily: 'var(--font-body)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
        >
          <option value="">كل الحالات</option>
          {Object.entries(STATUS_MAP).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        loading={loading}
        emptyMessage="لا توجد طلبات مطابقة"
        renderActions={(row) => (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => setSelectedOrder(row)} style={actionBtn('var(--primary)')}>
              عرض / تعديل
            </button>
            <button type="button" onClick={() => handleDeleteClick(row)} style={actionBtn('var(--error)')}>
              حذف
            </button>
          </div>
        )}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={load}
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="حذف الطلب"
        message={`هل أنت متأكد من حذف الطلب #${toDelete?._id?.slice(-6).toUpperCase() || ''}؟`}
        confirmText={deleting ? 'جاري الحذف...' : 'حذف'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

/* ─── Styles ─── */
const overlayStyle = { position: 'fixed', inset: 0, zIndex: 1900, background: 'rgba(36,20,32,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '30px 16px', overflowY: 'auto' };
const modalStyle   = { background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', width: '100%', padding: '28px', direction: 'rtl' };
const infoBlock    = { background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', padding: '14px', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' };
const infoRow      = { fontSize: '13.5px', color: 'var(--text-primary)' };
const selectStyle  = { width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '14px', fontFamily: 'var(--font-body)', background: 'var(--bg-card)', color: 'var(--text-primary)' };
const cancelBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', background: 'var(--bg-card)', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '14px', cursor: 'pointer' };
const submitBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--gradient)', color: '#fff', fontWeight: 800, fontSize: '14px', cursor: 'pointer' };
const actionBtn = (color) => ({ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}`, background: 'transparent', color, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' });

export default AdminOrders;
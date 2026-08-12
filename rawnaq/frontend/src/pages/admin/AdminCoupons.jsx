import { useState, useEffect, useCallback } from 'react';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import useToast from '../../hooks/useToast';
import {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../../api/couponApi';

/* ─── CouponForm ─── */
const CouponForm = ({ coupon, onSuccess, onCancel }) => {
  const isEdit = Boolean(coupon);
  const { showSuccess, showError } = useToast();

  const [code, setCode]                   = useState(coupon?.code || '');
  const [discount, setDiscount]           = useState(coupon?.discount ?? '');
  const [discountType, setDiscountType]   = useState(coupon?.discountType || 'percentage');
  const [minOrderAmount, setMinOrderAmount] = useState(coupon?.minOrderAmount ?? 0);
  const [maxUses, setMaxUses]             = useState(coupon?.maxUses ?? '');
  const [expireDate, setExpireDate]       = useState(
    coupon?.expireDate ? new Date(coupon.expireDate).toISOString().slice(0, 10) : ''
  );
  const [isActive, setIsActive]           = useState(coupon?.isActive !== false);
  const [saving, setSaving]               = useState(false);
  const [error, setError]                 = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!code.trim()) { setError('كود الكوبون مطلوب'); return; }
    if (!discount || Number(discount) <= 0) { setError('نسبة/قيمة الخصم مطلوبة'); return; }
    if (discountType === 'percentage' && Number(discount) > 100) {
      setError('نسبة الخصم لا يمكن أن تتجاوز 100%');
      return;
    }
    if (!expireDate) { setError('تاريخ الانتهاء مطلوب'); return; }

    setError('');
    setSaving(true);

    const payload = {
      code: code.trim().toUpperCase(),
      discount: Number(discount),
      discountType,
      minOrderAmount: Number(minOrderAmount) || 0,
      maxUses: maxUses ? Number(maxUses) : null,
      expireDate,
      isActive,
    };

    try {
      if (isEdit) {
        await updateCoupon(coupon._id, payload);
        showSuccess('تم تعديل الكوبون بنجاح');
      } else {
        await createCoupon(payload);
        showSuccess('تم إضافة الكوبون بنجاح');
      }
      onSuccess();
    } catch (err) {
      const msg = err.response?.data?.message || 'حدث خطأ أثناء الحفظ';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ direction: 'rtl' }}>
      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>كود الكوبون</label>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          style={{ ...inputStyle, fontWeight: 700, letterSpacing: '1px' }}
          placeholder="مثال: SUMMER25"
          disabled={isEdit}
        />
        {isEdit && (
          <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            لا يمكن تعديل الكود بعد الإنشاء
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>نوع الخصم</label>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
            style={inputStyle}
          >
            <option value="percentage">نسبة مئوية %</option>
            <option value="fixed">مبلغ ثابت ₪</option>
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>
            قيمة الخصم {discountType === 'percentage' ? '(%)' : '(₪)'}
          </label>
          <input
            type="number"
            min="1"
            max={discountType === 'percentage' ? 100 : undefined}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            style={inputStyle}
            placeholder={discountType === 'percentage' ? '10' : '20'}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>الحد الأدنى للطلب (₪)</label>
          <input
            type="number"
            min="0"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            style={inputStyle}
            placeholder="0"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>الحد الأقصى للاستخدام</label>
          <input
            type="number"
            min="1"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            style={inputStyle}
            placeholder="بدون حد"
          />
        </div>
      </div>

      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>تاريخ الانتهاء</label>
        <input
          type="date"
          value={expireDate}
          onChange={(e) => setExpireDate(e.target.value)}
          style={inputStyle}
        />
      </div>

      {error && (
        <p style={{ color: 'var(--error)', fontSize: '12.5px', marginBottom: '10px' }}>{error}</p>
      )}

      <div style={{ marginBottom: '18px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          كوبون نشط
        </label>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button type="button" onClick={onCancel} style={cancelBtnStyle} disabled={saving}>إلغاء</button>
        <button type="submit" style={submitBtnStyle} disabled={saving}>
          {saving ? 'جاري الحفظ...' : isEdit ? 'حفظ التعديلات' : 'إضافة الكوبون'}
        </button>
      </div>
    </form>
  );
};

/* ─── AdminCoupons ─── */
const AdminCoupons = () => {
  const { showSuccess, showError } = useToast();

  const [coupons, setCoupons]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [formOpen, setFormOpen]       = useState(false);
  const [editing, setEditing]         = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete]       = useState(null);
  const [deleting, setDeleting]       = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCoupons();
      setCoupons(Array.isArray(data) ? data : data.coupons || []);
    } catch {
      showError('تعذر تحميل الكوبونات');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleOpenAdd  = () => { setEditing(null); setFormOpen(true); };
  const handleOpenEdit = (coupon) => { setEditing(coupon); setFormOpen(true); };
  const handleSuccess  = () => { setFormOpen(false); setEditing(null); load(); };

  const handleDeleteClick = (coupon) => { setToDelete(coupon); setConfirmOpen(true); };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteCoupon(toDelete._id);
      showSuccess('تم حذف الكوبون بنجاح');
      setConfirmOpen(false);
      setToDelete(null);
      load();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر حذف الكوبون');
    } finally {
      setDeleting(false);
    }
  };

  const isExpired = (row) => new Date(row.expireDate) < new Date();

  const columns = [
    {
      key: 'code',
      label: 'الكود',
      render: (row) => (
        <span style={{ fontWeight: 800, letterSpacing: '0.5px', color: 'var(--primary)' }}>
          {row.code}
        </span>
      ),
    },
    {
      key: 'discount',
      label: 'الخصم',
      render: (row) =>
        row.discountType === 'percentage' ? `${row.discount}%` : `₪${row.discount}`,
    },
    {
      key: 'minOrderAmount',
      label: 'الحد الأدنى',
      render: (row) => (row.minOrderAmount ? `₪${row.minOrderAmount}` : '—'),
    },
    {
      key: 'usedCount',
      label: 'الاستخدام',
      render: (row) => `${row.usedCount || 0} / ${row.maxUses ?? '∞'}`,
    },
    {
      key: 'expireDate',
      label: 'ينتهي بتاريخ',
      render: (row) => (
        <span style={{ color: isExpired(row) ? 'var(--error)' : 'var(--text-primary)' }}>
          {new Date(row.expireDate).toLocaleDateString('ar-EG')}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'الحالة',
      render: (row) => {
        const expired = isExpired(row);
        const active = row.isActive && !expired;
        return (
          <span style={{
            display: 'inline-block', padding: '4px 10px',
            borderRadius: 'var(--radius-pill)', fontSize: '12px', fontWeight: 700,
            background: active ? '#e6f4ea' : '#fdeaea',
            color: active ? 'var(--success)' : 'var(--error)',
          }}>
            {expired ? 'منتهي' : row.isActive ? 'نشط' : 'معطل'}
          </span>
        );
      },
    },
  ];

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '22px', color: 'var(--primary)' }}>إدارة الكوبونات</h1>
        <button type="button" onClick={handleOpenAdd} style={addBtnStyle}>
          ➕ إضافة كوبون
        </button>
      </div>

      <DataTable
        columns={columns}
        data={coupons}
        loading={loading}
        emptyMessage="لا توجد كوبونات — ابدأ بإضافة أول كوبون خصم"
        renderActions={(row) => (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => handleOpenEdit(row)} style={actionBtn('var(--primary)')}>تعديل</button>
            <button type="button" onClick={() => handleDeleteClick(row)} style={actionBtn('var(--error)')}>حذف</button>
          </div>
        )}
      />

      {/* ─── Modal ─── */}
      {formOpen && (
        <div onClick={() => setFormOpen(false)} style={overlayStyle}>
          <div onClick={(e) => e.stopPropagation()} style={modalStyle}>
            <h2 style={{ fontSize: '18px', marginBottom: '18px' }}>
              {editing ? 'تعديل الكوبون' : 'إضافة كوبون جديد'}
            </h2>
            <CouponForm coupon={editing} onSuccess={handleSuccess} onCancel={() => setFormOpen(false)} />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="حذف الكوبون"
        message={`هل أنت متأكد من حذف الكوبون "${toDelete?.code || ''}"؟`}
        confirmText={deleting ? 'جاري الحذف...' : 'حذف'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

/* ─── Styles ─── */
const labelStyle = { display: 'block', fontSize: '13.5px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-secondary)' };
const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '14px', fontFamily: 'var(--font-body)', background: 'var(--bg-card)', color: 'var(--text-primary)', boxSizing: 'border-box' };
const addBtnStyle = { padding: '11px 20px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--gradient)', color: '#fff', fontWeight: 800, fontSize: '14px', cursor: 'pointer' };
const cancelBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', background: 'var(--bg-card)', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '14px', cursor: 'pointer' };
const submitBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--gradient)', color: '#fff', fontWeight: 800, fontSize: '14px', cursor: 'pointer' };
const actionBtn = (color) => ({ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}`, background: 'transparent', color, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' });
const overlayStyle = { position: 'fixed', inset: 0, zIndex: 1900, background: 'rgba(36,20,32,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px', overflowY: 'auto' };
const modalStyle = { background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', maxWidth: '480px', width: '100%', padding: '28px' };

export default AdminCoupons;

import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import useToast from '../../hooks/useToast';
import { getImageUrl } from '../../utils/imageUrl';

/* ─── API helpers (الكاتيجوري API مش عندها ملف منفصل للأدمن) ─── */
const fetchAllCategories = () =>
  axiosInstance.get('/categories/admin/all').then((r) => r.data);
const createCategory = (fd) =>
  axiosInstance.post('/categories', fd).then((r) => r.data);
const updateCategory = (id, fd) =>
  axiosInstance.put(`/categories/${id}`, fd).then((r) => r.data);
const deleteCategory = (id) =>
  axiosInstance.delete(`/categories/${id}`).then((r) => r.data);

/* ─── CategoryForm ─── */
const CategoryForm = ({ category, onSuccess, onCancel }) => {
  const isEdit = Boolean(category);
  const { showSuccess, showError } = useToast();

  const [name, setName]         = useState(category?.name || '');
  const [isActive, setIsActive] = useState(category?.isActive !== false);
  const [file, setFile]         = useState(null);
  const [preview, setPreview]   = useState(null);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('اسم القسم مطلوب'); return; }
    setError('');
    setSaving(true);

    try {
      const fd = new FormData();
      fd.append('name', name.trim());
      fd.append('isActive', isActive);
      if (file) fd.append('image', file);

      if (isEdit) {
        await updateCategory(category._id, fd);
        showSuccess('تم تعديل القسم بنجاح');
      } else {
        await createCategory(fd);
        showSuccess('تم إضافة القسم بنجاح');
      }
      onSuccess();
    } catch (err) {
      showError(err.response?.data?.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const currentImg = preview || (isEdit ? getImageUrl(category?.image) : null);

  return (
    <form onSubmit={handleSubmit} style={{ direction: 'rtl' }}>
      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>اسم القسم</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
          placeholder="مثال: عطور، مستحضرات..."
        />
        {error && <p style={{ color: 'var(--error)', fontSize: '12.5px', marginTop: '4px' }}>{error}</p>}
      </div>

      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>صورة القسم (اختياري)</label>
        <input type="file" accept="image/*" onChange={handleFile} style={{ fontSize: '13px' }} />
        {currentImg && (
          <img
            src={currentImg}
            alt="معاينة"
            style={{ marginTop: '10px', width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}
          />
        )}
      </div>

      <div style={{ marginBottom: '18px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          قسم نشط
        </label>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button type="button" onClick={onCancel} style={cancelBtnStyle} disabled={saving}>إلغاء</button>
        <button type="submit" style={submitBtnStyle} disabled={saving}>
          {saving ? 'جاري الحفظ...' : isEdit ? 'حفظ التعديلات' : 'إضافة القسم'}
        </button>
      </div>
    </form>
  );
};

/* ─── AdminCategories ─── */
const AdminCategories = () => {
  const { showSuccess, showError } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [formOpen, setFormOpen]     = useState(false);
  const [editing, setEditing]       = useState(null);
  const [confirmOpen, setConfirmOpen]   = useState(false);
  const [toDelete, setToDelete]         = useState(null);
  const [deleting, setDeleting]         = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllCategories();
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch {
      showError('تعذر تحميل الأقسام');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleOpenAdd  = () => { setEditing(null); setFormOpen(true); };
  const handleOpenEdit = (cat) => { setEditing(cat); setFormOpen(true); };
  const handleSuccess  = () => { setFormOpen(false); setEditing(null); load(); };

  const handleDeleteClick = (cat) => { setToDelete(cat); setConfirmOpen(true); };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteCategory(toDelete._id);
      showSuccess('تم حذف القسم بنجاح');
      setConfirmOpen(false);
      setToDelete(null);
      load();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر حذف القسم');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'image',
      label: 'الصورة',
      render: (row) =>
        row.image ? (
          <img
            src={getImageUrl(row.image)}
            alt={row.name}
            style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}
          />
        ) : (
          <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-sm)', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
            🗂️
          </div>
        ),
    },
    { key: 'name', label: 'الاسم' },
    {
      key: 'slug',
      label: 'الـ Slug',
      render: (row) => <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{row.slug}</span>,
    },
    {
      key: 'isActive',
      label: 'الحالة',
      render: (row) => (
        <span style={{
          display: 'inline-block', padding: '4px 10px',
          borderRadius: 'var(--radius-pill)', fontSize: '12px', fontWeight: 700,
          background: row.isActive ? '#e6f4ea' : '#fdeaea',
          color: row.isActive ? 'var(--success)' : 'var(--error)',
        }}>
          {row.isActive ? 'نشط' : 'معطل'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'تاريخ الإضافة',
      render: (row) => new Date(row.createdAt).toLocaleDateString('ar-EG'),
    },
  ];

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '22px', color: 'var(--primary)' }}>إدارة الأقسام</h1>
        <button type="button" onClick={handleOpenAdd} style={addBtnStyle}>
          ➕ إضافة قسم
        </button>
      </div>

      <DataTable
        columns={columns}
        data={categories}
        loading={loading}
        emptyMessage="لا توجد أقسام — ابدأ بإضافة أول قسم"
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
              {editing ? 'تعديل القسم' : 'إضافة قسم جديد'}
            </h2>
            <CategoryForm category={editing} onSuccess={handleSuccess} onCancel={() => setFormOpen(false)} />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="حذف القسم"
        message={`هل أنت متأكد من حذف قسم "${toDelete?.name || ''}"؟`}
        confirmText={deleting ? 'جاري الحذف...' : 'حذف'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

/* ─── Styles ─── */
const labelStyle = { display: 'block', fontSize: '13.5px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-secondary)' };
const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '14px', fontFamily: 'var(--font-body)', background: 'var(--bg-card)', color: 'var(--text-primary)' };
const addBtnStyle = { padding: '11px 20px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--gradient)', color: '#fff', fontWeight: 800, fontSize: '14px', cursor: 'pointer' };
const cancelBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', background: 'var(--bg-card)', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '14px', cursor: 'pointer' };
const submitBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--gradient)', color: '#fff', fontWeight: 800, fontSize: '14px', cursor: 'pointer' };
const actionBtn = (color) => ({ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}`, background: 'transparent', color, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' });
const overlayStyle = { position: 'fixed', inset: 0, zIndex: 1900, background: 'rgba(36,20,32,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px', overflowY: 'auto' };
const modalStyle = { background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', maxWidth: '480px', width: '100%', padding: '28px' };

export default AdminCategories;
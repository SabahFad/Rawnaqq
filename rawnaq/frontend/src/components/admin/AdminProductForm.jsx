
import { useState } from 'react';
import { createProduct, updateProduct } from '../../api/productApi';
import useToast from '../../hooks/useToast';
import ImageUploader from './ImageUploader';

const emptyForm = {
  name: '',
  brand: '',
  description: '',
  price: '',
  discountPercent: '',
  stock: '',
  category: '',
  isFeatured: false,
  isNewArrival: false,
  isActive: true,
};

/**
 * product: المنتج عند التعديل (null عند الإضافة)
 * categories: قائمة الأقسام (يجلبها الأب مرة واحدة)
 * onSuccess(): تُستدعى بعد نجاح الحفظ
 * onCancel(): إغلاق الفورم
 */
const AdminProductForm = ({ product, categories = [], onSuccess, onCancel }) => {
  const isEdit = Boolean(product);
  const { showSuccess, showError } = useToast();

  const [form, setForm] = useState(() =>
    isEdit
      ? {
          name: product.name || '',
          brand: product.brand || '',
          description: product.description || '',
          price: product.price ?? '',
          discountPercent: product.discountPercent ?? '',
          stock: product.stock ?? '',
          category: product.category?._id || product.category || '',
          isFeatured: Boolean(product.isFeatured),
          isNewArrival: Boolean(product.isNewArrival),
          isActive: product.isActive !== false,
        }
      : emptyForm
  );

  const [existingImages, setExistingImages] = useState(isEdit ? product.images || [] : []);
  const [newFiles, setNewFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'اسم المنتج مطلوب';
    if (!form.brand.trim()) next.brand = 'البراند مطلوب';
    if (!form.category) next.category = 'القسم مطلوب';
    if (form.price === '' || Number(form.price) < 0) next.price = 'السعر يجب أن يكون رقماً صحيحاً';
    if (form.discountPercent !== '' && (Number(form.discountPercent) < 0 || Number(form.discountPercent) > 100))
      next.discountPercent = 'نسبة الخصم بين 0 و 100';
    if (form.stock === '' || Number(form.stock) < 0) next.stock = 'الكمية يجب أن تكون رقماً صحيحاً';
    if (!isEdit && existingImages.length === 0 && newFiles.length === 0)
      next.images = 'صورة واحدة على الأقل مطلوبة';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('brand', form.brand.trim());
      fd.append('description', form.description.trim());
      fd.append('price', form.price);
      fd.append('discountPercent', form.discountPercent || 0);
      fd.append('stock', form.stock);
      fd.append('category', form.category);
      fd.append('isFeatured', form.isFeatured);
      fd.append('isNewArrival', form.isNewArrival);
      fd.append('isActive', form.isActive);

      if (isEdit) {
        fd.append('existingImages', JSON.stringify(existingImages));
      }
      newFiles.forEach((file) => fd.append('images', file));

      if (isEdit) {
        await updateProduct(product._id, fd);
        showSuccess('تم تعديل المنتج بنجاح');
      } else {
        await createProduct(fd);
        showSuccess('تم إضافة المنتج بنجاح');
      }
      onSuccess();
    } catch (err) {
      showError(err.response?.data?.message || 'حدث خطأ أثناء حفظ المنتج');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ direction: 'rtl' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <Field label="اسم المنتج" error={errors.name}>
          <input style={inputStyle} value={form.name} onChange={handleChange('name')} />
        </Field>

        <Field label="البراند" error={errors.brand}>
          <input style={inputStyle} value={form.brand} onChange={handleChange('brand')} />
        </Field>

        <Field label="السعر (₪)" error={errors.price}>
          <input
            type="number"
            min="0"
            step="0.01"
            style={inputStyle}
            value={form.price}
            onChange={handleChange('price')}
          />
        </Field>

        <Field label="نسبة الخصم (%)" error={errors.discountPercent}>
          <input
            type="number"
            min="0"
            max="100"
            style={inputStyle}
            value={form.discountPercent}
            onChange={handleChange('discountPercent')}
          />
        </Field>

        <Field label="الكمية بالمخزون" error={errors.stock}>
          <input
            type="number"
            min="0"
            style={inputStyle}
            value={form.stock}
            onChange={handleChange('stock')}
          />
        </Field>

        <Field label="القسم" error={errors.category}>
          <select style={inputStyle} value={form.category} onChange={handleChange('category')}>
            <option value="">اختر القسم...</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="الوصف">
        <textarea
          style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
          value={form.description}
          onChange={handleChange('description')}
        />
      </Field>

      <div style={{ display: 'flex', gap: '20px', margin: '14px 0' }}>
        <CheckboxField label="منتج مميز" checked={form.isFeatured} onChange={handleChange('isFeatured')} />
        <CheckboxField label="وصل حديثاً" checked={form.isNewArrival} onChange={handleChange('isNewArrival')} />
        <CheckboxField label="نشط" checked={form.isActive} onChange={handleChange('isActive')} />
      </div>

      <Field label="الصور" error={errors.images}>
        <ImageUploader
          existingImages={existingImages}
          newFiles={newFiles}
          onExistingChange={setExistingImages}
          onNewFilesChange={setNewFiles}
        />
      </Field>

      <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
        <button type="button" onClick={onCancel} style={cancelBtnStyle} disabled={saving}>
          إلغاء
        </button>
        <button type="submit" style={submitBtnStyle} disabled={saving}>
          {saving ? 'جاري الحفظ...' : isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}
        </button>
      </div>
    </form>
  );
};

const Field = ({ label, error, children }) => (
  <div style={{ marginBottom: '12px' }}>
    <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-secondary)' }}>
      {label}
    </label>
    {children}
    {error && <p style={{ color: 'var(--error)', fontSize: '12.5px', marginTop: '4px' }}>{error}</p>}
  </div>
);

const CheckboxField = ({ label, checked, onChange }) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
    <input type="checkbox" checked={checked} onChange={onChange} />
    {label}
  </label>
);

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-light)',
  fontSize: '14px',
  fontFamily: 'var(--font-body)',
  background: 'var(--bg-card)',
  color: 'var(--text-primary)',
};

const submitBtnStyle = {
  flex: 1,
  padding: '13px',
  borderRadius: 'var(--radius-sm)',
  border: 'none',
  background: 'var(--gradient)',
  color: '#fff',
  fontWeight: 800,
  fontSize: '14.5px',
  cursor: 'pointer',
};

const cancelBtnStyle = {
  flex: 1,
  padding: '13px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-light)',
  background: 'var(--bg-card)',
  color: 'var(--text-secondary)',
  fontWeight: 700,
  fontSize: '14.5px',
  cursor: 'pointer',
};

export default AdminProductForm;
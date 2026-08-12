import DataTable from '../common/DataTable';
import { getImageUrl } from '../../utils/imageUrl';

const AdminProductList = ({ products, loading, onEdit, onDelete }) => {
  const columns = [
    {
      key: 'image',
      label: 'الصورة',
      render: (row) => (
        <img
          src={getImageUrl(row.images?.[0])}
          alt={row.name}
          style={{
            width: '46px',
            height: '46px',
            objectFit: 'cover',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
          }}
        />
      ),
    },
    { key: 'name', label: 'الاسم' },
    { key: 'brand', label: 'البراند' },
    {
      key: 'category',
      label: 'القسم',
      render: (row) => row.category?.name || '—',
    },
    {
      key: 'price',
      label: 'السعر',
      render: (row) => (
        <span>
          {row.discountPercent > 0 ? (
            <>
              <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', marginLeft: '6px' }}>
                {row.price} ₪
              </span>
              <span style={{ color: 'var(--primary)', fontWeight: 800 }}>{row.discountPrice} ₪</span>
            </>
          ) : (
            <span>{row.price} ₪</span>
          )}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'المخزون',
      render: (row) => (
        <span style={{ color: row.stock === 0 ? 'var(--error)' : 'var(--text-primary)', fontWeight: row.stock === 0 ? 800 : 400 }}>
          {row.stock}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'الحالة',
      render: (row) => (
        <span
          style={{
            display: 'inline-block',
            padding: '4px 10px',
            borderRadius: 'var(--radius-pill)',
            fontSize: '12px',
            fontWeight: 700,
            background: row.isActive ? '#e6f4ea' : '#fdeaea',
            color: row.isActive ? 'var(--success)' : 'var(--error)',
          }}
        >
          {row.isActive ? 'نشط' : 'معطل'}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      loading={loading}
      emptyMessage="لا توجد منتجات مطابقة — جرّب تعديل البحث أو أضف منتجاً جديداً"
      renderActions={(row) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={() => onEdit(row)} style={actionBtnStyle('var(--primary)')}>
            تعديل
          </button>
          <button type="button" onClick={() => onDelete(row)} style={actionBtnStyle('var(--error)')}>
            حذف
          </button>
        </div>
      )}
    />
  );
};

const actionBtnStyle = (color) => ({
  padding: '7px 14px',
  borderRadius: 'var(--radius-sm)',
  border: `1px solid ${color}`,
  background: 'transparent',
  color,
  fontSize: '12.5px',
  fontWeight: 700,
  cursor: 'pointer',
});

export default AdminProductList;
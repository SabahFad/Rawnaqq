
import { useState, useEffect, useCallback, useRef } from 'react';
import { getAllProductsAdmin, deleteProduct } from '../../api/productApi';
import { getCategories } from '../../api/categoryApi';
import AdminProductList from '../../components/admin/AdminProductList';
import AdminProductForm from '../../components/admin/AdminProductForm';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import useToast from '../../hooks/useToast';

const AdminProducts = () => {
  const { showSuccess, showError } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ─── جلب الأقسام مرة واحدة ────────────────────────────────
  useEffect(() => {
    getCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : data.categories || []))
      .catch(() => showError('تعذر تحميل الأقسام'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── جلب المنتجات عند تغيّر الصفحة/البحث/الفلتر ───────────
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProductsAdmin({
        page,
        limit: 10,
        search: search || undefined,
        category: categoryFilter || undefined,
      });
      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر تحميل المنتجات');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, categoryFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ─── Debounce: تأخير 400ms قبل إرسال طلب بحث فعلي ──────────
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setEditingProduct(null);
    fetchProducts();
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(productToDelete._id);
      showSuccess('تم حذف المنتج بنجاح');
      setConfirmOpen(false);
      setProductToDelete(null);
      // إذا كانت آخر عنصر بالصفحة، ارجع صفحة للخلف
      if (products.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchProducts();
      }
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر حذف المنتج');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ direction: 'rtl' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
        }}
      >
        <h1 style={{ fontSize: '22px', color: 'var(--primary)' }}>إدارة المنتجات</h1>
        <button type="button" onClick={handleOpenAdd} style={addBtnStyle}>
          ➕ إضافة منتج
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
        <input
          type="text"
          placeholder="بحث بالاسم..."
          value={searchInput}
          onChange={handleSearchChange}
          style={{ ...filterInputStyle, flex: 2, minWidth: '200px' }}
        />
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          style={{ ...filterInputStyle, flex: 1, minWidth: '160px' }}
        >
          <option value="">كل الأقسام</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <AdminProductList
        products={products}
        loading={loading}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteClick}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {formOpen && (
        <div
          onClick={() => setFormOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1900,
            background: 'rgba(36,20,32,0.55)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            padding: '30px 16px',
            overflowY: 'auto',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              maxWidth: '640px',
              width: '100%',
              padding: '28px',
            }}
          >
            <h2 style={{ fontSize: '18px', marginBottom: '18px' }}>
              {editingProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}
            </h2>
            <AdminProductForm
              product={editingProduct}
              categories={categories}
              onSuccess={handleFormSuccess}
              onCancel={() => setFormOpen(false)}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="حذف المنتج"
        message={`هل أنت متأكد من حذف "${productToDelete?.name || ''}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmText={deleting ? 'جاري الحذف...' : 'حذف'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

const addBtnStyle = {
  padding: '11px 20px',
  borderRadius: 'var(--radius-sm)',
  border: 'none',
  background: 'var(--gradient)',
  color: '#fff',
  fontWeight: 800,
  fontSize: '14px',
  cursor: 'pointer',
};

const filterInputStyle = {
  padding: '10px 14px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-light)',
  fontSize: '14px',
  fontFamily: 'var(--font-body)',
  background: 'var(--bg-card)',
  color: 'var(--text-primary)',
};

export default AdminProducts;
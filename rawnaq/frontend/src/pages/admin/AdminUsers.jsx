import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import useToast from '../../hooks/useToast';

/* ─── API helpers ─── */
// لازم نضيف هالمسارات للباك (موجودة أصلاً عبر /api/auth)
// الأدمن يستخدم endpoint خاص لجلب المستخدمين
const fetchUsers = (params) =>
  axiosInstance.get('/users', { params }).then((r) => r.data);
const toggleUserStatus = (id, isActive) =>
  axiosInstance.patch(`/users/${id}/status`, { isActive }).then((r) => r.data);
const deleteUserById = (id) =>
  axiosInstance.delete(`/users/${id}`).then((r) => r.data);

/* ─── AdminUsers ─── */
const AdminUsers = () => {
  const { showSuccess, showError } = useToast();

  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch]           = useState('');
  const [roleFilter, setRoleFilter]   = useState('');
  const [backendReady, setBackendReady] = useState(true);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete]       = useState(null);
  const [deleting, setDeleting]       = useState(false);

  const [statusConfirm, setStatusConfirm] = useState(null); // {user, newActive}

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUsers({ page, limit: 10, search: search || undefined, role: roleFilter || undefined });
      setUsers(data.users || []);
      setTotalPages(data.pages || 1);
      setBackendReady(true);
    } catch (err) {
      if (err.response?.status === 404) {
        setBackendReady(false);
      } else {
        showError('تعذر تحميل المستخدمين');
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const handleToggleStatus = async () => {
    if (!statusConfirm) return;
    try {
      await toggleUserStatus(statusConfirm.user._id, statusConfirm.newActive);
      showSuccess(statusConfirm.newActive ? 'تم تفعيل الحساب' : 'تم تعطيل الحساب');
      setStatusConfirm(null);
      load();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر تغيير الحالة');
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteUserById(toDelete._id);
      showSuccess('تم حذف المستخدم');
      setConfirmOpen(false);
      setToDelete(null);
      if (users.length === 1 && page > 1) setPage((p) => p - 1);
      else load();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر حذف المستخدم');
    } finally {
      setDeleting(false);
    }
  };

  // ─── Backend Route Missing Notice ───────────────────────
  if (!backendReady) {
    return (
      <div style={{ direction: 'rtl' }}>
        <h1 style={{ fontSize: '22px', color: 'var(--primary)', marginBottom: '20px' }}>إدارة المستخدمين</h1>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '32px', textAlign: 'center' }}>
          <p style={{ fontSize: '18px', marginBottom: '12px' }}>⚙️ مسارات المستخدمين غير موجودة في الباك إند بعد</p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '14px' }}>
            أضف الملف <code style={codeStyle}>backend/routes/userRoutes.js</code> وضع فيه المسارات التالية:
          </p>
          <pre style={preStyle}>{BACKEND_SNIPPET}</pre>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '16px' }}>
            ثم أضف في <code style={codeStyle}>server.js</code>: <br />
            <code style={codeStyle}>{'app.use(\'/api/users\', require(\'./routes/userRoutes\'));'}</code>
          </p>
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: 'name',
      label: 'الاسم',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 800, color: 'var(--primary)', flexShrink: 0 }}>
            {row.name?.[0]?.toUpperCase() || '؟'}
          </div>
          <span style={{ fontWeight: 700 }}>{row.name}</span>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'البريد الإلكتروني',
      render: (row) => <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{row.email}</span>,
    },
    {
      key: 'phone',
      label: 'الهاتف',
      render: (row) => row.phone || <span style={{ color: 'var(--text-muted)' }}>—</span>,
    },
    {
      key: 'role',
      label: 'الصلاحية',
      render: (row) => (
        <span style={{
          display: 'inline-block', padding: '4px 10px',
          borderRadius: 'var(--radius-pill)', fontSize: '12px', fontWeight: 700,
          background: row.role === 'admin' ? '#fdf4ff' : 'var(--bg-light)',
          color: row.role === 'admin' ? '#7c3aed' : 'var(--text-secondary)',
        }}>
          {row.role === 'admin' ? '👑 أدمن' : 'مستخدم'}
        </span>
      ),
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
      label: 'تاريخ التسجيل',
      render: (row) => <span style={{ fontSize: '13px' }}>{new Date(row.createdAt).toLocaleDateString('ar-EG')}</span>,
    },
  ];

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '22px', color: 'var(--primary)' }}>إدارة المستخدمين</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>إجمالي: {users.length} مستخدم</span>
      </div>

      {/* فلاتر */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
        <input
          type="text"
          placeholder="بحث بالاسم أو البريد..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{ ...filterInput, flex: 2, minWidth: '200px' }}
        />
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          style={{ ...filterInput, flex: 1, minWidth: '150px' }}
        >
          <option value="">كل الصلاحيات</option>
          <option value="user">مستخدم</option>
          <option value="admin">أدمن</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        emptyMessage="لا يوجد مستخدمون مطابقون"
        renderActions={(row) => (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setStatusConfirm({ user: row, newActive: !row.isActive })}
              style={actionBtn(row.isActive ? '#f59e0b' : 'var(--success)')}
            >
              {row.isActive ? 'تعطيل' : 'تفعيل'}
            </button>
            <button
              type="button"
              onClick={() => { setToDelete(row); setConfirmOpen(true); }}
              style={actionBtn('var(--error)')}
              disabled={row.role === 'admin'}
              title={row.role === 'admin' ? 'لا يمكن حذف الأدمن' : ''}
            >
              حذف
            </button>
          </div>
        )}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* تأكيد تغيير الحالة */}
      <ConfirmDialog
        open={Boolean(statusConfirm)}
        title={statusConfirm?.newActive ? 'تفعيل الحساب' : 'تعطيل الحساب'}
        message={`هل تريد ${statusConfirm?.newActive ? 'تفعيل' : 'تعطيل'} حساب "${statusConfirm?.user?.name}"؟`}
        confirmText={statusConfirm?.newActive ? 'تفعيل' : 'تعطيل'}
        danger={!statusConfirm?.newActive}
        onConfirm={handleToggleStatus}
        onCancel={() => setStatusConfirm(null)}
      />

      {/* تأكيد الحذف */}
      <ConfirmDialog
        open={confirmOpen}
        title="حذف المستخدم"
        message={`هل أنت متأكد من حذف "${toDelete?.name}"؟ لا يمكن التراجع.`}
        confirmText={deleting ? 'جاري الحذف...' : 'حذف'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

/* ─── Backend snippet ─── */
const BACKEND_SNIPPET = `// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const asyncHandler = require('express-async-handler');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// GET /api/users — جلب كل المستخدمين
router.get('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const page  = Number(req.query.page)  || 1;
  const limit = Number(req.query.limit) || 10;
  const skip  = (page - 1) * limit;
  const filter = {};
  if (req.query.role)   filter.role = req.query.role;
  if (req.query.search) {
    const rx = new RegExp(req.query.search, 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ users, page, pages: Math.ceil(total / limit), total });
}));

// PATCH /api/users/:id/status — تفعيل/تعطيل
router.patch('/:id/status', protect, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('المستخدم غير موجود'); }
  user.isActive = Boolean(req.body.isActive);
  await user.save();
  res.json(user);
}));

// DELETE /api/users/:id — حذف مستخدم
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('المستخدم غير موجود'); }
  if (user.role === 'admin') { res.status(400); throw new Error('لا يمكن حذف الأدمن'); }
  await user.deleteOne();
  res.json({ message: 'تم الحذف' });
}));

module.exports = router;`;

/* ─── Styles ─── */
const filterInput = { padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '14px', fontFamily: 'var(--font-body)', background: 'var(--bg-card)', color: 'var(--text-primary)' };
const actionBtn = (color) => ({ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}`, background: 'transparent', color, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' });
const codeStyle = { background: 'var(--bg-light)', padding: '2px 6px', borderRadius: '6px', fontSize: '12.5px', fontFamily: 'monospace' };
const preStyle  = { background: '#1e1e2e', color: '#cdd6f4', padding: '16px', borderRadius: 'var(--radius-sm)', fontSize: '12px', textAlign: 'left', overflowX: 'auto', direction: 'ltr', fontFamily: 'monospace', lineHeight: 1.6 };

export default AdminUsers;
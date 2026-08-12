import { useState, useEffect, useCallback } from 'react';
import { getMessages, updateMessageStatus, deleteMessage } from '../../api/contactApi';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import useToast from '../../hooks/useToast';

/* ─── MessageDetailModal ─── */
const MessageDetailModal = ({ message, onClose, onMarkRead }) => {
  useEffect(() => {
    // فتح الرسالة = تعليمها كمقروءة تلقائياً
    if (!message.isRead) onMarkRead(message._id, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div onClick={onClose} style={overlayStyle}>
      <div onClick={(e) => e.stopPropagation()} style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '17px' }}>تفاصيل الرسالة</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
        </div>

        <div style={infoBlock}>
          <p style={infoRow}><strong>الاسم:</strong> {message.name}</p>
          <p style={infoRow}><strong>البريد الإلكتروني:</strong> {message.email}</p>
          {message.phone && <p style={infoRow}><strong>الهاتف:</strong> {message.phone}</p>}
          <p style={infoRow}><strong>الموضوع:</strong> {message.subject || '—'}</p>
          <p style={infoRow}><strong>التاريخ:</strong> {new Date(message.createdAt).toLocaleString('ar-EG')}</p>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px' }}>نص الرسالة</h3>
          <p style={{ fontSize: '14px', lineHeight: 1.8, background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', padding: '14px', whiteSpace: 'pre-wrap' }}>
            {message.message}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <a href={`mailto:${message.email}`} style={submitBtnStyle}>
            الرد عبر البريد
          </a>
          <button onClick={onClose} style={cancelBtnStyle}>إغلاق</button>
        </div>
      </div>
    </div>
  );
};

/* ─── AdminContact ─── */
const AdminContact = () => {
  const { showSuccess, showError } = useToast();

  const [messages, setMessages]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState(''); // '' | 'true' | 'false'

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [confirmOpen, setConfirmOpen]         = useState(false);
  const [toDelete, setToDelete]               = useState(null);
  const [deleting, setDeleting]               = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMessages({ page, limit: 10, isRead: statusFilter || undefined });
      setMessages(data.messages || []);
      setTotalPages(data.pages || 1);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      showError('تعذر تحميل رسائل التواصل');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleMarkRead = async (id, isRead) => {
    try {
      await updateMessageStatus(id, isRead);
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, isRead } : m)));
      setUnreadCount((c) => (isRead ? Math.max(c - 1, 0) : c + 1));
    } catch {
      showError('تعذر تحديث حالة الرسالة');
    }
  };

  const handleDeleteClick = (message) => { setToDelete(message); setConfirmOpen(true); };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteMessage(toDelete._id);
      showSuccess('تم حذف الرسالة');
      setConfirmOpen(false);
      setToDelete(null);
      if (messages.length === 1 && page > 1) setPage((p) => p - 1);
      else load();
    } catch (err) {
      showError(err.response?.data?.message || 'تعذر حذف الرسالة');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'isRead',
      label: 'الحالة',
      render: (row) => (
        <span
          style={{
            display: 'inline-block',
            padding: '4px 10px',
            borderRadius: 'var(--radius-pill)',
            fontSize: '12px',
            fontWeight: 700,
            background: row.isRead ? '#dcfce7' : '#fef3c7',
            color: row.isRead ? 'var(--success)' : '#f59e0b',
          }}
        >
          {row.isRead ? 'مقروءة' : 'جديدة'}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'المرسل',
      render: (row) => (
        <div>
          <p style={{ fontWeight: 700, fontSize: '13.5px' }}>{row.name}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{row.email}</p>
        </div>
      ),
    },
    {
      key: 'subject',
      label: 'الموضوع',
      render: (row) => <span style={{ fontSize: '13.5px' }}>{row.subject || '—'}</span>,
    },
    {
      key: 'message',
      label: 'الرسالة',
      render: (row) => (
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          {row.message.length > 50 ? `${row.message.slice(0, 50)}…` : row.message}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'التاريخ',
      render: (row) => <span style={{ fontSize: '13px' }}>{new Date(row.createdAt).toLocaleDateString('ar-EG')}</span>,
    },
  ];

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '22px', color: 'var(--primary)' }}>
          رسائل التواصل
          {unreadCount > 0 && (
            <span
              style={{
                display: 'inline-block',
                marginRight: '10px',
                padding: '3px 10px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--gradient)',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 800,
                verticalAlign: 'middle',
              }}
            >
              {unreadCount} جديدة
            </span>
          )}
        </h1>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '14px', fontFamily: 'var(--font-body)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
        >
          <option value="">كل الرسائل</option>
          <option value="false">غير مقروءة فقط</option>
          <option value="true">مقروءة فقط</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={messages}
        loading={loading}
        emptyMessage="لا توجد رسائل تواصل"
        renderActions={(row) => (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => setSelectedMessage(row)} style={actionBtn('var(--primary)')}>
              عرض
            </button>
            <button
              type="button"
              onClick={() => handleMarkRead(row._id, !row.isRead)}
              style={actionBtn(row.isRead ? 'var(--text-muted)' : 'var(--success)')}
            >
              {row.isRead ? 'تعليم كغير مقروءة' : 'تعليم كمقروءة'}
            </button>
            <button type="button" onClick={() => handleDeleteClick(row)} style={actionBtn('var(--error)')}>
              حذف
            </button>
          </div>
        )}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {selectedMessage && (
        <MessageDetailModal
          message={selectedMessage}
          onClose={() => setSelectedMessage(null)}
          onMarkRead={handleMarkRead}
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="حذف الرسالة"
        message={`هل أنت متأكد من حذف رسالة "${toDelete?.name || ''}"؟`}
        confirmText={deleting ? 'جاري الحذف...' : 'حذف'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

/* ─── Styles ─── */
const overlayStyle = { position: 'fixed', inset: 0, zIndex: 1900, background: 'rgba(36,20,32,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '30px 16px', overflowY: 'auto' };
const modalStyle   = { background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', width: '100%', maxWidth: '560px', padding: '28px', direction: 'rtl' };
const infoBlock    = { background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', padding: '14px', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' };
const infoRow      = { fontSize: '13.5px', color: 'var(--text-primary)' };
const cancelBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', background: 'var(--bg-card)', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '14px', cursor: 'pointer', textAlign: 'center' };
const submitBtnStyle = { flex: 1, padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--gradient)', color: '#fff', fontWeight: 800, fontSize: '14px', cursor: 'pointer', textAlign: 'center', textDecoration: 'none', display: 'inline-block' };
const actionBtn = (color) => ({ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: `1px solid ${color}`, background: 'transparent', color, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' });

export default AdminContact;
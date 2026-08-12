import Spinner from './Spinner';

/**
 * مكون جدول عام قابل لإعادة الاستخدام في كل صفحات الأدمن.
 *
 * columns: [{ key, label, render?(row) }]
 * data: array
 * loading: boolean
 * emptyMessage: string
 * renderActions: (row) => ReactNode
 */
const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'لا توجد بيانات لعرضها',
  renderActions,
}) => {
  if (loading) return <Spinner text="جاري تحميل البيانات..." />;

  if (!data.length) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: 'var(--text-muted)',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-light)',
        }}
      >
        <p style={{ fontSize: '15px' }}>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div
      style={{
        overflowX: 'auto',
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse', direction: 'rtl', minWidth: '600px' }}>
        <thead>
          <tr style={{ background: 'var(--bg-light)' }}>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  textAlign: 'right',
                  padding: '14px 16px',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  color: 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                }}
              >
                {col.label}
              </th>
            ))}
            {renderActions && (
              <th style={{ padding: '14px 16px', fontSize: '13.5px', fontWeight: 800, color: 'var(--text-secondary)' }}>
                إجراءات
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={row._id || row.id || idx}
              style={{ borderTop: '1px solid var(--border-light)' }}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  style={{
                    padding: '14px 16px',
                    fontSize: '14px',
                    color: 'var(--text-primary)',
                  }}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
              {renderActions && (
                <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                  {renderActions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
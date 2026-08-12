const Pagination = ({ currentPage = 1, totalPages = 1, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  const btnStyle = (active) => ({
    minWidth: '36px',
    height: '36px',
    padding: '0 8px',
    borderRadius: 'var(--radius-sm)',
    border: active ? 'none' : '1px solid var(--border-light)',
    background: active ? 'var(--gradient)' : 'var(--bg-card)',
    color: active ? '#fff' : 'var(--text-secondary)',
    fontWeight: active ? 800 : 600,
    fontSize: '14px',
    cursor: active ? 'default' : 'pointer',
    transition: 'all 0.2s',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        flexWrap: 'wrap',
        padding: '20px 0',
        direction: 'rtl',
      }}
    >
      <button
        type="button"
        style={btnStyle(false)}
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        السابق
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          style={btnStyle(p === currentPage)}
          onClick={() => p !== currentPage && onPageChange(p)}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        style={btnStyle(false)}
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        التالي
      </button>
    </div>
  );
};

export default Pagination;
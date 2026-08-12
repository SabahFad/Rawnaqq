const Spinner = ({ text = 'جاري التحميل...' }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      gap: '16px',
      color: 'var(--text-muted)',
    }}
  >
    <div
      style={{
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        border: '3px solid var(--border-light)',
        borderTopColor: 'var(--primary)',
        animation: 'spin 0.8s linear infinite',
      }}
    />
    <p style={{ fontSize: '14px', margin: 0 }}>{text}</p>
  </div>
);

export default Spinner;
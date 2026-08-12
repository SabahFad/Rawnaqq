import { Link } from 'react-router-dom';

const SectionHeader = ({ title, subtitle, linkTo, linkText }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: '32px',
      flexWrap: 'wrap',
      gap: '14px',
      direction: 'rtl',
    }}
  >
    <div>
      {subtitle && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '6px',
          }}
        >
          <span className="gold-divider" />
          <p
            style={{
              fontSize: '12.5px',
              fontWeight: 700,
              color: 'var(--gold)',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              margin: 0,
            }}
          >
            {subtitle}
          </p>
        </div>
      )}
      <h2
        style={{
          fontSize: 'clamp(22px, 3vw, 30px)',
          fontWeight: 900,
          color: 'var(--text-primary)',
          margin: 0,
          lineHeight: 1.2,
        }}
      >
        {title}
      </h2>
    </div>

    {linkTo && linkText && (
      <Link
        to={linkTo}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '14px',
          fontWeight: 700,
          color: 'var(--primary)',
          border: '2px solid var(--primary)',
          borderRadius: 'var(--radius-pill)',
          padding: '9px 20px',
          transition: 'all 0.2s',
          whiteSpace: 'nowrap',
          textDecoration: 'none',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--primary)';
          e.currentTarget.style.color = '#fff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--primary)';
        }}
      >
        {linkText}
        <span style={{ fontSize: '18px' }}>←</span>
      </Link>
    )}
  </div>
);

export default SectionHeader;
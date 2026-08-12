const features = [
  {
    icon: '🚚',
    num: '01',
    title: 'شحن مجاني',
    desc: 'عند الطلب بأكثر من ₪200',
  },
  {
    icon: '✅',
    num: '02',
    title: 'منتجات أصلية 100%',
    desc: 'مضمونة ومعتمدة من الموردين',
  },
  {
    icon: '↩️',
    num: '03',
    title: 'إرجاع مجاني',
    desc: 'خلال 14 يوماً من الاستلام',
  },
  {
    icon: '🔒',
    num: '04',
    title: 'دفع آمن',
    desc: 'بيانات محمية بالكامل',
  },
];

const WhyUsSection = () => (
  <section style={{ background: 'var(--bg-dark)', padding: 0 }}>
    <div className="container">
      <div className="whyus-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {features.map((f, i) => (
          <div
            key={i}
            className="fade-up"
            style={{
              padding: '36px 24px',
              borderRight:
                i !== features.length - 1
                  ? '1px solid rgba(241,231,218,0.12)'
                  : 'none',
              animationDelay: `${i * 0.1}s`,
              opacity: 0,
            }}
          >
            <span
              style={{
                fontSize: '12px',
                color: 'var(--gold)',
                letterSpacing: '2px',
                display: 'block',
                marginBottom: '10px',
                fontWeight: 700,
              }}
            >
              {f.num}
            </span>
            <h4
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--text-on-dark)',
                margin: '0 0 6px',
              }}
            >
              {f.title}
            </h4>
            <p
              style={{
                fontSize: '12.5px',
                color: 'rgba(241,231,218,0.55)',
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </div>

    <style>{`
      @media (max-width: 768px) {
        .whyus-grid {
          grid-template-columns: repeat(2, 1fr) !important;
        }
        .whyus-grid > div:nth-child(2n) {
          border-right: none !important;
        }
        .whyus-grid > div {
          border-bottom: 1px solid rgba(241,231,218,0.12);
        }
        .whyus-grid > div:nth-last-child(-n+2) {
          border-bottom: none;
        }
      }
    `}</style>
  </section>
);

export default WhyUsSection;
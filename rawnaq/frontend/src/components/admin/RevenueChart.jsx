// ─── رسم بياني بسيط (أعمدة) لإيرادات آخر 7 أيام ──────────────────
// مكتوب بـ SVG خام بدون أي مكتبة خارجية (لا حاجة لتثبيت recharts أو غيرها)
const RevenueChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '30px 0' }}>
        لا توجد بيانات مبيعات كافية بعد لعرض الرسم البياني
      </p>
    );
  }

  const width   = 700;
  const height  = 200;
  const padding = 28;
  const barGap  = 10;
  const barWidth = (width - padding * 2) / data.length - barGap;

  const max = Math.max(...data.map((d) => d.revenue), 1);

  const formatDay = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' });
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${width} ${height + 34}`} style={{ width: '100%', minWidth: '460px', height: 'auto' }}>
        <defs>
          <linearGradient id="revenueBarGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0457a" />
            <stop offset="100%" stopColor="#b8295c" />
          </linearGradient>
        </defs>

        {/* خط القاعدة */}
        <line x1={padding} y1={height} x2={width - padding} y2={height} stroke="#f0dce8" strokeWidth="1" />

        {data.map((d, i) => {
          const barHeight = d.revenue > 0 ? Math.max((d.revenue / max) * (height - 24), 4) : 2;
          const x = padding + i * (barWidth + barGap);
          const y = height - barHeight;

          return (
            <g key={d.date}>
              <rect
                x={x}
                y={y}
                width={Math.max(barWidth, 4)}
                height={barHeight}
                rx="5"
                fill={d.revenue > 0 ? 'url(#revenueBarGradient)' : '#f0dce8'}
              />
              {d.revenue > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#b8295c"
                >
                  {d.revenue.toLocaleString('ar-PS')}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={height + 20}
                textAnchor="middle"
                fontSize="10.5"
                fill="#9a8a92"
              >
                {formatDay(d.date)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default RevenueChart;
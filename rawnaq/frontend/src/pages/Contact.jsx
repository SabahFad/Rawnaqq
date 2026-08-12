import { useState } from 'react';
import axiosInstance from '../api/axios';

/* ══════════════════════════════════════════════════════
   صفحة تواصل معنا — رونق كوزمتيكس
   ══════════════════════════════════════════════════════ */

const INFO_CARDS = [
  {
    icon: '📍',
    title: 'العنوان',
    lines: ['نابلس، فلسطين', 'شارع فيصل، المركز التجاري'],
  },
  {
    icon: '📞',
    title: 'الهاتف',
    lines: ['+970 59 123 4567', '+970 59 765 4321'],
    href: 'tel:+97059123456',
  },
  {
    icon: '✉️',
    title: 'البريد الإلكتروني',
    lines: ['info@rawnaq.com', 'support@rawnaq.com'],
    href: 'mailto:info@rawnaq.com',
  },
  {
    icon: '🕐',
    title: 'أوقات العمل',
    lines: ['السبت – الخميس: ٩ص – ١٠م', 'الجمعة: ٢م – ١٠م'],
  },
];

const SOCIALS = [
  { icon: '📸', label: 'Instagram', href: '#', color: '#e1306c' },
  { icon: '📘', label: 'Facebook',  href: '#', color: '#1877f2' },
  { icon: '🎵', label: 'TikTok',    href: '#', color: '#010101' },
  { icon: '💬', label: 'WhatsApp',  href: '#', color: '#25d366' },
];

const SUBJECTS = [
  'استفسار عن منتج',
  'طلب أو شحن',
  'شكوى أو ملاحظة',
  'طلب عرض سعر للجملة',
  'تعاون أو شراكة',
  'أخرى',
];

const Contact = () => {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', subject: '', message: '',
  });
  const [errors, setErrors]   = useState({});
  const [status, setStatus]   = useState('idle'); // idle | loading | success | error
  const [serverMsg, setServerMsg] = useState('');

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim())    next.name    = 'الاسم مطلوب';
    if (!form.email.trim())   next.email   = 'البريد الإلكتروني مطلوب';
    else if (!/\S+@\S+\.\S+/.test(form.email)) next.email = 'صيغة البريد غير صحيحة';
    if (!form.subject)        next.subject = 'اختر موضوع الرسالة';
    if (!form.message.trim()) next.message = 'الرسالة مطلوبة';
    else if (form.message.trim().length < 10) next.message = 'الرسالة قصيرة جداً (١٠ أحرف على الأقل)';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('loading');
    setServerMsg('');

    try {
      await axiosInstance.post('/contact', form);
      setStatus('success');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      setErrors({});
    } catch (err) {
      setStatus('error');
      setServerMsg(err.response?.data?.message || 'حدث خطأ، حاول مرة ثانية');
    }
  };

  const resetForm = () => { setStatus('idle'); setServerMsg(''); };

  return (
    <div className="page-content" style={{ direction: 'rtl', background: 'var(--bg-main)' }}>

      {/* ══ Hero ══════════════════════════════════════════ */}
      <section style={heroSection}>
        <div style={heroBg} />
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center', paddingTop: '64px', paddingBottom: '64px' }}>
          <span style={heroEyebrow}>🌸 نحن هنا لك</span>
          <h1 style={heroTitle}>تواصلي معنا</h1>
          <p style={heroSub}>
            فريقنا جاهز للإجابة على كل أسئلتك وتقديم أفضل تجربة تسوّق
          </p>
        </div>
      </section>

      {/* ══ Info Cards ════════════════════════════════════ */}
      <section className="container" style={{ paddingTop: '48px', paddingBottom: '0' }}>
        <div style={infoGrid}>
          {INFO_CARDS.map((card) => (
            <InfoCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* ══ Form + Socials ════════════════════════════════ */}
      <section className="container" style={{ paddingTop: '52px', paddingBottom: '64px' }}>
        <div style={twoCol}>

          {/* ── النموذج ── */}
          <div style={formCard}>
            <div style={{ marginBottom: '28px' }}>
              <p style={cardEyebrow}>أرسلي رسالتك</p>
              <h2 style={cardTitle}>نموذج التواصل</h2>
            </div>

            {status === 'success' ? (
              <SuccessBanner onReset={resetForm} />
            ) : (
              <form onSubmit={handleSubmit} noValidate>

                {/* الاسم + البريد */}
                <div style={formRow}>
                  <Field label="الاسم الكامل *" error={errors.name}>
                    <input
                      value={form.name}
                      onChange={set('name')}
                      placeholder="مثال: سارة أحمد"
                      style={inputStyle(errors.name)}
                    />
                  </Field>
                  <Field label="البريد الإلكتروني *" error={errors.email}>
                    <input
                      type="email"
                      value={form.email}
                      onChange={set('email')}
                      placeholder="example@email.com"
                      style={{ ...inputStyle(errors.email), direction: 'ltr', textAlign: 'right' }}
                    />
                  </Field>
                </div>

                {/* الهاتف + الموضوع */}
                <div style={formRow}>
                  <Field label="رقم الهاتف (اختياري)">
                    <input
                      value={form.phone}
                      onChange={set('phone')}
                      placeholder="+970 5X XXX XXXX"
                      style={{ ...inputStyle(), direction: 'ltr', textAlign: 'right' }}
                    />
                  </Field>
                  <Field label="موضوع الرسالة *" error={errors.subject}>
                    <select value={form.subject} onChange={set('subject')} style={inputStyle(errors.subject)}>
                      <option value="">اختر الموضوع...</option>
                      {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                </div>

                {/* الرسالة */}
                <Field label="الرسالة *" error={errors.message}>
                  <textarea
                    value={form.message}
                    onChange={set('message')}
                    rows={5}
                    placeholder="اكتبي رسالتك هنا..."
                    style={{ ...inputStyle(errors.message), resize: 'vertical', minHeight: '130px' }}
                  />
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', textAlign: 'left', marginTop: '4px' }}>
                    {form.message.length} / 500
                  </span>
                </Field>

                {/* خطأ السيرفر */}
                {status === 'error' && (
                  <div style={errorBanner}>{serverMsg}</div>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  style={submitBtn(status === 'loading')}
                >
                  {status === 'loading' ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                      <span style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                      جاري الإرسال...
                    </span>
                  ) : '✉️ إرسال الرسالة'}
                </button>
              </form>
            )}
          </div>

          {/* ── الجانب الأيسر ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* تواصل عبر واتساب */}
            <div style={whatsappCard}>
              <div style={{ fontSize: '36px', marginBottom: '12px' }}>💬</div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, marginBottom: '8px', color: 'var(--bg-card)' }}>
                تحدثي معنا مباشرة
              </h3>
              <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.85)', marginBottom: '18px', lineHeight: 1.7 }}>
                للردّ السريع، تواصلي معنا عبر واتساب وسنجيبك خلال دقائق
              </p>
              <a
                href="https://wa.me/97059123456"
                target="_blank"
                rel="noopener noreferrer"
                style={waBtn}
              >
                ابدأ المحادثة →
              </a>
            </div>

            {/* وسائل التواصل */}
            <div style={socialCard}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '16px', color: 'var(--text-primary)' }}>
                تابعينا على
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {SOCIALS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={socialBtn(s.color)}>
                    <span style={{ fontSize: '20px' }}>{s.icon}</span>
                    <span style={{ fontSize: '13px', fontWeight: 700 }}>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* ساعات العمل */}
            <div style={hoursCard}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px', color: 'var(--text-primary)' }}>
                🕐 ساعات العمل
              </h3>
              {[
                { day: 'السبت – الخميس', time: '٩:٠٠ص – ١٠:٠٠م' },
                { day: 'الجمعة',          time: '٢:٠٠م – ١٠:٠٠م' },
              ].map((r) => (
                <div key={r.day} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)', fontSize: '13.5px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{r.day}</span>
                  <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{r.time}</span>
                </div>
              ))}
              <p style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                🟢 نرد على رسائل الإنترنت في أي وقت
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ══ Map placeholder ═══════════════════════════════ */}
      <section style={{ background: 'var(--bg-dark)', padding: '48px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <p style={{ color: 'var(--gold)', fontSize: '12.5px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '8px' }}>موقعنا</p>
            <h2 style={{ color: 'var(--text-on-dark)', fontSize: '24px', fontWeight: 900 }}>زوري متجرنا</h2>
          </div>
          <div style={mapFrame}>
            <iframe
              title="موقع رونق كوزمتيكس"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d26752.07487987!2d35.25!3d32.22!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ce1ebad702b0f%3A0x4e065b9aa0e5b48!2sNablus!5e0!3m2!1sar!2sps!4v1"
              width="100%"
              height="100%"
              style={{ border: 'none', borderRadius: 'var(--radius-md)' }}
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </section>

    </div>
  );
};

/* ══ Sub-components ══════════════════════════════════════ */

const InfoCard = ({ icon, title, lines, href }) => {
  const content = (
    <div style={infoCardStyle}>
      <div style={infoIconBox}>{icon}</div>
      <div>
        <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>{title}</p>
        {lines.map((l) => (
          <p key={l} style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.6 }}>{l}</p>
        ))}
      </div>
    </div>
  );
  return href ? <a href={href} style={{ textDecoration: 'none' }}>{content}</a> : content;
};

const Field = ({ label, error, children }) => (
  <div style={{ marginBottom: '16px', flex: 1 }}>
    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '7px' }}>
      {label}
    </label>
    {children}
    {error && <p style={{ color: 'var(--error)', fontSize: '12px', marginTop: '5px' }}>{error}</p>}
  </div>
);

const SuccessBanner = ({ onReset }) => (
  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
    <div style={{ fontSize: '56px', marginBottom: '16px' }}>🎉</div>
    <h3 style={{ fontSize: '20px', fontWeight: 900, color: 'var(--success)', marginBottom: '10px' }}>
      تم إرسال رسالتك بنجاح!
    </h3>
    <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', lineHeight: 1.7, marginBottom: '24px' }}>
      شكراً لتواصلك معنا 💕 سنرد عليك في أقرب وقت ممكن،<br />عادةً خلال ٢٤ ساعة.
    </p>
    <button onClick={onReset} style={{ padding: '12px 28px', borderRadius: 'var(--radius-pill)', border: '2px solid var(--primary)', background: 'transparent', color: 'var(--primary)', fontWeight: 800, fontSize: '14px', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
      إرسال رسالة أخرى
    </button>
  </div>
);

/* ══ Styles ══════════════════════════════════════════════ */

const heroSection = {
  position: 'relative',
  overflow: 'hidden',
  background: 'var(--bg-dark)',
  minHeight: '260px',
  display: 'flex',
  alignItems: 'center',
};

const heroBg = {
  position: 'absolute', inset: 0,
  background: 'radial-gradient(ellipse 70% 80% at 50% 120%, rgba(224,69,122,0.35) 0%, transparent 70%)',
  pointerEvents: 'none',
};

const heroEyebrow = {
  display: 'inline-block',
  padding: '6px 18px',
  borderRadius: 'var(--radius-pill)',
  background: 'rgba(224,69,122,0.18)',
  color: 'var(--primary)',
  fontSize: '13px',
  fontWeight: 700,
  letterSpacing: '1px',
  marginBottom: '16px',
  border: '1px solid rgba(224,69,122,0.3)',
};

const heroTitle = {
  fontSize: 'clamp(32px, 5vw, 52px)',
  fontWeight: 900,
  color: '#fff',
  marginBottom: '14px',
  lineHeight: 1.2,
};

const heroSub = {
  fontSize: '16px',
  color: 'rgba(255,255,255,0.72)',
  maxWidth: '480px',
  margin: '0 auto',
  lineHeight: 1.7,
};

const infoGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '16px',
};

const infoCardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-light)',
  borderRadius: 'var(--radius-md)',
  padding: '22px',
  display: 'flex',
  alignItems: 'flex-start',
  gap: '14px',
  boxShadow: 'var(--shadow-sm)',
  transition: 'box-shadow 0.2s, transform 0.2s',
};

const infoIconBox = {
  width: '48px', height: '48px', flexShrink: 0,
  borderRadius: 'var(--radius-sm)',
  background: 'var(--primary-light)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '22px',
};

const twoCol = {
  display: 'grid',
  gridTemplateColumns: '1fr 380px',
  gap: '28px',
  alignItems: 'start',
};

const formCard = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-light)',
  borderRadius: 'var(--radius-lg)',
  padding: '36px',
  boxShadow: 'var(--shadow-md)',
};

const cardEyebrow = {
  fontSize: '12px', fontWeight: 700,
  color: 'var(--gold)', textTransform: 'uppercase',
  letterSpacing: '2px', marginBottom: '6px',
};

const cardTitle = {
  fontSize: '22px', fontWeight: 900,
  color: 'var(--text-primary)', margin: 0,
};

const formRow = {
  display: 'flex', gap: '16px', flexWrap: 'wrap',
};

const inputStyle = (hasError) => ({
  width: '100%',
  padding: '11px 14px',
  borderRadius: 'var(--radius-sm)',
  border: `1.5px solid ${hasError ? 'var(--error)' : 'var(--border-light)'}`,
  fontSize: '14px',
  fontFamily: 'var(--font-body)',
  background: 'var(--bg-main)',
  color: 'var(--text-primary)',
  transition: 'border-color 0.2s',
});

const submitBtn = (disabled) => ({
  width: '100%',
  padding: '14px',
  borderRadius: 'var(--radius-sm)',
  border: 'none',
  background: disabled ? 'var(--text-muted)' : 'var(--gradient)',
  color: '#fff',
  fontWeight: 800,
  fontSize: '15px',
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontFamily: 'var(--font-body)',
  marginTop: '8px',
  transition: 'opacity 0.2s',
});

const errorBanner = {
  background: '#fff0f0',
  border: '1px solid var(--error)',
  borderRadius: 'var(--radius-sm)',
  padding: '12px 16px',
  color: 'var(--error)',
  fontSize: '13.5px',
  fontWeight: 600,
  marginBottom: '16px',
};

const whatsappCard = {
  background: 'linear-gradient(135deg, #1a5c35 0%, #25d366 100%)',
  borderRadius: 'var(--radius-md)',
  padding: '28px',
  textAlign: 'center',
};

const waBtn = {
  display: 'inline-block',
  padding: '11px 24px',
  borderRadius: 'var(--radius-pill)',
  background: '#fff',
  color: '#1a5c35',
  fontWeight: 800,
  fontSize: '14px',
  textDecoration: 'none',
  fontFamily: 'var(--font-body)',
};

const socialCard = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-light)',
  borderRadius: 'var(--radius-md)',
  padding: '22px',
  boxShadow: 'var(--shadow-sm)',
};

const socialBtn = (color) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '10px 14px',
  borderRadius: 'var(--radius-sm)',
  border: `1.5px solid ${color}20`,
  background: `${color}10`,
  color,
  textDecoration: 'none',
  fontFamily: 'var(--font-body)',
  transition: 'transform 0.15s',
});

const hoursCard = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-light)',
  borderRadius: 'var(--radius-md)',
  padding: '22px',
  boxShadow: 'var(--shadow-sm)',
};

const mapFrame = {
  width: '100%',
  height: '340px',
  borderRadius: 'var(--radius-md)',
  overflow: 'hidden',
  border: '2px solid rgba(224,69,122,0.2)',
};

export default Contact;
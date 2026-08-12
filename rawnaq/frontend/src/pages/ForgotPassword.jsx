import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../api/authApi';

const S = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #fce4ec 0%, #f3e5f5 100%)',
    padding: '24px',
    fontFamily: "'Cairo', sans-serif",
    direction: 'rtl',
  },
  card: {
    background: '#fff',
    borderRadius: '20px',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 8px 32px rgba(194,24,91,0.12)',
  },
  logo: { textAlign: 'center', marginBottom: '10px' },
  title: {
    fontSize: '26px',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: '0 0 4px',
  },
  subtitle: { fontSize: '13px', color: '#999', margin: '0 0 28px', textAlign: 'center', lineHeight: 1.7 },
  label: { display: 'block', fontSize: '14px', fontWeight: 600, color: '#444', marginBottom: '6px' },
  fieldWrap: { marginBottom: '20px' },
  input: {
    width: '100%', padding: '11px 14px', borderRadius: '10px',
    border: '1.5px solid #e0e0e0', fontSize: '14px',
    fontFamily: "'Cairo', sans-serif", outline: 'none',
    boxSizing: 'border-box', color: '#333', background: '#fafafa',
  },
  errorBox: {
    background: '#fdecea', border: '1px solid #f5c6cb', borderRadius: '10px',
    padding: '10px 14px', marginBottom: '20px', fontSize: '13px',
    color: '#c62828', fontWeight: 600, textAlign: 'center',
  },
  successBox: {
    background: '#e8f5e9', border: '1px solid #c8e6c9', borderRadius: '10px',
    padding: '16px', marginBottom: '10px', fontSize: '13.5px',
    color: '#2e7d32', fontWeight: 600, textAlign: 'center', lineHeight: 1.8,
  },
  devLinkBox: {
    background: '#fdf6f9', border: '1px dashed #e0b4c8', borderRadius: '10px',
    padding: '12px', marginTop: '14px', fontSize: '11.5px', color: '#888',
    wordBreak: 'break-all', textAlign: 'center',
  },
  submitBtn: {
    width: '100%', padding: '13px', borderRadius: '12px', border: 'none',
    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)', color: '#fff',
    fontSize: '15px', fontWeight: 700, fontFamily: "'Cairo', sans-serif",
    cursor: 'pointer', marginTop: '4px',
  },
  submitBtnDisabled: { opacity: 0.65, cursor: 'not-allowed' },
  footer: { textAlign: 'center', marginTop: '22px', fontSize: '13px', color: '#777' },
  link: { color: '#c2185b', fontWeight: 700, textDecoration: 'none', marginRight: '4px' },
};

const ForgotPassword = () => {
  const [email, setEmail]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [sent, setSent]           = useState(false);
  const [devResetUrl, setDevResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError('البريد الإلكتروني مطلوب'); return; }
    setError('');
    setLoading(true);
    try {
      const data = await forgotPassword(email.trim());
      setSent(true);
      // ⚠️ ملاحظة: resetUrl بيرجع مباشرة بالـ response حاليًا لغايات
      // العرض بدون إعداد بريد إلكتروني فعلي (SMTP). بالإنتاج الحقيقي
      // هذا الحقل بينحذف من استجابة الباك ويُرسل الرابط بالبريد فقط.
      if (data.resetUrl) setDevResetUrl(data.resetUrl);
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ، حاولي مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      <div style={S.page}>
        <div style={S.card}>
          <div style={S.logo}>
            <p style={S.title}>رونق كوزمتيكس</p>
          </div>
          <p style={S.subtitle}>
            {sent
              ? 'تحقّقي من بريدكِ الإلكتروني'
              : 'أدخلي بريدكِ الإلكتروني وسنرسل لكِ رابط لإعادة تعيين كلمة المرور'}
          </p>

          {error && <div style={S.errorBox}>{error}</div>}

          {sent ? (
            <>
              <div style={S.successBox}>
                إذا كان البريد الإلكتروني مسجّلاً لدينا، سيصلكِ رابط لإعادة تعيين كلمة المرور خلال دقائق.
              </div>
              {devResetUrl && (
                <div style={S.devLinkBox}>
                  🧪 وضع التطوير — رابط الاسترجاع (بدلاً من البريد):
                  <br />
                  <Link to={devResetUrl.replace(window.location.origin, '')} style={{ color: '#c2185b', fontWeight: 700 }}>
                    فتح رابط إعادة التعيين
                  </Link>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div style={S.fieldWrap}>
                <label style={S.label} htmlFor="email">البريد الإلكتروني</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                  autoComplete="email"
                  style={S.input}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{ ...S.submitBtn, ...(loading ? S.submitBtnDisabled : {}) }}
              >
                {loading ? 'جارِ الإرسال...' : 'إرسال رابط الاسترجاع'}
              </button>
            </form>
          )}

          <div style={S.footer}>
            تذكّرتِ كلمة المرور؟
            <Link to="/login" style={S.link}>تسجيل الدخول</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;

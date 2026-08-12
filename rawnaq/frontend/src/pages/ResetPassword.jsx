import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { resetPassword } from '../api/authApi';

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
  subtitle: { fontSize: '13px', color: '#999', margin: '0 0 28px', textAlign: 'center' },
  label: { display: 'block', fontSize: '14px', fontWeight: 600, color: '#444', marginBottom: '6px' },
  fieldWrap: { marginBottom: '20px' },
  inputWrap: { position: 'relative' },
  input: {
    width: '100%', padding: '11px 14px', borderRadius: '10px',
    border: '1.5px solid #e0e0e0', fontSize: '14px',
    fontFamily: "'Cairo', sans-serif", outline: 'none',
    boxSizing: 'border-box', color: '#333', background: '#fafafa',
  },
  eyeBtn: {
    position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer', color: '#999',
    fontSize: '18px', padding: 0, lineHeight: 1,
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

const EyeOpen   = () => <span>👁</span>;
const EyeClosed = () => <span>🙈</span>;

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [done, setDone]                 = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return; }
    if (password !== confirmPassword) { setError('كلمتا المرور غير متطابقتين'); return; }

    setError('');
    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login', { replace: true }), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'رابط إعادة التعيين غير صالح أو منتهي الصلاحية');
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
            {done ? 'تم تغيير كلمة المرور' : 'أدخلي كلمة المرور الجديدة'}
          </p>

          {error && <div style={S.errorBox}>{error}</div>}

          {done ? (
            <div style={S.successBox}>
              ✓ تم تغيير كلمة المرور بنجاح، جارِ تحويلكِ لصفحة تسجيل الدخول...
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div style={S.fieldWrap}>
                <label style={S.label} htmlFor="password">كلمة المرور الجديدة</label>
                <div style={S.inputWrap}>
                  <input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                    style={{ ...S.input, paddingLeft: '40px' }}
                  />
                  <button
                    type="button"
                    style={S.eyeBtn}
                    onClick={() => setShowPass((v) => !v)}
                    tabIndex={-1}
                    aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  >
                    {showPass ? <EyeClosed /> : <EyeOpen />}
                  </button>
                </div>
              </div>

              <div style={S.fieldWrap}>
                <label style={S.label} htmlFor="confirmPassword">تأكيد كلمة المرور</label>
                <input
                  id="confirmPassword"
                  type={showPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="new-password"
                  style={S.input}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ ...S.submitBtn, ...(loading ? S.submitBtnDisabled : {}) }}
              >
                {loading ? 'جارِ الحفظ...' : 'تغيير كلمة المرور'}
              </button>
            </form>
          )}

          <div style={S.footer}>
            <Link to="/login" style={S.link}>العودة لتسجيل الدخول</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default ResetPassword;

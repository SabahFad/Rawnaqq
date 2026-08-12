import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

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
  logo: {
    textAlign: 'center',
    marginBottom: '28px',
  },
  title: {
    fontSize: '26px',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: '0 0 4px',
  },
  subtitle: {
    fontSize: '13px',
    color: '#999',
    margin: 0,
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 600,
    color: '#444',
    marginBottom: '6px',
  },
  fieldWrap: {
    marginBottom: '20px',
  },
  inputWrap: {
    position: 'relative',
  },
  input: {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '10px',
    border: '1.5px solid #e0e0e0',
    fontSize: '14px',
    fontFamily: "'Cairo', sans-serif",
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
    color: '#333',
    background: '#fafafa',
  },
  inputFocus: {
    borderColor: '#c2185b',
    background: '#fff',
  },
  eyeBtn: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#999',
    fontSize: '18px',
    padding: '0',
    lineHeight: 1,
  },
  errorBox: {
    background: '#fdecea',
    border: '1px solid #f5c6cb',
    borderRadius: '10px',
    padding: '10px 14px',
    marginBottom: '20px',
    fontSize: '13px',
    color: '#c62828',
    fontWeight: 600,
    textAlign: 'center',
  },
  submitBtn: {
    width: '100%',
    padding: '13px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 700,
    fontFamily: "'Cairo', sans-serif",
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.1s',
    marginTop: '4px',
  },
  submitBtnDisabled: {
    opacity: 0.65,
    cursor: 'not-allowed',
  },
  footer: {
    textAlign: 'center',
    marginTop: '22px',
    fontSize: '13px',
    color: '#777',
  },
  link: {
    color: '#c2185b',
    fontWeight: 700,
    textDecoration: 'none',
    marginRight: '4px',
  },
};

const EyeOpen  = () => <span>👁</span>;
const EyeClosed = () => <span>🙈</span>;

const Login = () => {
  const { login, error: authError, loading: authLoading } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [submitting,  setSubmitting]  = useState(false);
  const [focusField,  setFocusField]  = useState('');

  const isLoading = submitting || authLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setSubmitting(true);
    try {
      await login({ email, password });
      const dest = location.state?.from?.pathname || '/';
      navigate(dest, { replace: true });
    } catch {
      // الخطأ موجود في authError من AuthContext
    } finally {
      setSubmitting(false);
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

          {/* Header */}
          <div style={S.logo}>
            <p style={S.title}>رونق كوزمتيكس</p>
            <p style={S.subtitle}>سجّلي دخولك للمتابعة</p>
          </div>

          {/* Error */}
          {authError && <div style={S.errorBox}>{authError}</div>}

          <form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="email">البريد الإلكتروني</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setFocusField('email')}
                onBlur={() => setFocusField('')}
                placeholder="example@email.com"
                required
                autoComplete="email"
                style={{
                  ...S.input,
                  ...(focusField === 'email' ? S.inputFocus : {}),
                }}
              />
            </div>

            {/* Password */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="password">كلمة المرور</label>
              <div style={S.inputWrap}>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusField('password')}
                  onBlur={() => setFocusField('')}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  style={{
                    ...S.input,
                    paddingLeft: '40px',
                    ...(focusField === 'password' ? S.inputFocus : {}),
                  }}
                />
                <button
                  type="button"
                  style={S.eyeBtn}
                  onClick={() => setShowPass(v => !v)}
                  tabIndex={-1}
                  aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showPass ? <EyeClosed /> : <EyeOpen />}
                </button>
              </div>
              <div style={{ textAlign: 'left', marginTop: '8px' }}>
                <Link to="/forgot-password" style={{ fontSize: '12.5px', color: '#c2185b', fontWeight: 600, textDecoration: 'none' }}>
                  نسيتِ كلمة المرور؟
                </Link>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                ...S.submitBtn,
                ...(isLoading ? S.submitBtnDisabled : {}),
              }}
            >
              {isLoading ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
            </button>
          </form>

          {/* Footer */}
          <div style={S.footer}>
            ليس لديك حساب؟
            <Link to="/register" style={S.link}>إنشاء حساب جديد</Link>
          </div>

        </div>
      </div>
    </>
  );
};

export default Login;
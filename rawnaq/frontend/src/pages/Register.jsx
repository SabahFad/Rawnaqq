import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
    maxWidth: '440px',
    boxShadow: '0 8px 32px rgba(194,24,91,0.12)',
  },
  header: {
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
  fieldWrap: {
    marginBottom: '18px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 600,
    color: '#444',
    marginBottom: '6px',
  },
  optional: {
    fontSize: '11px',
    color: '#aaa',
    fontWeight: 400,
    marginRight: '4px',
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
    marginBottom: '18px',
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
    transition: 'opacity 0.2s',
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

const Register = () => {
  const { register, error: authError, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState({
    name: '', email: '', phone: '', password: '', confirm: '',
  });
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focusField,  setFocusField]  = useState('');
  const [clientError, setClientError] = useState('');
  const [submitting,  setSubmitting]  = useState(false);

  const isLoading = submitting || authLoading;

  const set = (key) => (e) => {
    setFields(prev => ({ ...prev, [key]: e.target.value }));
    if (clientError) setClientError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (fields.password.length < 6) {
      setClientError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    if (fields.password !== fields.confirm) {
      setClientError('كلمتا المرور غير متطابقتين');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name:     fields.name,
        email:    fields.email,
        phone:    fields.phone || undefined,
        password: fields.password,
      });
      navigate('/', { replace: true });
    } catch {
      // الخطأ موجود في authError من AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = (key) => ({
    ...S.input,
    ...(focusField === key ? S.inputFocus : {}),
  });

  const displayError = clientError || authError;

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      <div style={S.page}>
        <div style={S.card}>

          <div style={S.header}>
            <p style={S.title}>رونق كوزمتيكس</p>
            <p style={S.subtitle}>إنشاء حساب جديد</p>
          </div>

          {displayError && <div style={S.errorBox}>{displayError}</div>}

          <form onSubmit={handleSubmit} noValidate>

            {/* الاسم الكامل */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="name">الاسم الكامل</label>
              <input
                id="name"
                type="text"
                value={fields.name}
                onChange={set('name')}
                onFocus={() => setFocusField('name')}
                onBlur={() => setFocusField('')}
                placeholder="مثال: سارة أحمد"
                required
                autoComplete="name"
                style={inputStyle('name')}
              />
            </div>

            {/* البريد الإلكتروني */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="email">البريد الإلكتروني</label>
              <input
                id="email"
                type="email"
                value={fields.email}
                onChange={set('email')}
                onFocus={() => setFocusField('email')}
                onBlur={() => setFocusField('')}
                placeholder="example@email.com"
                required
                autoComplete="email"
                style={inputStyle('email')}
              />
            </div>

            {/* رقم الهاتف */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="phone">
                رقم الهاتف
                <span style={S.optional}>(اختياري)</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={fields.phone}
                onChange={set('phone')}
                onFocus={() => setFocusField('phone')}
                onBlur={() => setFocusField('')}
                placeholder="05xxxxxxxx"
                autoComplete="tel"
                style={inputStyle('phone')}
              />
            </div>

            {/* كلمة المرور */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="password">كلمة المرور</label>
              <div style={S.inputWrap}>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={fields.password}
                  onChange={set('password')}
                  onFocus={() => setFocusField('password')}
                  onBlur={() => setFocusField('')}
                  placeholder="6 أحرف على الأقل"
                  required
                  autoComplete="new-password"
                  style={{ ...inputStyle('password'), paddingLeft: '40px' }}
                />
                <button
                  type="button"
                  style={S.eyeBtn}
                  onClick={() => setShowPass(v => !v)}
                  tabIndex={-1}
                  aria-label={showPass ? 'إخفاء' : 'إظهار'}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {/* تأكيد كلمة المرور */}
            <div style={S.fieldWrap}>
              <label style={S.label} htmlFor="confirm">تأكيد كلمة المرور</label>
              <div style={S.inputWrap}>
                <input
                  id="confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={fields.confirm}
                  onChange={set('confirm')}
                  onFocus={() => setFocusField('confirm')}
                  onBlur={() => setFocusField('')}
                  placeholder="أعد كتابة كلمة المرور"
                  required
                  autoComplete="new-password"
                  style={{ ...inputStyle('confirm'), paddingLeft: '40px' }}
                />
                <button
                  type="button"
                  style={S.eyeBtn}
                  onClick={() => setShowConfirm(v => !v)}
                  tabIndex={-1}
                  aria-label={showConfirm ? 'إخفاء' : 'إظهار'}
                >
                  {showConfirm ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{ ...S.submitBtn, ...(isLoading ? S.submitBtnDisabled : {}) }}
            >
              {isLoading ? 'جارٍ الإنشاء...' : 'إنشاء الحساب'}
            </button>
          </form>

          <div style={S.footer}>
            لديك حساب بالفعل؟
            <Link to="/login" style={S.link}>تسجيل الدخول</Link>
          </div>

        </div>
      </div>
    </>
  );
};

export default Register;
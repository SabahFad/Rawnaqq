import { useState } from 'react';
import useAuth       from '../hooks/useAuth';
import useToast      from '../hooks/useToast';
import axiosInstance from '../api/axios';

// ─── Shared styles ───────────────────────────────────────────
const S = {
  page: {
    minHeight: '100vh',
    background: '#fdf6f9',
    fontFamily: "'Cairo', sans-serif",
    direction: 'rtl',
    padding: '32px 16px 60px',
  },
  inner: {
    maxWidth: '620px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  pageTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#c2185b',
    marginBottom: '0',
    paddingBottom: '12px',
    borderBottom: '2px solid #f8bbd0',
  },
  card: {
    background: '#fff',
    borderRadius: '18px',
    padding: '28px 28px 24px',
    boxShadow: '0 2px 14px rgba(194,24,91,0.08)',
    border: '1px solid #fce4ec',
  },
  cardTitle: {
    fontSize: '17px',
    fontWeight: 700,
    color: '#7b1fa2',
    marginBottom: '22px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '14px',
  },
  fieldWrap: { marginBottom: '16px' },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: '#555',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '10px 13px',
    borderRadius: '10px',
    border: '1.5px solid #e0e0e0',
    fontSize: '14px',
    fontFamily: "'Cairo', sans-serif",
    outline: 'none',
    boxSizing: 'border-box',
    color: '#333',
    background: '#fafafa',
    transition: 'border-color 0.2s',
  },
  inputFocus: { borderColor: '#c2185b', background: '#fff' },
  inputWrap: { position: 'relative' },
  eyeBtn: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#aaa',
    fontSize: '17px',
    padding: 0,
    lineHeight: 1,
  },
  btn: {
    padding: '11px 32px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #c2185b, #7b1fa2)',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 700,
    fontFamily: "'Cairo', sans-serif",
    cursor: 'pointer',
    transition: 'opacity 0.2s',
    marginTop: '4px',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  clientErr: {
    background: '#fdecea',
    border: '1px solid #f5c6cb',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '13px',
    color: '#c62828',
    fontWeight: 600,
    marginBottom: '12px',
    textAlign: 'center',
  },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
  @media (max-width: 520px) { .profile-row { grid-template-columns: 1fr !important; } }
`;

// ─── Helper hook ─────────────────────────────────────────────
const useField = (init = '') => {
  const [val, setVal] = useState(init);
  const [focus, setFocus] = useState(false);
  return {
    val, setVal,
    bind: (extraStyle = {}) => ({
      value: val,
      onChange: e => setVal(e.target.value),
      onFocus: () => setFocus(true),
      onBlur:  () => setFocus(false),
      style: { ...S.input, ...(focus ? S.inputFocus : {}), ...extraStyle },
    }),
  };
};

// ─── Section 1: Personal Info ────────────────────────────────
const PersonalSection = ({ user, updateUser }) => {
  const { showSuccess, showError } = useToast();

  const name   = useField(user?.name ?? '');
  const phone  = useField(user?.phone ?? '');
  const city   = useField(user?.address?.city ?? '');
  const street = useField(user?.address?.street ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const { data } = await axiosInstance.put('/auth/me', {
        name:    name.val,
        phone:   phone.val || undefined,
        address: { city: city.val, street: street.val },
      });
      updateUser(data.data ?? data);
      showSuccess('تم حفظ البيانات بنجاح ✓');
    } catch (err) {
      showError(err.response?.data?.message || 'تعذّر حفظ البيانات');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={S.card}>
      <div style={S.cardTitle}>👤 البيانات الشخصية</div>

      <div style={S.row} className="profile-row">
        <div style={S.fieldWrap}>
          <label style={S.label}>الاسم الكامل</label>
          <input {...name.bind()} placeholder="الاسم" />
        </div>
        <div style={S.fieldWrap}>
          <label style={S.label}>رقم الهاتف</label>
          <input {...phone.bind()} placeholder="05xxxxxxxx" type="tel" />
        </div>
      </div>

      <div style={S.row} className="profile-row">
        <div style={S.fieldWrap}>
          <label style={S.label}>المدينة</label>
          <input {...city.bind()} placeholder="مثال: رام الله" />
        </div>
        <div style={S.fieldWrap}>
          <label style={S.label}>الشارع</label>
          <input {...street.bind()} placeholder="اسم الشارع" />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        style={{ ...S.btn, ...(saving ? S.btnDisabled : {}) }}
      >
        {saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
      </button>
    </div>
  );
};

// ─── Section 2: Change Password ──────────────────────────────
const PasswordSection = () => {
  const { showSuccess, showError } = useToast();

  const [current,   setCurrent]   = useState('');
  const [next,      setNext]      = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [showCur,   setShowCur]   = useState(false);
  const [showNew,   setShowNew]   = useState(false);
  const [showCon,   setShowCon]   = useState(false);
  const [focus,     setFocus]     = useState('');
  const [clientErr, setClientErr] = useState('');
  const [saving,    setSaving]    = useState(false);

  const inputS = (key, extra = {}) => ({
    ...S.input, ...(focus === key ? S.inputFocus : {}), ...extra,
  });

  const handleSave = async () => {
    if (saving) return;
    setClientErr('');
    if (next.length < 6) {
      setClientErr('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    if (next !== confirm) {
      setClientErr('كلمتا المرور الجديدة غير متطابقتين');
      return;
    }
    setSaving(true);
    try {
      await axiosInstance.put('/auth/change-password', {
        currentPassword: current,
        newPassword:     next,
      });
      setCurrent(''); setNext(''); setConfirm('');
      showSuccess('تم تغيير كلمة المرور بنجاح ✓');
    } catch (err) {
      showError(err.response?.data?.message || 'تعذّر تغيير كلمة المرور');
    } finally {
      setSaving(false);
    }
  };

  const pwField = (id, val, setVal, show, setShow, placeholder) => (
    <div style={S.fieldWrap}>
      <div style={S.inputWrap}>
        <input
          type={show ? 'text' : 'password'}
          value={val}
          onChange={e => { setVal(e.target.value); if (clientErr) setClientErr(''); }}
          onFocus={() => setFocus(id)}
          onBlur={() => setFocus('')}
          placeholder={placeholder}
          style={inputS(id, { paddingLeft: '38px' })}
          autoComplete="new-password"
        />
        <button type="button" style={S.eyeBtn} onClick={() => setShow(v => !v)} tabIndex={-1}>
          {show ? '🙈' : '👁'}
        </button>
      </div>
    </div>
  );

  return (
    <div style={S.card}>
      <div style={S.cardTitle}>🔒 تغيير كلمة المرور</div>
      {clientErr && <div style={S.clientErr}>{clientErr}</div>}

      <label style={S.label}>كلمة المرور الحالية</label>
      {pwField('cur', current, setCurrent, showCur, setShowCur, '••••••••')}

      <label style={S.label}>كلمة المرور الجديدة</label>
      {pwField('new', next, setNext, showNew, setShowNew, '6 أحرف على الأقل')}

      <label style={S.label}>تأكيد كلمة المرور الجديدة</label>
      {pwField('con', confirm, setConfirm, showCon, setShowCon, 'أعد كتابة كلمة المرور الجديدة')}

      <button
        onClick={handleSave}
        disabled={saving}
        style={{ ...S.btn, ...(saving ? S.btnDisabled : {}) }}
      >
        {saving ? 'جارٍ التغيير...' : 'تغيير كلمة المرور'}
      </button>
    </div>
  );
};

// ─── Main Page ───────────────────────────────────────────────
const Profile = () => {
  const { user, updateUser } = useAuth();

  return (
    <>
      <style>{css}</style>
      <div style={S.page}>
        <div style={S.inner}>
          <h1 style={S.pageTitle}>الملف الشخصي</h1>
          <PersonalSection user={user} updateUser={updateUser} />
          <PasswordSection />
        </div>
      </div>
    </>
  );
};

export default Profile;
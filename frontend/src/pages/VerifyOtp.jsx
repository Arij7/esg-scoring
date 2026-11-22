import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { useAuth } from '../auth.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { useI18n } from '../i18n/index.jsx';

const COOLDOWN = 30;

export default function VerifyOtp() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const email = sessionStorage.getItem('pendingEmail');

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(COOLDOWN);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  if (!email) return <Navigate to="/register" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, code });
      sessionStorage.removeItem('pendingEmail');
      login(data);
      navigate(data.user.profileComplete ? '/app' : '/app/profile');
    } catch (err) {
      setError(errorMessage(err, t));
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setInfo('');
    try {
      await api.post('/auth/resend-otp', { email });
      setInfo(t('verify.sent'));
      setWait(COOLDOWN);
    } catch (err) {
      setError(errorMessage(err, t));
    }
  }

  function changeAddress() {
    sessionStorage.removeItem('pendingEmail');
    navigate('/register');
  }

  return (
    <AuthShell>
      <form onSubmit={handleSubmit}>
        <h1 className="auth-title">{t('verify.title')}</h1>
        <p className="muted auth-sub">{t('verify.subtitle', { email })}</p>
        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-ok">{info}</div>}

        <label>
          {t('verify.code')}
          <input
            className="otp-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            required
            autoFocus
          />
        </label>

        <button className="btn btn-primary btn-block" disabled={loading || code.length !== 6}>
          {loading ? t('verify.loading') : t('verify.submit')}
        </button>

        <div className="otp-actions">
          <button type="button" className="link-btn" onClick={handleResend} disabled={wait > 0}>
            {wait > 0 ? t('verify.resendIn', { s: wait }) : t('verify.resend')}
          </button>
          <button type="button" className="link-btn" onClick={changeAddress}>
            {t('verify.change')}
          </button>
        </div>
        <p className="muted small hint">{t('verify.devHint')}</p>
      </form>
    </AuthShell>
  );
}

import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import AuthShell from '../components/AuthShell.jsx';
import { useI18n } from '../i18n/index.jsx';

const COOLDOWN = 30;

export default function ResetPassword() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const email = sessionStorage.getItem('resetEmail');

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(COOLDOWN);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  if (!email) return <Navigate to="/forgot" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (password !== confirm) {
      setError(t('reset.mismatch'));
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, code, newPassword: password });
      sessionStorage.removeItem('resetEmail');
      navigate('/login', { state: { reset: true } });
    } catch (err) {
      setError(errorMessage(err, t));
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setInfo('');
    try {
      await api.post('/auth/forgot-password', { email });
      setInfo(t('verify.sent'));
      setWait(COOLDOWN);
    } catch (err) {
      setError(errorMessage(err, t));
    }
  }

  return (
    <AuthShell>
      <form onSubmit={handleSubmit}>
        <h1 className="auth-title">{t('reset.title')}</h1>
        <p className="muted auth-sub">{t('reset.subtitle', { email })}</p>
        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-ok">{info}</div>}

        <label>
          {t('reset.code')}
          <input
            className="otp-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            required
            autoFocus
          />
        </label>
        <label>
          {t('reset.newPassword')}
          <input type="password" minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <label>
          {t('reset.confirm')}
          <input type="password" minLength={8} maxLength={72} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </label>

        <button className="btn btn-primary btn-block" disabled={loading || code.length !== 6}>
          {loading ? t('reset.loading') : t('reset.submit')}
        </button>

        <div className="otp-actions">
          <button type="button" className="link-btn" onClick={handleResend} disabled={wait > 0}>
            {wait > 0 ? t('verify.resendIn', { s: wait }) : t('verify.resend')}
          </button>
          <Link to="/login" className="link-btn">{t('forgot.back')}</Link>
        </div>
        <p className="muted small hint">{t('verify.devHint')}</p>
      </form>
    </AuthShell>
  );
}

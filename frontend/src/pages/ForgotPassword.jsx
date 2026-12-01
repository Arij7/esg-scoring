import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import AuthShell from '../components/AuthShell.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function ForgotPassword() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      sessionStorage.setItem('resetEmail', email.trim().toLowerCase());
      navigate('/reset');
    } catch (err) {
      setError(errorMessage(err, t));
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <form onSubmit={handleSubmit}>
        <h1 className="auth-title">{t('forgot.title')}</h1>
        <p className="muted auth-sub">{t('forgot.subtitle')}</p>
        {error && <div className="alert alert-error">{error}</div>}
        <label>
          {t('auth.email')}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? t('forgot.loading') : t('forgot.submit')}
        </button>
        <p className="auth-switch">
          <Link to="/login">{t('forgot.back')}</Link>
        </p>
        <p className="muted small hint">{t('verify.devHint')}</p>
      </form>
    </AuthShell>
  );
}

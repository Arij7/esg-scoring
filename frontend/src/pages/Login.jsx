import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, errorCode, errorMessage } from '../api.js';
import { useAuth } from '../auth.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function Login() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      navigate('/app');
    } catch (err) {
      if (errorCode(err) === 'EMAIL_NOT_VERIFIED') {
        // Le serveur vient d'envoyer un nouveau code : on passe à la saisie du code.
        sessionStorage.setItem('pendingEmail', email.trim().toLowerCase());
        navigate('/verify');
        return;
      }
      setError(errorMessage(err, t));
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <form onSubmit={handleSubmit}>
        <h1 className="auth-title">{t('login.title')}</h1>
        <p className="muted auth-sub">{t('login.subtitle')}</p>
        {location.state?.reset && <div className="alert alert-ok">{t('reset.done')}</div>}
        {error && <div className="alert alert-error">{error}</div>}
        <label>
          {t('auth.email')}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label>
          {t('auth.password')}
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <div className="forgot-row">
          <Link to="/forgot">{t('login.forgot')}</Link>
        </div>
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? t('login.loading') : t('login.submit')}
        </button>
        <p className="auth-switch">
          {t('login.noAccount')} <Link to="/register">{t('login.createLink')}</Link>
        </p>
      </form>
    </AuthShell>
  );
}

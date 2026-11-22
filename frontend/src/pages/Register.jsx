import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorCode, errorMessage } from '../api.js';
import AuthShell from '../components/AuthShell.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function Register() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    companyName: '',
    sector: '',
    size: 'SMALL',
    country: '',
    employeeCount: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form, employeeCount: Number(form.employeeCount) };
      const { data } = await api.post('/auth/register', payload);
      sessionStorage.setItem('pendingEmail', data.email);
      navigate('/verify');
    } catch (err) {
      if (errorCode(err) === 'EMAIL_NOT_VERIFIED') {
        sessionStorage.setItem('pendingEmail', form.email.trim().toLowerCase());
        navigate('/verify');
        return;
      }
      setError(errorMessage(err, t));
      setLoading(false);
    }
  }

  return (
    <AuthShell wide>
      <form onSubmit={handleSubmit}>
        <h1 className="auth-title">{t('register.title')}</h1>
        <p className="muted auth-sub">{t('register.subtitle')}</p>
        {error && <div className="alert alert-error">{error}</div>}

        <fieldset>
          <legend>{t('register.you')}</legend>
          <label>
            {t('register.fullName')}
            <input value={form.fullName} onChange={set('fullName')} required />
          </label>
          <div className="row">
            <label>
              {t('auth.email')}
              <input type="email" value={form.email} onChange={set('email')} required />
            </label>
            <label>
              {t('register.passwordHint')}
              <input type="password" minLength={8} value={form.password} onChange={set('password')} required />
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>{t('register.company')}</legend>
          <label>
            {t('register.companyName')}
            <input value={form.companyName} onChange={set('companyName')} required />
          </label>
          <div className="row">
            <label>
              {t('register.sector')}
              <input value={form.sector} onChange={set('sector')} required />
            </label>
            <label>
              {t('register.country')}
              <input value={form.country} onChange={set('country')} required />
            </label>
          </div>
          <div className="row">
            <label>
              {t('register.size')}
              <select value={form.size} onChange={set('size')}>
                <option value="SMALL">{t('size.SMALL')}</option>
                <option value="MEDIUM">{t('size.MEDIUM')}</option>
                <option value="LARGE">{t('size.LARGE')}</option>
              </select>
            </label>
            <label>
              {t('register.employees')}
              <input type="number" min="1" value={form.employeeCount} onChange={set('employeeCount')} required />
            </label>
          </div>
        </fieldset>

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? t('register.loading') : t('register.submit')}
        </button>
        <p className="auth-switch">
          {t('register.haveAccount')} <Link to="/login">{t('register.loginLink')}</Link>
        </p>
      </form>
    </AuthShell>
  );
}

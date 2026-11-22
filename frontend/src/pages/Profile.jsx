import { useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../api.js';
import { useAuth } from '../auth.jsx';
import CompanyAvatar from '../components/CompanyAvatar.jsx';
import Icon from '../components/Icon.jsx';
import { useI18n } from '../i18n/index.jsx';

const EMPTY = {
  name: '', registrationNumber: '', sector: '', size: 'SMALL', country: '', city: '', address: '',
  phone: '', website: '', foundedYear: '', employeeCount: '', description: '',
};

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { t } = useI18n();
  const fileRef = useRef(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [saving, setSaving] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);

  useEffect(() => {
    api
      .get('/company/me')
      .then(({ data }) => {
        const next = { ...EMPTY };
        for (const key of Object.keys(EMPTY)) {
          if (data[key] !== null && data[key] !== undefined) next[key] = String(data[key]);
        }
        setForm(next);
      })
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function set(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSaving(true);
    try {
      await api.put('/company/me', {
        ...form,
        foundedYear: Number(form.foundedYear),
        employeeCount: Number(form.employeeCount),
      });
      await refreshUser();
      setInfo(t('profile.saved'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setSaving(false);
    }
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setInfo('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError(t('err.LOGO_INVALID'));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError(t('err.LOGO_TOO_LARGE'));
      return;
    }
    setLogoBusy(true);
    try {
      const data = new FormData();
      data.append('file', file);
      await api.post('/company/me/logo', data);
      await refreshUser();
      setInfo(t('profile.logoSaved'));
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setLogoBusy(false);
    }
  }

  async function handleRemoveLogo() {
    setError('');
    setInfo('');
    setLogoBusy(true);
    try {
      await api.delete('/company/me/logo');
      await refreshUser();
      setInfo(t('profile.logoRemoved'));
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setLogoBusy(false);
    }
  }

  if (!form) {
    return error ? <div className="alert alert-error">{error}</div> : <p className="muted">{t('common.loading')}</p>;
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('profile.title')}</h1>
          <p className="muted">{t('profile.subtitle')}</p>
        </div>
        <span className={`badge ${user.profileComplete ? 'badge-scored' : 'badge-draft'}`}>
          {user.profileComplete ? t('profile.statusComplete') : t('profile.statusIncomplete')}
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {info && <div className="alert alert-ok">{info}</div>}

      <div className="card logo-card">
        <CompanyAvatar size={96} name={form.name} />
        <div className="logo-info">
          <h3 className="card-heading">{t('profile.logo')}</h3>
          <p className="muted small">{t('profile.logoHint')}</p>
          <div className="logo-actions">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleFile} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()} disabled={logoBusy}>
              <Icon name="upload" size={16} /> {user.hasLogo ? t('profile.replace') : t('profile.upload')}
            </button>
            {user.hasLogo && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleRemoveLogo} disabled={logoBusy}>
                <Icon name="trash" size={16} /> {t('profile.remove')}
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="card">
          <h3 className="card-heading">{t('profile.identity')}</h3>
          <div className="row">
            <label>
              {t('profile.name')}
              <input value={form.name} onChange={set('name')} required maxLength={150} />
            </label>
            <label>
              {t('profile.registration')}
              <input value={form.registrationNumber} onChange={set('registrationNumber')} required maxLength={50} />
            </label>
          </div>
          <div className="row">
            <label>
              {t('profile.sector')}
              <input value={form.sector} onChange={set('sector')} required maxLength={100} />
            </label>
            <label>
              {t('profile.founded')}
              <input type="number" min="1800" max="2100" value={form.foundedYear} onChange={set('foundedYear')} required />
            </label>
          </div>
          <div className="row">
            <label>
              {t('profile.size')}
              <select value={form.size} onChange={set('size')}>
                <option value="SMALL">{t('size.SMALL')}</option>
                <option value="MEDIUM">{t('size.MEDIUM')}</option>
                <option value="LARGE">{t('size.LARGE')}</option>
              </select>
            </label>
            <label>
              {t('profile.employees')}
              <input type="number" min="1" value={form.employeeCount} onChange={set('employeeCount')} required />
            </label>
          </div>
        </div>

        <div className="card">
          <h3 className="card-heading">{t('profile.contact')}</h3>
          <div className="row">
            <label>
              {t('profile.country')}
              <input value={form.country} onChange={set('country')} required maxLength={60} />
            </label>
            <label>
              {t('profile.city')}
              <input value={form.city} onChange={set('city')} required maxLength={100} />
            </label>
          </div>
          <label>
            {t('profile.address')}
            <input value={form.address} onChange={set('address')} required maxLength={255} />
          </label>
          <div className="row">
            <label>
              {t('profile.phone')}
              <input type="tel" value={form.phone} onChange={set('phone')} required maxLength={30} />
            </label>
            <label>
              {t('profile.website')} <span className="muted small">({t('common.optional')})</span>
              <input type="url" placeholder="https://" value={form.website} onChange={set('website')} maxLength={200} />
            </label>
          </div>
        </div>

        <div className="card">
          <h3 className="card-heading">{t('profile.activity')}</h3>
          <label>
            {t('profile.description')} <span className="muted small">({t('common.optional')})</span>
            <textarea rows={4} value={form.description} onChange={set('description')} maxLength={2000} />
          </label>
        </div>

        <div className="actions">
          <button className="btn btn-primary" disabled={saving}>
            {saving ? t('profile.saving') : t('profile.save')}
          </button>
        </div>
      </form>
    </div>
  );
}

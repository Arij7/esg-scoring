import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api.js';
import Icon from '../components/Icon.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function AdminPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <h1 className="page-title">{t('admin.title')}</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {stats && (
        <div className="admin-grid">
          <div className="card card-lime">
            <div className="lime-pill"><Icon name="users" size={16} /> {t('admin.users')}</div>
            <div className="lime-number">{stats.users}</div>
          </div>
          <div className="card">
            <div className="card-title"><span className="title-icon"><Icon name="building" size={16} /></span> {t('admin.companies')}</div>
            <div className="big-number big-number-md">{stats.companies}</div>
          </div>
        </div>
      )}
      <p className="muted">{t('admin.soon')}</p>
    </div>
  );
}

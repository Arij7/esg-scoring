import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { useI18n } from '../i18n/index.jsx';
import { formatDate } from '../util.js';

export default function AdminUsers() {
  const { t, lang } = useI18n();
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    api
      .get('/admin/users')
      .then(({ data }) => setRows(data))
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggle(user) {
    const enable = !user.enabled;
    if (!enable && !window.confirm(t('adm.confirmDisable', { email: user.email }))) return;
    setError('');
    setInfo('');
    try {
      const { data } = await api.put(`/admin/users/${user.id}/enabled`, { enabled: enable });
      setRows((list) => list.map((u) => (u.id === data.id ? data : u)));
      setInfo(t('adm.userUpdated'));
    } catch (err) {
      setError(errorMessage(err, t));
    }
  }

  const needle = q.trim().toLowerCase();
  const filtered = (rows || []).filter((u) =>
    !needle || [u.email, u.fullName, u.companyName].filter(Boolean).join(' ').toLowerCase().includes(needle)
  );

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">{t('adm.users.title')}</h1>
        <input className="search" type="search" placeholder={t('adm.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {info && <div className="alert alert-ok">{info}</div>}

      <div className="card">
        {rows === null ? (
          <p className="muted">{t('common.loading')}</p>
        ) : filtered.length === 0 ? (
          <p className="muted">{t('adm.empty')}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('adm.col.name')}</th>
                  <th>{t('adm.col.role')}</th>
                  <th>{t('adm.col.company')}</th>
                  <th>{t('adm.col.status')}</th>
                  <th>{t('adm.col.created')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.fullName}</strong>
                      <div className="muted small">{u.email}</div>
                    </td>
                    <td>{t(`adm.role.${u.role}`)}</td>
                    <td>{u.companyId ? <Link to={`/app/admin/companies/${u.companyId}`}>{u.companyName}</Link> : <span className="muted">—</span>}</td>
                    <td>
                      <span className={`badge ${u.enabled ? 'badge-scored' : 'badge-off'}`}>{u.enabled ? t('adm.active') : t('adm.inactive')}</span>{' '}
                      {!u.emailVerified && <span className="badge badge-draft">{t('adm.unverified')}</span>}
                    </td>
                    <td>{formatDate(u.createdAt, lang)}</td>
                    <td className="right">
                      {u.role !== 'ADMIN' && (
                        <button className="btn btn-outline btn-sm" onClick={() => toggle(u)}>
                          {u.enabled ? t('adm.disable') : t('adm.enable')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

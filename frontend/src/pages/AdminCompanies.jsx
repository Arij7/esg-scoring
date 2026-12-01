import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { useI18n } from '../i18n/index.jsx';
import { fmt } from '../util.js';

export default function AdminCompanies() {
  const { t } = useI18n();
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/companies')
      .then(({ data }) => setRows(data))
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const needle = q.trim().toLowerCase();
  const filtered = (rows || []).filter((r) =>
    !needle ||
    [r.name, r.sector, r.country, r.city, r.userEmail, r.userName].filter(Boolean).join(' ').toLowerCase().includes(needle)
  );

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">{t('adm.companies.title')}</h1>
        <input className="search" type="search" placeholder={t('adm.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}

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
                  <th>{t('adm.col.company')}</th>
                  <th>{t('adm.col.sector')}</th>
                  <th>{t('adm.col.country')}</th>
                  <th>{t('adm.col.contact')}</th>
                  <th>{t('adm.col.profile')}</th>
                  <th>{t('adm.col.evals')}</th>
                  <th>{t('adm.col.lastScore')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td><Link to={`/app/admin/companies/${r.id}`}>{r.name}</Link></td>
                    <td>{r.sector}</td>
                    <td>{r.country}{r.city ? ` · ${r.city}` : ''}</td>
                    <td>
                      {r.userName || '—'}
                      <div className="muted small">{r.userEmail}</div>
                      {r.userEmail && !r.userVerified && <span className="badge badge-draft">{t('adm.unverified')}</span>}{' '}
                      {r.userEmail && !r.userEnabled && <span className="badge badge-off">{t('adm.inactive')}</span>}
                    </td>
                    <td>
                      <span className={`badge ${r.profileComplete ? 'badge-scored' : 'badge-draft'}`}>
                        {r.profileComplete ? t('adm.profileComplete') : t('adm.profileIncomplete')}
                      </span>
                    </td>
                    <td>{r.evaluationCount}</td>
                    <td>
                      {r.lastScore === null ? <span className="muted">—</span> : <><strong>{fmt(r.lastScore)}</strong> <span className="muted small">({r.lastPeriod})</span></>}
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

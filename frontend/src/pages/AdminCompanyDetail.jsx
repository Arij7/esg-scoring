import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { useI18n } from '../i18n/index.jsx';
import { formatDate, fmt } from '../util.js';

function Field({ label, value }) {
  return (
    <div className="kv">
      <div className="muted small">{label}</div>
      <div>{value === null || value === undefined || value === '' ? '—' : value}</div>
    </div>
  );
}

export default function AdminCompanyDetail() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const [data, setData] = useState(null);
  const [logo, setLogo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let url = null;
    let cancelled = false;
    api
      .get(`/admin/companies/${id}`)
      .then(({ data: d }) => {
        if (cancelled) return;
        setData(d);
        if (d.company.hasLogo) {
          api
            .get(`/admin/companies/${id}/logo`, { responseType: 'blob' })
            .then(({ data: blob }) => {
              if (cancelled) return;
              url = URL.createObjectURL(blob);
              setLogo(url);
            })
            .catch(() => {});
        }
      })
      .catch((err) => setError(errorMessage(err, t)));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) {
    return (
      <div>
        <Link to="/app/admin/companies" className="back-link">{t('adm.company.back')}</Link>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }
  if (!data) return <p className="muted">{t('common.loading')}</p>;

  const c = data.company;
  const u = data.user;

  return (
    <div>
      <Link to="/app/admin/companies" className="back-link">{t('adm.company.back')}</Link>
      <div className="page-head">
        <div className="company-head">
          <div className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>
            {logo ? <img src={logo} alt="" /> : c.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="page-title">{c.name}</h1>
            <span className={`badge ${c.profileComplete ? 'badge-scored' : 'badge-draft'}`}>
              {c.profileComplete ? t('adm.profileComplete') : t('adm.profileIncomplete')}
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="detail-grid">
          <Field label={t('profile.registration')} value={c.registrationNumber} />
          <Field label={t('profile.sector')} value={c.sector} />
          <Field label={t('profile.size')} value={t(`size.${c.size}`)} />
          <Field label={t('profile.employees')} value={c.employeeCount} />
          <Field label={t('profile.founded')} value={c.foundedYear} />
          <Field label={t('profile.country')} value={c.country} />
          <Field label={t('profile.city')} value={c.city} />
          <Field label={t('profile.address')} value={c.address} />
          <Field label={t('profile.phone')} value={c.phone} />
          <Field label={t('profile.website')} value={c.website} />
        </div>
        {c.description && <p className="muted" style={{ marginTop: 14 }}>{c.description}</p>}
      </div>

      <div className="card">
        <h3 className="card-heading">{t('adm.company.account')}</h3>
        {u ? (
          <div className="detail-grid">
            <Field label={t('adm.col.name')} value={u.fullName} />
            <Field label={t('adm.col.email')} value={u.email} />
            <Field label={t('adm.col.created')} value={formatDate(u.createdAt, lang)} />
            <div className="kv">
              <div className="muted small">{t('adm.col.status')}</div>
              <div>
                <span className={`badge ${u.emailVerified ? 'badge-scored' : 'badge-draft'}`}>
                  {u.emailVerified ? t('adm.verified') : t('adm.unverified')}
                </span>{' '}
                <span className={`badge ${u.enabled ? 'badge-scored' : 'badge-off'}`}>
                  {u.enabled ? t('adm.active') : t('adm.inactive')}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <p className="muted">{t('adm.company.noAccount')}</p>
        )}
      </div>

      <div className="card">
        <h3 className="card-heading">{t('adm.company.evals')}</h3>
        {data.evaluations.length === 0 ? (
          <p className="muted">{t('adm.company.noEvals')}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('adm.col.period')}</th>
                  <th>{t('adm.col.status')}</th>
                  <th>{t('pillar.E')}</th>
                  <th>{t('pillar.S')}</th>
                  <th>{t('pillar.G')}</th>
                  <th>{t('cmp.global')}</th>
                  <th>{t('adm.col.method')}</th>
                </tr>
              </thead>
              <tbody>
                {data.evaluations.map((e) => (
                  <tr key={e.id}>
                    <td><strong>{e.period}</strong></td>
                    <td><span className={`badge badge-${e.status.toLowerCase()}`}>{t(`status.${e.status}`)}</span></td>
                    <td>{fmt(e.scoreE)}</td>
                    <td>{fmt(e.scoreS)}</td>
                    <td>{fmt(e.scoreG)}</td>
                    <td><strong>{fmt(e.scoreGlobal)}</strong></td>
                    <td>v{e.methodologyVersion}</td>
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

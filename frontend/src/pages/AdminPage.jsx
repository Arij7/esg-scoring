import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import Icon from '../components/Icon.jsx';
import { useI18n } from '../i18n/index.jsx';
import { fmt } from '../util.js';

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

  const shortcuts = [
    { to: '/app/admin/companies', icon: 'building', title: t('app.nav.companies'), text: t('admin.shortcut.companies') },
    { to: '/app/admin/users', icon: 'users', title: t('app.nav.users'), text: t('admin.shortcut.users') },
    { to: '/app/admin/indicators', icon: 'chart', title: t('app.nav.indicators'), text: t('admin.shortcut.indicators') },
    { to: '/app/admin/methodology', icon: 'star', title: t('app.nav.methodology'), text: t('admin.shortcut.methodology') },
  ];

  return (
    <div>
      <h1 className="page-title">{t('admin.title')}</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <>
          <div className="admin-grid">
            <div className="card card-lime">
              <div className="lime-pill"><Icon name="users" size={16} /> {t('admin.users')}</div>
              <div className="lime-number">{stats.users}</div>
            </div>
            <div className="card">
              <div className="card-title"><span className="title-icon"><Icon name="building" size={16} /></span> {t('admin.companies')}</div>
              <div className="big-number big-number-md">{stats.companies}</div>
            </div>
            <div className="card">
              <div className="card-title"><span className="title-icon"><Icon name="check" size={16} /></span> {t('admin.evaluations')}</div>
              <div className="big-number big-number-md">{stats.scoredEvaluations}</div>
              <div className="muted small">/ {stats.evaluations}</div>
            </div>
            <div className="card">
              <div className="card-title"><span className="title-icon"><Icon name="chart" size={16} /></span> {t('admin.avgGlobal')}</div>
              <div className="big-number big-number-md">{fmt(stats.avgGlobal)}</div>
              <div className="muted small">{t('common.of100')}</div>
            </div>
          </div>

          <div className="admin-grid admin-grid-2">
            <div className="card">
              <h3 className="card-heading">{t('admin.avgPillars')}</h3>
              {stats.avgGlobal === null ? (
                <p className="muted">{t('admin.noScores')}</p>
              ) : (
                <div className="evo-list">
                  {[['E', stats.avgE], ['S', stats.avgS], ['G', stats.avgG]].map(([p, v]) => (
                    <div key={p}>
                      <div className="evo-head">
                        <span><span className={`pillar-dot pillar-${p}`} /> {t(`pillar.${p}`)}</span>
                        <strong>{fmt(v)}</strong>
                      </div>
                      <div className="bar">
                        <div className="bar-fill" style={{ width: `${Number(v)}%`, background: `var(--pillar-${p.toLowerCase()})` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="card-heading">{t('admin.attention')}</h3>
              <Link className="list-row" to="/app/admin/users">
                <span className="list-main"><span className="list-title">{t('admin.unverified')}</span></span>
                <span className={`badge ${stats.unverifiedUsers ? 'badge-draft' : 'badge-scored'}`}>{stats.unverifiedUsers}</span>
              </Link>
              <Link className="list-row" to="/app/admin/users">
                <span className="list-main"><span className="list-title">{t('admin.disabled')}</span></span>
                <span className={`badge ${stats.disabledUsers ? 'badge-draft' : 'badge-scored'}`}>{stats.disabledUsers}</span>
              </Link>
              <Link className="list-row" to="/app/admin/companies">
                <span className="list-main"><span className="list-title">{t('admin.incomplete')}</span></span>
                <span className={`badge ${stats.incompleteProfiles ? 'badge-draft' : 'badge-scored'}`}>{stats.incompleteProfiles}</span>
              </Link>
            </div>
          </div>
        </>
      )}

      <div className="card">
        <h3 className="card-heading">{t('admin.shortcuts')}</h3>
        {shortcuts.map((s) => (
          <Link className="list-row" to={s.to} key={s.to}>
            <span className="list-icon"><Icon name={s.icon} size={18} /></span>
            <span className="list-main">
              <span className="list-title">{s.title}</span>
              <span className="list-sub muted">{s.text}</span>
            </span>
            <span className="round-btn-sm outline" style={{ marginLeft: 'auto' }}><Icon name="arrow" size={16} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

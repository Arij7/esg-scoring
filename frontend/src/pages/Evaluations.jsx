import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorCode, errorMessage } from '../api.js';
import { scoreClass } from '../components/score.js';
import { useI18n } from '../i18n/index.jsx';

export default function Evaluations() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsProfile, setNeedsProfile] = useState(false);
  const [period, setPeriod] = useState(new Date().getFullYear());
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api
      .get('/evaluations')
      .then(({ data }) => setList(data))
      .catch((err) => setError(errorMessage(err, t)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setNeedsProfile(false);
    setCreating(true);
    try {
      const { data } = await api.post('/evaluations', { period: Number(period) });
      navigate(`/app/evaluations/${data.id}`);
    } catch (err) {
      setNeedsProfile(errorCode(err) === 'PROFILE_INCOMPLETE');
      setError(errorMessage(err, t));
      setCreating(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">{t('evals.title')}</h1>

      {error && (
        <div className="alert alert-error banner">
          <span>{error}</span>
          {needsProfile && <Link to="/app/profile" className="btn btn-primary btn-sm">{t('evals.goProfile')}</Link>}
        </div>
      )}

      <form className="card inline-form" onSubmit={handleCreate}>
        <label>
          {t('evals.newForYear')}
          <input type="number" min="2000" max="2100" value={period} onChange={(e) => setPeriod(e.target.value)} required />
        </label>
        <button className="btn btn-primary" disabled={creating}>
          {creating ? t('evals.creating') : t('evals.create')}
        </button>
      </form>

      <div className="card">
        <h3 className="card-heading">{t('evals.history')}</h3>
        {loading ? (
          <p className="muted">{t('common.loading')}</p>
        ) : list.length === 0 ? (
          <p className="muted">{t('evals.empty')}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('evals.col.period')}</th>
                  <th>{t('evals.col.status')}</th>
                  <th>{t('evals.col.score')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e.id}>
                    <td><strong>{e.period}</strong></td>
                    <td><span className={`badge badge-${e.status.toLowerCase()}`}>{t(`status.${e.status}`)}</span></td>
                    <td>
                      {e.scoreGlobal !== null ? (
                        <strong className={`text-${scoreClass(e.scoreGlobal)}`}>{Number(e.scoreGlobal).toFixed(1)}</strong>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="right">
                      <Link to={`/app/evaluations/${e.id}`}>{e.status === 'DRAFT' ? t('evals.continue') : t('evals.view')}</Link>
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

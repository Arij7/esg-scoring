import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import Improvements from '../components/Improvements.jsx';
import ScoreView from '../components/ScoreView.jsx';
import { indicatorLabel, indicatorUnit, useI18n } from '../i18n/index.jsx';

/** Transforme les valeurs déjà enregistrées en texte pour les champs du formulaire. */
function toFormValues(detail) {
  const map = {};
  for (const v of detail.values) {
    if (v.booleanValue !== null && v.booleanValue !== undefined) {
      map[v.indicatorCode] = String(v.booleanValue);
    } else if (v.numericValue !== null && v.numericValue !== undefined) {
      map[v.indicatorCode] = String(v.numericValue);
    }
  }
  return map;
}

export default function EvaluationPage() {
  const { id } = useParams();
  const { t } = useI18n();
  const [detail, setDetail] = useState(null);
  const [indicators, setIndicators] = useState([]);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/evaluations/${id}`), api.get('/indicators')])
      .then(([d, i]) => {
        setDetail(d.data);
        setIndicators(i.data);
        setForm(toFormValues(d.data));
      })
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function buildPayload() {
    const values = [];
    for (const ind of indicators) {
      const raw = form[ind.code];
      if (raw === undefined || raw === '') continue;
      if (ind.direction === 'BOOLEAN') {
        values.push({ indicatorCode: ind.code, booleanValue: raw === 'true' });
      } else {
        values.push({ indicatorCode: ind.code, numericValue: Number(raw) });
      }
    }
    return values;
  }

  async function saveDraft() {
    const values = buildPayload();
    if (values.length === 0) {
      const err = new Error(t('eval.fillOne'));
      err.local = true;
      throw err;
    }
    const { data } = await api.put(`/evaluations/${id}/values`, { values });
    setDetail(data);
  }

  async function handleSave() {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await saveDraft();
      setInfo(t('eval.saved'));
    } catch (err) {
      setError(err.local ? err.message : errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await saveDraft();
      const { data } = await api.post(`/evaluations/${id}/submit`);
      setDetail(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.local ? err.message : errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  }

  if (!detail) {
    return (
      <div>
        <Link to="/app/evaluations" className="back-link">{t('eval.back')}</Link>
        {error ? <div className="alert alert-error">{error}</div> : <p className="muted">{t('common.loading')}</p>}
      </div>
    );
  }

  const isDraft = detail.status === 'DRAFT';

  return (
    <div>
      <Link to="/app/evaluations" className="back-link">{t('eval.back')}</Link>
      <h1 className="page-title">
        {t('eval.title', { period: detail.period })}{' '}
        <span className={`badge badge-${detail.status.toLowerCase()}`}>{t(`status.${detail.status}`)}</span>
      </h1>
      <p className="muted">{t('eval.methodology', { version: detail.methodologyVersion })}</p>

      {error && <div className="alert alert-error">{error}</div>}
      {info && <div className="alert alert-ok">{info}</div>}

      {!isDraft && detail.score && (
        <>
          <div className="actions no-print">
            <Link to={`/app/evaluations/${id}/report`} className="btn btn-primary">{t('report.open')}</Link>
          </div>
          <div className="audit-notice">{t('audit.notice')}</div>
          <ScoreView score={detail.score} />
          <Improvements values={detail.values} indicators={indicators} />
          <div className="card">
            <h3 className="card-heading">{t('eval.details')}</h3>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('eval.col.pillar')}</th>
                    <th>{t('eval.col.indicator')}</th>
                    <th>{t('eval.col.value')}</th>
                    <th>{t('eval.col.note')}</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.values.map((v) => (
                    <tr key={v.indicatorCode}>
                      <td>{t(`pillar.${v.pillar}`)}</td>
                      <td>{indicatorLabel(t, v.indicatorCode, v.label)}</td>
                      <td>
                        {v.booleanValue !== null && v.booleanValue !== undefined
                          ? v.booleanValue ? t('common.yes') : t('common.no')
                          : `${v.numericValue} ${indicatorUnit(t, v.indicatorCode, v.unit)}`}
                      </td>
                      <td><strong>{v.normalizedScore !== null ? Number(v.normalizedScore).toFixed(1) : '—'}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {isDraft && (
        <>
          {['E', 'S', 'G'].map((pillar) => (
            <div className="card" key={pillar}>
              <h3 className="card-heading">
                <span className={`pillar-dot pillar-${pillar}`} /> {t(`pillar.${pillar}`)}
              </h3>
              {indicators
                .filter((i) => i.pillar === pillar)
                .map((ind) => (
                  <div className="indicator-row" key={ind.code}>
                    <div className="indicator-info">
                      <div className="indicator-label">{indicatorLabel(t, ind.code, ind.label)}</div>
                      <div className="muted small">
                        {t(`dir.${ind.direction}`)}
                        {ind.direction !== 'BOOLEAN' &&
                          ` · ${t('eval.range', { min: ind.minThreshold, max: ind.maxThreshold, unit: indicatorUnit(t, ind.code, ind.unit) })}`}
                      </div>
                    </div>
                    <div className="indicator-input">
                      {ind.direction === 'BOOLEAN' ? (
                        <select value={form[ind.code] ?? ''} onChange={(e) => setForm({ ...form, [ind.code]: e.target.value })}>
                          <option value="">—</option>
                          <option value="true">{t('common.yes')}</option>
                          <option value="false">{t('common.no')}</option>
                        </select>
                      ) : (
                        <>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={form[ind.code] ?? ''}
                            onChange={(e) => setForm({ ...form, [ind.code]: e.target.value })}
                          />
                          <span className="unit">{indicatorUnit(t, ind.code, ind.unit)}</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ))}

          <div className="actions">
            <button className="btn btn-outline" onClick={handleSave} disabled={busy}>
              {t('eval.saveDraft')}
            </button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={busy}>
              {busy ? t('eval.computing') : t('eval.submit')}
            </button>
          </div>
          <p className="muted small">{t('eval.allRequired')}</p>
        </>
      )}
    </div>
  );
}

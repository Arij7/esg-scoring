import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api.js';
import { useI18n } from '../i18n/index.jsx';
import { formatDate } from '../util.js';

const KEYS = [['E', 'weightE'], ['S', 'weightS'], ['G', 'weightG']];

function pct(value) {
  return `${Math.round(Number(value) * 1000) / 10} %`;
}

export default function AdminMethodology() {
  const { t, lang } = useI18n();
  const [list, setList] = useState(null);
  const [form, setForm] = useState({ E: '0.4', S: '0.3', G: '0.3' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  function load(resetForm) {
    return api
      .get('/admin/methodologies')
      .then(({ data }) => {
        setList(data);
        const active = data.find((m) => m.active);
        if (active && resetForm) {
          setForm({ E: String(Number(active.weightE)), S: String(Number(active.weightS)), G: String(Number(active.weightG)) });
        }
      })
      .catch((err) => setError(errorMessage(err, t)));
  }

  useEffect(() => {
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Somme en millièmes pour éviter les erreurs d'arrondi des nombres décimaux.
  const sumThousandths = ['E', 'S', 'G'].reduce((acc, k) => acc + Math.round(Number(form[k] || 0) * 1000), 0);
  const sumOk = sumThousandths === 1000;

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSaving(true);
    try {
      const { data } = await api.post('/admin/methodologies', {
        weightE: Number(form.E),
        weightS: Number(form.S),
        weightG: Number(form.G),
        activate: true,
      });
      await load(false);
      setInfo(t('adm.meth.created', { version: data.version }));
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setSaving(false);
    }
  }

  async function handleActivate(m) {
    setError('');
    setInfo('');
    try {
      const { data } = await api.post(`/admin/methodologies/${m.id}/activate`);
      await load(true);
      setInfo(t('adm.meth.activated', { version: data.version }));
    } catch (err) {
      setError(errorMessage(err, t));
    }
  }

  const active = list?.find((m) => m.active);

  return (
    <div>
      <h1 className="page-title">{t('adm.meth.title')}</h1>
      <p className="muted">{t('adm.meth.intro')}</p>

      {error && <div className="alert alert-error">{error}</div>}
      {info && <div className="alert alert-ok">{info}</div>}

      {list === null ? (
        <p className="muted">{t('common.loading')}</p>
      ) : (
        <>
          <div className="admin-grid admin-grid-2">
            <div className="card card-lime">
              <div className="lime-pill">{t('adm.meth.active')}</div>
              {active ? (
                <>
                  <div className="lime-number">v{active.version}</div>
                  <div className="mini-row mini-row-3">
                    {KEYS.map(([p, k]) => (
                      <div className="mini" key={p}>
                        <div className="mini-label">{t(`pillar.${p}`)}</div>
                        <div className="mini-value">{pct(active[k])}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="lime-number">—</div>
              )}
            </div>

            <form className="card" onSubmit={handleCreate}>
              <h3 className="card-heading">{t('adm.meth.new')}</h3>
              <div className="weights-grid">
                {KEYS.map(([p]) => (
                  <label key={p}>
                    <span><span className={`pillar-dot pillar-${p}`} /> {t(`pillar.${p}`)}</span>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.001"
                      value={form[p]}
                      onChange={(e) => setForm({ ...form, [p]: e.target.value })}
                      required
                    />
                    <span className="muted small">= {pct(form[p] || 0)}</span>
                  </label>
                ))}
              </div>
              <div className={`alert ${sumOk ? 'alert-ok' : 'alert-warn'}`}>
                {t('adm.meth.sum', { sum: sumThousandths / 10 })}
                {!sumOk && <> — {t('adm.meth.sumMust')}</>}
              </div>
              <p className="muted small">{t('adm.meth.draftNote')}</p>
              <button className="btn btn-primary btn-block" disabled={!sumOk || saving}>
                {saving ? t('adm.meth.creating') : t('adm.meth.create')}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 className="card-heading">{t('adm.meth.history')}</h3>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('adm.meth.version')}</th>
                    <th>{t('pillar.E')}</th>
                    <th>{t('pillar.S')}</th>
                    <th>{t('pillar.G')}</th>
                    <th>{t('adm.col.created')}</th>
                    <th>{t('adm.col.evals')}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((m) => (
                    <tr key={m.id}>
                      <td><strong>v{m.version}</strong></td>
                      <td>{pct(m.weightE)}</td>
                      <td>{pct(m.weightS)}</td>
                      <td>{pct(m.weightG)}</td>
                      <td>{formatDate(m.createdAt, lang)}</td>
                      <td>{m.evaluationCount}</td>
                      <td className="right">
                        {m.active ? (
                          <span className="badge badge-scored">{t('adm.meth.isActive')}</span>
                        ) : (
                          <button className="btn btn-outline btn-sm" onClick={() => handleActivate(m)}>{t('adm.meth.activate')}</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

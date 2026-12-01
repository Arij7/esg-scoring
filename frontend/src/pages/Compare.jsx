import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { indicatorLabel, useI18n } from '../i18n/index.jsx';
import { fmt, signed } from '../util.js';

const PILLAR_COLOR = { E: 'var(--pillar-e)', S: 'var(--pillar-s)', G: 'var(--pillar-g)', global: 'var(--dark)' };

function Delta({ value }) {
  const { t } = useI18n();
  if (value === null || value === undefined) return <span className="muted">—</span>;
  const cls = Math.abs(value) < 0.05 ? '' : value > 0 ? 'tag-up' : 'tag-down';
  return <span className={`tag ${cls}`}>{signed(value)} {t('cmp.points')}</span>;
}

function Line({ period, value, color, faded }) {
  const width = Math.max(0, Math.min(100, Number(value)));
  return (
    <div className="cmp-line">
      <span className="cmp-period">{period}</span>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${width}%`, background: color, opacity: faded ? 0.45 : 1 }} />
      </div>
      <span className="cmp-val">{fmt(value)}</span>
    </div>
  );
}

export default function Compare() {
  const { t } = useI18n();
  const [scored, setScored] = useState(null);
  const [aId, setAId] = useState('');
  const [bId, setBId] = useState('');
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/evaluations')
      .then(({ data }) => {
        const list = data.filter((e) => e.status === 'SCORED').sort((x, y) => x.period - y.period);
        setScored(list);
        if (list.length >= 2) {
          setAId(String(list[list.length - 2].id));
          setBId(String(list[list.length - 1].id));
        }
      })
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setA(null);
    setB(null);
    if (!aId || !bId || aId === bId) return undefined;
    let cancelled = false;
    Promise.all([api.get(`/evaluations/${aId}`), api.get(`/evaluations/${bId}`)])
      .then(([x, y]) => {
        if (!cancelled) {
          setA(x.data);
          setB(y.data);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, t));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aId, bId]);

  const rows = useMemo(() => {
    if (!a || !b) return [];
    const map = new Map();
    const note = (v) => (v.normalizedScore === null || v.normalizedScore === undefined ? null : Number(v.normalizedScore));
    for (const v of a.values) {
      map.set(v.indicatorCode, { code: v.indicatorCode, label: v.label, pillar: v.pillar, a: note(v), b: null });
    }
    for (const v of b.values) {
      const row = map.get(v.indicatorCode) || { code: v.indicatorCode, label: v.label, pillar: v.pillar, a: null, b: null };
      row.b = note(v);
      map.set(v.indicatorCode, row);
    }
    return [...map.values()]
      .map((r) => ({ ...r, delta: r.a !== null && r.b !== null ? r.b - r.a : null }))
      .sort((x, y) => x.pillar.localeCompare(y.pillar) || x.code.localeCompare(y.code));
  }, [a, b]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (scored === null) return <p className="muted">{t('common.loading')}</p>;

  if (scored.length < 2) {
    return (
      <div>
        <h1 className="page-title">{t('cmp.title')}</h1>
        <div className="card">
          <p className="muted">{t('cmp.needTwo')}</p>
          <Link to="/app/evaluations" className="btn btn-primary btn-sm">{t('cmp.goEvals')}</Link>
        </div>
      </div>
    );
  }

  const options = scored.map((e) => (
    <option key={e.id} value={e.id}>
      {e.period} — {fmt(e.scoreGlobal)}
    </option>
  ));

  let content = null;
  if (aId === bId) {
    content = <div className="alert alert-warn">{t('cmp.pickDifferent')}</div>;
  } else if (a && b) {
    const scoreRows = [
      { key: 'E', label: t('pillar.E'), a: a.score.scoreE, b: b.score.scoreE },
      { key: 'S', label: t('pillar.S'), a: a.score.scoreS, b: b.score.scoreS },
      { key: 'G', label: t('pillar.G'), a: a.score.scoreG, b: b.score.scoreG },
      { key: 'global', label: t('cmp.global'), a: a.score.scoreGlobal, b: b.score.scoreGlobal },
    ];
    const globalDelta = Number(b.score.scoreGlobal) - Number(a.score.scoreGlobal);
    const summaryKey = Math.abs(globalDelta) < 0.05 ? 'cmp.summaryFlat' : globalDelta > 0 ? 'cmp.summaryUp' : 'cmp.summaryDown';

    const comparable = rows.filter((r) => r.delta !== null);
    const best = comparable.reduce((m, r) => (m === null || r.delta > m.delta ? r : m), null);
    const worst = comparable.reduce((m, r) => (m === null || r.delta < m.delta ? r : m), null);

    content = (
      <>
        <div className={`alert ${globalDelta >= 0.05 ? 'alert-ok' : globalDelta <= -0.05 ? 'alert-error' : 'alert-warn'}`}>
          <strong>
            {t(summaryKey, { delta: Math.abs(globalDelta).toFixed(1), a: a.period, b: b.period })}
          </strong>
          {best && best.delta > 0 && (
            <div>{t('cmp.best', { name: indicatorLabel(t, best.code, best.label), delta: signed(best.delta) })}</div>
          )}
          {worst && worst.delta < 0 && (
            <div>{t('cmp.worst', { name: indicatorLabel(t, worst.code, worst.label), delta: signed(worst.delta) })}</div>
          )}
        </div>

        {a.methodologyVersion !== b.methodologyVersion && (
          <div className="alert alert-warn">
            {t('cmp.methodWarn', { a: a.methodologyVersion, b: b.methodologyVersion })}
          </div>
        )}

        <div className="card">
          <h3 className="card-heading">{t('cmp.scores')}</h3>
          {scoreRows.map((r) => (
            <div className="cmp-row" key={r.key}>
              <div className="cmp-name">
                {r.key !== 'global' && <span className={`pillar-dot pillar-${r.key}`} />} <strong>{r.label}</strong>
              </div>
              <div className="cmp-bars">
                <Line period={a.period} value={r.a} color={PILLAR_COLOR[r.key]} faded />
                <Line period={b.period} value={r.b} color={PILLAR_COLOR[r.key]} />
              </div>
              <Delta value={Number(r.b) - Number(r.a)} />
            </div>
          ))}
        </div>

        <div className="card">
          <h3 className="card-heading">{t('cmp.indicators')}</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('cmp.col.indicator')}</th>
                  <th>{a.period}</th>
                  <th>{b.period}</th>
                  <th>{t('cmp.col.change')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code}>
                    <td>
                      <span className={`pillar-dot pillar-${r.pillar}`} /> {indicatorLabel(t, r.code, r.label)}
                    </td>
                    <td>{fmt(r.a)}</td>
                    <td>{fmt(r.b)}</td>
                    <td><Delta value={r.delta} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  } else {
    content = <p className="muted">{t('common.loading')}</p>;
  }

  return (
    <div>
      <h1 className="page-title">{t('cmp.title')}</h1>
      <p className="muted">{t('cmp.subtitle')}</p>

      <div className="card inline-form">
        <label>
          {t('cmp.from')}
          <select value={aId} onChange={(e) => setAId(e.target.value)}>{options}</select>
        </label>
        <label>
          {t('cmp.to')}
          <select value={bId} onChange={(e) => setBId(e.target.value)}>{options}</select>
        </label>
      </div>

      {content}
    </div>
  );
}

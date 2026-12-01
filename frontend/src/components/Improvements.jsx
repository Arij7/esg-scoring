import { indicatorLabel, useI18n } from '../i18n/index.jsx';

/**
 * Points à améliorer : indicateurs dont la note est la plus basse, classés par gain
 * potentiel sur le score de leur pilier (écart à 100 × part du poids dans le pilier).
 */
export function computeImprovements(values, indicators, limit = 5) {
  const weights = {};
  const pillarTotal = { E: 0, S: 0, G: 0 };
  for (const i of indicators) {
    weights[i.code] = Number(i.weight);
    if (pillarTotal[i.pillar] !== undefined) pillarTotal[i.pillar] += Number(i.weight);
  }
  return values
    .filter((v) => v.normalizedScore !== null && v.normalizedScore !== undefined && Number(v.normalizedScore) < 100)
    .map((v) => {
      const note = Number(v.normalizedScore);
      const w = weights[v.indicatorCode] ?? 1;
      const total = pillarTotal[v.pillar] || 1;
      return { ...v, note, gain: ((100 - note) * w) / total };
    })
    .sort((a, b) => b.gain - a.gain)
    .slice(0, limit);
}

export function computeStrengths(values, limit = 3) {
  return values
    .filter((v) => v.normalizedScore !== null && v.normalizedScore !== undefined)
    .map((v) => ({ ...v, note: Number(v.normalizedScore) }))
    .filter((v) => v.note >= 70)
    .sort((a, b) => b.note - a.note)
    .slice(0, limit);
}

export default function Improvements({ values, indicators }) {
  const { t } = useI18n();
  const list = computeImprovements(values, indicators);
  return (
    <div className="card">
      <h3 className="card-heading">{t('audit.improve.title')}</h3>
      <p className="muted small">{t('audit.improve.hint')}</p>
      {list.length === 0 ? (
        <p className="muted">{t('audit.improve.none')}</p>
      ) : (
        <ol className="improve-list">
          {list.map((v) => (
            <li key={v.indicatorCode}>
              <div>
                <strong>{indicatorLabel(t, v.indicatorCode, v.label)}</strong>
                <div className="muted small">
                  {t(`pillar.${v.pillar}`)} · {t('audit.improve.note', { note: v.note.toFixed(1) })}
                </div>
              </div>
              <span className="improve-gain">+{v.gain.toFixed(1)} {t('audit.improve.pts')}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

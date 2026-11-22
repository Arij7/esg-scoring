import { useI18n } from '../i18n/index.jsx';
import ScoreRing from './ScoreRing.jsx';
import { ratingKey, scoreClass } from './score.js';

const PILLARS = [
  { key: 'E', field: 'scoreE' },
  { key: 'S', field: 'scoreS' },
  { key: 'G', field: 'scoreG' },
];

export default function ScoreView({ score }) {
  const { t } = useI18n();
  return (
    <div className="score-view">
      <div className="card score-hero">
        <ScoreRing value={score.scoreGlobal} size={190} stroke={18} sub={t('common.of100')} />
        <div className="score-hero-text">
          <div className="muted">{t('dash.scoreTitle')}</div>
          <div className={`rating rating-${scoreClass(score.scoreGlobal)}`}>{t(ratingKey(score.scoreGlobal))}</div>
        </div>
      </div>

      <div className="pillar-grid">
        {PILLARS.map((p) => {
          const value = Number(score[p.field]);
          return (
            <div className="card pillar-card" key={p.key}>
              <div className="pillar-head">
                <span className={`pillar-dot pillar-${p.key}`} />
                {t(`pillar.${p.key}`)}
              </div>
              <div className="pillar-value">{value.toFixed(1)}</div>
              <div className="bar">
                <div className={`bar-fill pillar-bg-${p.key}`} style={{ width: `${value}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

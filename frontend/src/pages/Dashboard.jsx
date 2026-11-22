import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import ScoreRing from '../components/ScoreRing.jsx';
import { ratingKey, scoreClass } from '../components/score.js';
import { useI18n } from '../i18n/index.jsx';

const PROFILE_FIELDS = ['name', 'registrationNumber', 'sector', 'size', 'country', 'city', 'address', 'phone', 'foundedYear', 'employeeCount'];

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [list, setList] = useState(null);
  const [company, setCompany] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/evaluations'), api.get('/company/me')])
      .then(([e, c]) => {
        setList(e.data);
        setCompany(c.data);
      })
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scored = useMemo(
    () => (list || []).filter((e) => e.status === 'SCORED' && e.scoreGlobal !== null).sort((a, b) => b.period - a.period),
    [list]
  );

  useEffect(() => {
    if (scored.length > 0 && selectedId === null) setSelectedId(scored[0].id);
  }, [scored, selectedId]);

  useEffect(() => {
    if (selectedId === null) return;
    api
      .get(`/evaluations/${selectedId}`)
      .then(({ data }) => setDetail(data))
      .catch(() => {});
  }, [selectedId]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!list || !company) return <p className="muted">{t('common.loading')}</p>;

  const idx = scored.findIndex((e) => e.id === selectedId);
  const selected = idx >= 0 ? scored[idx] : null;
  const previous = idx >= 0 ? scored[idx + 1] : null;
  const delta = selected && previous ? Number(selected.scoreGlobal) - Number(previous.scoreGlobal) : null;
  const score = detail && detail.id === selectedId ? detail.score : null;

  const filled = PROFILE_FIELDS.filter((f) => company[f] !== null && company[f] !== '' && company[f] !== undefined).length + (company.hasLogo ? 1 : 0);
  const pct = Math.round((filled / (PROFILE_FIELDS.length + 1)) * 100);
  const recent = [...list].sort((a, b) => b.period - a.period).slice(0, 4);
  const evolution = scored.slice(0, 4);

  return (
    <div>
      {!user.profileComplete && (
        <div className="alert alert-warn banner">
          <span>{t('dash.profileBanner')}</span>
          <Link to="/app/profile" className="btn btn-primary btn-sm">{t('dash.completeProfile')}</Link>
        </div>
      )}

      <div className="dash-grid">
        {/* Carte principale : score global */}
        <section className="card card-hero">
          <div className="card-top">
            <div className="chips">
              {scored.slice(0, 4).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`chip ${e.id === selectedId ? 'chip-active' : ''}`}
                  onClick={() => setSelectedId(e.id)}
                >
                  {e.period}
                </button>
              ))}
            </div>
            <div className="muted small">{t('dash.scoreTitle')}</div>
          </div>

          {selected ? (
            <div className="hero-body">
              <div>
                <div className="big-number">
                  {Number(selected.scoreGlobal).toFixed(1)}
                  <span className="big-unit">/100</span>
                </div>
                <div className="hero-tags">
                  <span className={`rating rating-${scoreClass(selected.scoreGlobal)}`}>{t(ratingKey(selected.scoreGlobal))}</span>
                  {delta !== null && (
                    <span className={`tag ${delta >= 0 ? 'tag-up' : 'tag-down'}`}>
                      {t('dash.vsPrev', { delta: `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}`, period: previous.period })}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="hero-empty">
              <div className="big-empty">{t('dash.noScore')}</div>
              <p className="muted">{t('dash.noScoreHint')}</p>
            </div>
          )}

          <div className="hero-actions">
            <Link to="/app/evaluations" className="btn btn-primary">
              <Icon name="plus" size={16} /> {t('dash.newEval')}
            </Link>
            {selected && (
              <Link to={`/app/evaluations/${selected.id}`} className="btn btn-outline">
                {t('dash.viewReport')}
              </Link>
            )}
            {selected && (
              <Link to={`/app/evaluations/${selected.id}`} className="round-btn" aria-label={t('dash.viewReport')}>
                <Icon name="arrow" size={26} />
              </Link>
            )}
          </div>
        </section>

        {/* Carte lime : profil de l'entreprise */}
        <section className="card card-lime">
          <div className="card-top">
            <span className="lime-pill">
              <Icon name="building" size={16} /> {t('dash.profileCard')}
            </span>
            <Link to="/app/profile" className="round-btn-sm" aria-label={t('dash.editProfile')}>
              <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="lime-label">{t('dash.completion')}</div>
          <div className="lime-number">
            {pct}%
            <span className="lime-tag">{company.profileComplete ? t('dash.complete') : t('dash.toComplete')}</span>
          </div>
          <div className="mini-row">
            <div className="mini">
              <div className="mini-label">
                <Icon name="chart" size={14} /> {t('dash.evalCount')}
              </div>
              <div className="mini-value">{list.length}</div>
            </div>
            <div className="mini">
              <div className="mini-label">
                <Icon name="star" size={14} /> {t('dash.logo')}
              </div>
              <div className="mini-value">{company.hasLogo ? t('dash.logoYes') : t('dash.logoNo')}</div>
            </div>
          </div>
        </section>

        {/* Anneau + scores par pilier */}
        <section className="card card-ring">
          <div className="card-top">
            <div className="card-title">
              <span className="title-icon"><Icon name="leaf" size={16} /></span> {t('dash.pillars')}
            </div>
            {selected && <span className="chip">{selected.period}</span>}
          </div>
          {score ? (
            <>
              <div className="ring-wrap">
                <ScoreRing value={score.scoreGlobal} size={170} stroke={16} sub={t('common.of100')} />
              </div>
              <div className="legend">
                {['E', 'S', 'G'].map((p) => (
                  <div className="legend-item" key={p}>
                    <span className={`pillar-dot pillar-${p}`} />
                    {t(`pillar.${p}`)} <strong>{Number(score[`score${p}`]).toFixed(1)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="muted empty-small">{t('dash.noEval')}</p>
          )}
        </section>

        {/* Évolution */}
        <section className="card card-evo">
          <div className="card-top">
            <div className="card-title">
              <span className="title-icon"><Icon name="chart" size={16} /></span> {t('dash.evolution')}
            </div>
          </div>
          {evolution.length > 0 ? (
            <>
              <div className="big-number big-number-md">{Number(evolution[0].scoreGlobal).toFixed(1)}</div>
              <div className="muted small">{t('dash.evolutionSub')}</div>
              <div className="evo-list">
                {evolution.map((e, i) => (
                  <div className="evo-row" key={e.id}>
                    <div className="evo-head">
                      <span>{e.period}</span>
                      <span>{Number(e.scoreGlobal).toFixed(1)}</span>
                    </div>
                    <div className="bar">
                      <div className={`bar-fill ${i === 0 ? 'bar-dark' : ''}`} style={{ width: `${Number(e.scoreGlobal)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="muted empty-small">{t('dash.noEval')}</p>
          )}
        </section>

        {/* Liste des évaluations */}
        <section className="card card-list">
          <div className="card-top">
            <div className="card-title">
              <span className="title-icon"><Icon name="calendar" size={16} /></span> {t('dash.recent')}
            </div>
            <Link to="/app/evaluations" className="round-btn-sm outline" aria-label={t('dash.newEval')}>
              <Icon name="plus" size={16} />
            </Link>
          </div>
          {recent.length === 0 && <p className="muted empty-small">{t('dash.noEval')}</p>}
          {recent.map((e) => (
            <Link to={`/app/evaluations/${e.id}`} className="list-row" key={e.id}>
              <span className="list-icon"><Icon name={e.status === 'SCORED' ? 'check' : 'calendar'} size={16} /></span>
              <span className="list-main">
                <span className="list-title">{t('eval.title', { period: e.period })}</span>
                <span className={`list-sub ${e.status === 'DRAFT' ? 'text-mid' : 'muted'}`}>{t(`status.${e.status}`)}</span>
              </span>
              <span className={`list-score ${e.scoreGlobal !== null ? `text-${scoreClass(e.scoreGlobal)}` : 'muted'}`}>
                {e.scoreGlobal !== null ? Number(e.scoreGlobal).toFixed(1) : '—'}
              </span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

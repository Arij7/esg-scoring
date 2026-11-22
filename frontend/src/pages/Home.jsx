import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { Brand } from '../components/PublicHeader.jsx';
import PublicHeader from '../components/PublicHeader.jsx';
import ScoreRing from '../components/ScoreRing.jsx';
import { LangToggle, ThemeToggle } from '../components/Toggles.jsx';
import { indicatorLabel, indicatorUnit, useI18n } from '../i18n/index.jsx';

// Utilisé si le backend n'est pas joignable : la page publique reste complète.
const FALLBACK = {
  methodologyVersion: '1.0',
  weightE: 0.4,
  weightS: 0.3,
  weightG: 0.3,
  indicators: [
    ['ENERGY_PER_EMPLOYEE', 'E', 'LOWER_IS_BETTER'], ['WATER_PER_EMPLOYEE', 'E', 'LOWER_IS_BETTER'],
    ['CO2_PER_EMPLOYEE', 'E', 'LOWER_IS_BETTER'], ['WASTE_RECYCLED_RATE', 'E', 'HIGHER_IS_BETTER'],
    ['RENEWABLE_SHARE', 'E', 'HIGHER_IS_BETTER'], ['TRAINING_HOURS', 'S', 'HIGHER_IS_BETTER'],
    ['ACCIDENT_RATE', 'S', 'LOWER_IS_BETTER'], ['WOMEN_SHARE', 'S', 'HIGHER_IS_BETTER'],
    ['TURNOVER_RATE', 'S', 'LOWER_IS_BETTER'], ['HEALTH_SAFETY_POLICY', 'S', 'BOOLEAN'],
    ['ETHICS_CODE', 'G', 'BOOLEAN'], ['ANTI_CORRUPTION', 'G', 'BOOLEAN'], ['RISK_MANAGEMENT', 'G', 'BOOLEAN'],
    ['DATA_PROTECTION', 'G', 'BOOLEAN'], ['TRANSPARENCY_REPORT', 'G', 'BOOLEAN'],
  ].map(([code, pillar, direction]) => ({ code, pillar, direction, label: code, unit: '' })),
};

const PILLAR_ICON = { E: 'leaf', S: 'users', G: 'shield' };
const pct = (w) => Math.round(Number(w) * 100);

export default function Home() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [info, setInfo] = useState(FALLBACK);

  useEffect(() => {
    api
      .get('/public/methodology')
      .then(({ data }) => {
        if (data && data.indicators && data.indicators.length > 0 && data.methodologyVersion) setInfo(data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="page">
      <div className="shell shell-public">
        <PublicHeader />

        {/* ---------- Hero ---------- */}
        <section className="hero">
          <div className="hero-text">
            <span className="lime-pill"><Icon name="leaf" size={16} /> {t('home.badge')}</span>
            <h1>{t('home.title')}</h1>
            <p className="hero-sub">{t('home.subtitle')}</p>
            <div className="hero-cta">
              <Link to={user ? '/app' : '/register'} className="btn btn-primary btn-lg">
                {user ? t('nav.openApp') : t('home.cta1')} <Icon name="arrowRight" size={18} />
              </Link>
              <a href="#method" className="btn btn-outline btn-lg">{t('home.cta2')}</a>
            </div>
            <div className="hero-stats">
              <div><strong>{info.indicators.length}</strong><span>{t('home.stat.indicators')}</span></div>
              <div><strong>3</strong><span>{t('home.stat.pillars')}</span></div>
              <div><strong>0–100</strong><span>{t('home.stat.scale')}</span></div>
            </div>
          </div>

          <div className="hero-preview" aria-hidden="true">
            <div className="card preview-main">
              <div className="card-top">
                <span className="muted small">{t('home.preview.label')}</span>
                <span className="chip">2025</span>
              </div>
              <div className="preview-body">
                <ScoreRing value={70} size={150} stroke={14} sub={t('home.preview.global')} />
                <div className="preview-bars">
                  {[['E', 70], ['S', 80], ['G', 60]].map(([p, v]) => (
                    <div key={p}>
                      <div className="evo-head"><span>{t(`pillar.${p}`)}</span><span>{v}</span></div>
                      <div className="bar"><div className={`bar-fill pillar-bg-${p}`} style={{ width: `${v}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card card-lime preview-lime">
              <div className="lime-label">{t('home.preview.global')}</div>
              <div className="lime-number">70.0<span className="lime-tag">+4.2</span></div>
            </div>
          </div>
        </section>

        {/* ---------- Piliers ---------- */}
        <section id="pillars" className="section">
          <h2>{t('home.pillars.title')}</h2>
          <p className="section-intro">{t('home.pillars.intro')}</p>
          <div className="grid-3">
            {['E', 'S', 'G'].map((p) => (
              <div className="card feature" key={p}>
                <span className={`feature-icon pillar-bg-${p}`}><Icon name={PILLAR_ICON[p]} size={22} /></span>
                <h3>{t(`pillar.${p}`)}</h3>
                <p className="muted">{t(`home.pillars.${p}`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Étapes ---------- */}
        <section id="how" className="section">
          <h2>{t('home.how.title')}</h2>
          <div className="grid-4">
            {[1, 2, 3, 4].map((n) => (
              <div className="card step" key={n}>
                <span className="step-num">{n}</span>
                <h3>{t(`home.how.${n}.title`)}</h3>
                <p className="muted">{t(`home.how.${n}.text`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Méthode ---------- */}
        <section id="method" className="section">
          <h2>{t('home.method.title')}</h2>
          <p className="section-intro">{t('home.method.intro')}</p>
          <div className="grid-3">
            <div className="card">
              <h3>{t('home.method.s1.title')}</h3>
              <ul className="formula-list">
                <li>{t('home.method.s1.higher')}</li>
                <li>{t('home.method.s1.lower')}</li>
                <li>{t('home.method.s1.bool')}</li>
              </ul>
            </div>
            <div className="card">
              <h3>{t('home.method.s2.title')}</h3>
              <p className="muted">{t('home.method.s2.text')}</p>
            </div>
            <div className="card card-lime">
              <h3>{t('home.method.s3.title')}</h3>
              <p>{t('home.method.s3.text', { e: pct(info.weightE), s: pct(info.weightS), g: pct(info.weightG) })}</p>
              <p className="small">{t('home.method.version', { version: info.methodologyVersion })}</p>
            </div>
          </div>

          <div className="card indicators-card">
            <h3 className="card-heading">{t('home.method.indicators', { n: info.indicators.length })}</h3>
            <div className="grid-3 indicators-grid">
              {['E', 'S', 'G'].map((p) => (
                <div key={p}>
                  <div className="pillar-head">
                    <span className={`pillar-dot pillar-${p}`} /> {t(`pillar.${p}`)}
                  </div>
                  <ul className="ind-list">
                    {info.indicators.filter((i) => i.pillar === p).map((i) => (
                      <li key={i.code}>
                        <span>{indicatorLabel(t, i.code, i.label)}</span>
                        <span className="muted small">{indicatorUnit(t, i.code, i.unit)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="muted small disclaimer">{t('home.method.disclaimer')}</p>
          </div>
        </section>

        {/* ---------- Atouts ---------- */}
        <section className="section">
          <h2>{t('home.features.title')}</h2>
          <div className="grid-4">
            {[['mail', 1], ['lock', 2], ['chart', 3], ['globe', 4]].map(([icon, n]) => (
              <div className="card feature" key={n}>
                <span className="feature-icon feature-icon-lime"><Icon name={icon} size={22} /></span>
                <h3>{t(`home.features.${n}.title`)}</h3>
                <p className="muted">{t(`home.features.${n}.text`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="section">
          <h2>{t('home.faq.title')}</h2>
          <div className="faq">
            {[1, 2, 3, 4].map((n) => (
              <details className="card" key={n}>
                <summary>{t(`home.faq.${n}.q`)}</summary>
                <p className="muted">{t(`home.faq.${n}.a`)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- Appel à l'action ---------- */}
        <section className="card card-lime cta-band">
          <div>
            <h2>{t('home.cta.title')}</h2>
            <p>{t('home.cta.text')}</p>
          </div>
          <Link to={user ? '/app' : '/register'} className="btn btn-primary btn-lg">
            {user ? t('nav.openApp') : t('nav.register')} <Icon name="arrowRight" size={18} />
          </Link>
        </section>

        <footer className="pub-footer">
          <Brand />
          <span className="muted small">{t('home.footer')}</span>
          <div className="topbar-right">
            <LangToggle />
            <ThemeToggle />
          </div>
        </footer>
      </div>
    </div>
  );
}

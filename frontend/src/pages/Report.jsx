import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { useAuth } from '../auth.jsx';
import CompanyAvatar from '../components/CompanyAvatar.jsx';
import { computeImprovements, computeStrengths } from '../components/Improvements.jsx';
import { ratingKey, scoreClass } from '../components/score.js';
import { indicatorLabel, indicatorUnit, useI18n } from '../i18n/index.jsx';
import { fmt, formatDate } from '../util.js';

export default function Report() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const [detail, setDetail] = useState(null);
  const [indicators, setIndicators] = useState([]);
  const [company, setCompany] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get(`/evaluations/${id}`), api.get('/indicators'), api.get('/company/me')])
      .then(([d, i, c]) => {
        setDetail(d.data);
        setIndicators(i.data);
        setCompany(c.data);
      })
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!detail || !company) return <p className="muted">{t('common.loading')}</p>;
  if (!detail.score) {
    return (
      <div>
        <Link to={`/app/evaluations/${id}`} className="back-link">{t('report.back')}</Link>
        <div className="alert alert-error">{t('report.notScored')}</div>
      </div>
    );
  }

  const s = detail.score;
  const improvements = computeImprovements(detail.values, indicators, 5);
  const strengths = computeStrengths(detail.values, 3);

  return (
    <div className="report-page">
      <div className="report-actions no-print">
        <Link to={`/app/evaluations/${id}`} className="back-link">{t('report.back')}</Link>
        <button className="btn btn-primary" onClick={() => window.print()}>{t('report.print')}</button>
      </div>
      <p className="muted small no-print">{t('report.printHint')}</p>

      <article className="report">
        <header className="report-head">
          <CompanyAvatar size={64} />
          <div>
            <h1>{t('report.title')}</h1>
            <div className="report-company">{company.name}</div>
            <div className="muted small">
              {[company.sector, company.city, company.country].filter(Boolean).join(' · ')}
            </div>
          </div>
        </header>

        <div className="report-meta">
          <div><span className="muted">{t('report.period')}</span><strong>{detail.period}</strong></div>
          <div><span className="muted">{t('report.date')}</span><strong>{formatDate(s.computedAt, lang)}</strong></div>
          <div><span className="muted">{t('report.method')}</span><strong>{detail.methodologyVersion}</strong></div>
          <div><span className="muted">{t('report.author')}</span><strong>{user.fullName}</strong></div>
        </div>

        <div className="report-notice">{t('audit.notice')}</div>

        <h2>{t('report.summary')}</h2>
        <div className="report-scores">
          <div className="report-global">
            <div className={`report-big text-${scoreClass(s.scoreGlobal)}`}>{fmt(s.scoreGlobal)}</div>
            <div className="muted small">{t('common.of100')}</div>
            <div className={`rating rating-${scoreClass(s.scoreGlobal)}`}>{t(ratingKey(s.scoreGlobal))}</div>
          </div>
          {['E', 'S', 'G'].map((p) => (
            <div className="report-pillar" key={p}>
              <div className="muted small">{t(`pillar.${p}`)}</div>
              <strong>{fmt(s[`score${p}`])}</strong>
              <div className="bar"><div className={`bar-fill pillar-bg-${p}`} style={{ width: `${Number(s[`score${p}`])}%` }} /></div>
            </div>
          ))}
        </div>

        <h2>{t('report.strengths')}</h2>
        {strengths.length === 0 ? (
          <p className="muted">{t('report.noStrengths')}</p>
        ) : (
          <ul>{strengths.map((v) => (
            <li key={v.indicatorCode}>{indicatorLabel(t, v.indicatorCode, v.label)} — {fmt(v.note)}/100</li>
          ))}</ul>
        )}

        <h2>{t('audit.improve.title')}</h2>
        {improvements.length === 0 ? (
          <p className="muted">{t('audit.improve.none')}</p>
        ) : (
          <ol>{improvements.map((v) => (
            <li key={v.indicatorCode}>
              {indicatorLabel(t, v.indicatorCode, v.label)} ({t(`pillar.${v.pillar}`)}) — {fmt(v.note)}/100,
              {' '}+{fmt(v.gain)} {t('audit.improve.pts')}
            </li>
          ))}</ol>
        )}

        <h2>{t('eval.details')}</h2>
        <table className="table report-table">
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
                <td><strong>{fmt(v.normalizedScore)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>{t('report.method.title')}</h2>
        <p className="small">{t('report.method.text')}</p>
        <p className="small muted">{t('audit.notice')}</p>
      </article>
    </div>
  );
}

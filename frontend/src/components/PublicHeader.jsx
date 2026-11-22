import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n/index.jsx';
import { LangToggle, ThemeToggle } from './Toggles.jsx';

export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark">ESG</span>
      <span>Score</span>
    </Link>
  );
}

export default function PublicHeader() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <header className="pub-header">
      <Brand />
      <nav className="pills pills-anchor" aria-label="Navigation">
        <a href="#pillars" className="pill">{t('nav.pillars')}</a>
        <a href="#how" className="pill">{t('nav.how')}</a>
        <a href="#method" className="pill">{t('nav.method')}</a>
        <a href="#faq" className="pill">{t('nav.faq')}</a>
      </nav>
      <div className="topbar-right">
        <LangToggle />
        <ThemeToggle />
        {user ? (
          <Link to="/app" className="btn btn-primary">{t('nav.openApp')}</Link>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline hide-sm">{t('nav.login')}</Link>
            <Link to="/register" className="btn btn-primary">{t('nav.register')}</Link>
          </>
        )}
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/index.jsx';
import { Brand } from './PublicHeader.jsx';
import { LangToggle, ThemeToggle } from './Toggles.jsx';

/** Cadre commun des pages de connexion, d'inscription et de vérification. */
export default function AuthShell({ wide = false, children }) {
  const { t } = useI18n();
  return (
    <div className="page">
      <div className="auth-wrap">
        <div className="auth-top">
          <Brand />
          <div className="topbar-right">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
        <div className={`card auth-card ${wide ? 'auth-card-wide' : ''}`}>{children}</div>
        <Link to="/" className="auth-back">{t('auth.backHome')}</Link>
      </div>
    </div>
  );
}

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n/index.jsx';
import CompanyAvatar from './CompanyAvatar.jsx';
import Icon from './Icon.jsx';
import { LangToggle, ThemeToggle } from './Toggles.jsx';

export default function AppShell() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const isAdmin = user.role === 'ADMIN';

  function handleLogout() {
    logout();
    navigate('/');
  }

  const firstName = user.fullName.split(' ')[0];

  return (
    <div className="page">
      <div className="shell">
        <header className="topbar">
          <div className="hello">
            <CompanyAvatar size={46} />
            <div>
              <div className="hello-title">{t('app.hello', { name: firstName })}</div>
              <div className="hello-sub">{isAdmin ? t('app.admin') : user.companyName}</div>
            </div>
          </div>

          <nav className="pills" aria-label="Navigation">
            <NavLink to="/app" end className="pill">
              {t('app.nav.overview')}
            </NavLink>
            {isAdmin && (
              <>
                <NavLink to="/app/admin/companies" className="pill">
                  {t('app.nav.companies')}
                </NavLink>
                <NavLink to="/app/admin/users" className="pill">
                  {t('app.nav.users')}
                </NavLink>
                <NavLink to="/app/admin/indicators" className="pill">
                  {t('app.nav.indicators')}
                </NavLink>
                <NavLink to="/app/admin/methodology" className="pill">
                  {t('app.nav.methodology')}
                </NavLink>
              </>
            )}
            {!isAdmin && (
              <>
                <NavLink to="/app/evaluations" className="pill">
                  {t('app.nav.evaluations')}
                </NavLink>
                <NavLink to="/app/compare" className="pill">
                  {t('app.nav.compare')}
                </NavLink>
                <NavLink to="/app/profile" className="pill">
                  {t('app.nav.profile')}
                  {!user.profileComplete && <span className="dot" />}
                </NavLink>
              </>
            )}
          </nav>

          <div className="topbar-right">
            <LangToggle />
            <ThemeToggle />
            <button type="button" className="icon-btn" onClick={handleLogout} title={t('nav.logout')} aria-label={t('nav.logout')}>
              <Icon name="logout" />
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

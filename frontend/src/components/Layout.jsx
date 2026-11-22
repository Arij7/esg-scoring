import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">ESG</span> Score
        </Link>
        <div className="topbar-right">
          <span className="who">
            {user.fullName}
            {user.companyName ? ` · ${user.companyName}` : ' · Administrateur'}
          </span>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}

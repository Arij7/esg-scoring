import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import AppShell from './components/AppShell.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VerifyOtp from './pages/VerifyOtp.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Evaluations from './pages/Evaluations.jsx';
import EvaluationPage from './pages/EvaluationPage.jsx';
import Profile from './pages/Profile.jsx';
import AdminPage from './pages/AdminPage.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function RequireCompany({ children }) {
  const { user } = useAuth();
  return user.role === 'ADMIN' ? <Navigate to="/app" replace /> : children;
}

function AppHome() {
  const { user } = useAuth();
  return user.role === 'ADMIN' ? <AdminPage /> : <Dashboard />;
}

function GuestOnly({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/app" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/verify" element={<GuestOnly><VerifyOtp /></GuestOnly>} />

      <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index element={<AppHome />} />
        <Route path="evaluations" element={<RequireCompany><Evaluations /></RequireCompany>} />
        <Route path="evaluations/:id" element={<RequireCompany><EvaluationPage /></RequireCompany>} />
        <Route path="profile" element={<RequireCompany><Profile /></RequireCompany>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

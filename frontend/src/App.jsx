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
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Compare from './pages/Compare.jsx';
import Report from './pages/Report.jsx';
import AdminCompanies from './pages/AdminCompanies.jsx';
import AdminCompanyDetail from './pages/AdminCompanyDetail.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminIndicators from './pages/AdminIndicators.jsx';
import AdminMethodology from './pages/AdminMethodology.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function RequireCompany({ children }) {
  const { user } = useAuth();
  return user.role === 'ADMIN' ? <Navigate to="/app" replace /> : children;
}

function RequireAdmin({ children }) {
  const { user } = useAuth();
  return user.role === 'ADMIN' ? children : <Navigate to="/app" replace />;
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
      <Route path="/forgot" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path="/reset" element={<GuestOnly><ResetPassword /></GuestOnly>} />

      <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index element={<AppHome />} />
        <Route path="evaluations" element={<RequireCompany><Evaluations /></RequireCompany>} />
        <Route path="evaluations/:id" element={<RequireCompany><EvaluationPage /></RequireCompany>} />
        <Route path="evaluations/:id/report" element={<RequireCompany><Report /></RequireCompany>} />
        <Route path="compare" element={<RequireCompany><Compare /></RequireCompany>} />
        <Route path="profile" element={<RequireCompany><Profile /></RequireCompany>} />
        <Route path="admin/companies" element={<RequireAdmin><AdminCompanies /></RequireAdmin>} />
        <Route path="admin/companies/:id" element={<RequireAdmin><AdminCompanyDetail /></RequireAdmin>} />
        <Route path="admin/users" element={<RequireAdmin><AdminUsers /></RequireAdmin>} />
        <Route path="admin/indicators" element={<RequireAdmin><AdminIndicators /></RequireAdmin>} />
        <Route path="admin/methodology" element={<RequireAdmin><AdminMethodology /></RequireAdmin>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

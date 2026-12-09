import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadDetails from './pages/LeadDetails';
import Pipeline from './pages/Pipeline';
import Campaigns from './pages/Campaigns';
import CampaignDetails from './pages/CampaignDetails';
import Activities from './pages/Activities';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import AuthPage from './pages/AuthPage';

export default function App() {
  const { session, loading } = useAuth();
  if (loading) return <p className="card">Loading…</p>;
  const guest = (mode) => (session ? <Navigate to="/" replace /> : <AuthPage key={mode} mode={mode} />);
  return (
    <Routes>
      <Route path="/login" element={guest('login')} />
      <Route path="/register" element={guest('register')} />
      <Route path="/forgot-password" element={guest('forgot')} />
      <Route path="/reset-password" element={session ? <AuthPage key="reset" mode="reset" /> : <Navigate to="/login" replace />} />
      <Route element={session ? <Layout /> : <Navigate to="/login" replace />}>
        <Route index element={<Dashboard />} />
        <Route path="leads" element={<Leads />} />
        <Route path="leads/:id" element={<LeadDetails />} />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="campaigns" element={<Campaigns />} />
        <Route path="campaigns/:id" element={<CampaignDetails />} />
        <Route path="activities" element={<Activities />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

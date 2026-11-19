import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import PortalSelect from './pages/auth/PortalSelect';
import LoginPage from './pages/auth/LoginPage';

// Portals
import CandidateDashboard from './pages/portal/CandidateDashboard';
import InterviewerDashboard from './pages/portal/InterviewerDashboard';

// HR Admin app
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import Interviews from './pages/Interviews';
import Interviewers from './pages/Interviewers';
import JobPositions from './pages/JobPositions';
import CodeInterviewPage from './pages/CodeInterviewPage';
import Analytics from './pages/Analytics';
import KanbanBoard from './pages/KanbanBoard';
import CalendarView from './pages/CalendarView';

/* ── RequireAuth guard ─────────────────────────────────────────── */
function RequireAuth({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, border: '3px solid #1e3a5f', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!user) return <Navigate to="/" replace />;

  if (role && user.role !== role) {
    // Redirect each role to their own portal
    if (user.role === 'Candidate')   return <Navigate to="/portal/candidate"   replace />;
    if (user.role === 'Interviewer') return <Navigate to="/portal/interviewer" replace />;
    if (user.role === 'Admin')       return <Navigate to="/admin/dashboard"    replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

/* ── Routes ────────────────────────────────────────────────────── */
function AppRoutes() {
  return (
    <Routes>
      {/* ── Landing ── */}
      <Route path="/" element={<PortalSelect />} />

      {/* ── Login (all roles share one page, differentiated by :portalType) ── */}
      <Route path="/login/:portalType" element={<LoginPage />} />

      {/* ── Candidate Portal ── */}
      <Route path="/portal/candidate" element={
        <RequireAuth role="Candidate"><CandidateDashboard /></RequireAuth>
      } />

      {/* ── Interviewer Portal ── */}
      <Route path="/portal/interviewer" element={
        <RequireAuth role="Interviewer"><InterviewerDashboard /></RequireAuth>
      } />

      {/* ── HR Admin App  (/admin/...)  ── */}
      <Route path="/admin" element={
        <RequireAuth role="Admin"><Layout /></RequireAuth>
      }>
        {/* index redirect */}
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"      element={<Dashboard />} />
        <Route path="candidates"     element={<Candidates />} />
        <Route path="kanban"         element={<KanbanBoard />} />
        <Route path="interviews"     element={<Interviews />} />
        <Route path="calendar"       element={<CalendarView />} />
        <Route path="interviewers"   element={<Interviewers />} />
        <Route path="jobs"           element={<JobPositions />} />
        <Route path="analytics"      element={<Analytics />} />
        <Route path="code-interview" element={<CodeInterviewPage />} />
      </Route>

      {/* ── Catch-all ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
            duration: 3500,
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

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

// Protected route
function RequireAuth({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;
  if (role && user.role !== role) {
    // Redirect to correct portal
    if (user.role === 'Candidate') return <Navigate to="/portal/candidate" replace />;
    if (user.role === 'Interviewer') return <Navigate to="/portal/interviewer" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Landing — Portal selector */}
      <Route path="/" element={<PortalSelect />} />

      {/* Login routes */}
      <Route path="/login/:portalType" element={<LoginPage />} />

      {/* Candidate Portal */}
      <Route path="/portal/candidate" element={
        <RequireAuth role="Candidate"><CandidateDashboard /></RequireAuth>
      } />

      {/* Interviewer Portal */}
      <Route path="/portal/interviewer" element={
        <RequireAuth role="Interviewer"><InterviewerDashboard /></RequireAuth>
      } />

      {/* HR Admin App */}
      <Route path="/" element={
        <RequireAuth role="Admin"><Layout /></RequireAuth>
      }>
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

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: '12px',
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid #334155',
            },
            duration: 3000,
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

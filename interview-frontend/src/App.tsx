import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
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

function App() {
  return (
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
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;

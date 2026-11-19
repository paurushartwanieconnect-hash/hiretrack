import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import Interviews from './pages/Interviews';
import Interviewers from './pages/Interviewers';
import JobPositions from './pages/JobPositions';
import CodeInterviewPage from './pages/CodeInterviewPage';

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
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="candidates" element={<Candidates />} />
          <Route path="interviews" element={<Interviews />} />
          <Route path="interviewers" element={<Interviewers />} />
          <Route path="jobs" element={<JobPositions />} />
          <Route path="code-interview" element={<CodeInterviewPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

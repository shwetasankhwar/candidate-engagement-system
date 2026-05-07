import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import AIActivities from './pages/AIActivities';
import Settings from './pages/Settings';
import Inbox from './pages/Inbox';
import ActivityCenter from './pages/ActivityCenter';
import HelpCenter from './pages/HelpCenter';
import AuthPage from './pages/AuthPage';
import useStore from './store/useStore';
import Toast from './components/Toast';

function App() {
  const recruiter = useStore((state) => state.recruiter);
  const isLoggedIn = !!recruiter?.isLoggedIn;

  return (
    <Router>
      <Routes>
        <Route 
          path="/*" 
          element={
            !isLoggedIn ? (
              <AuthPage />
            ) : (
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/pipeline" element={<Pipeline />} />
                  <Route path="/inbox" element={<Inbox />} />
                  <Route path="/activity" element={<ActivityCenter />} />
                  <Route path="/ai-activities" element={<AIActivities />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/help" element={<HelpCenter />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            )
          } 
        />
      </Routes>
      <Toast />
    </Router>
  );
}

export default App;

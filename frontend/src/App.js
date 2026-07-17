import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import NoteDetail from './pages/NoteDetail';
import CreateNote from './pages/CreateNote';
import QuizPage from './pages/QuizPage';
import QuizResults from './pages/QuizResults';
import Flashcards from './pages/Flashcards';
import StudyPlanner from './pages/StudyPlanner';
import ProgressDashboard from './pages/ProgressDashboard';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="loader-brain">🧠</div><p>Loading EduMind...</p></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1e1e2e', color: '#cdd6f4', border: '1px solid #313244' },
          success: { iconTheme: { primary: '#a6e3a1', secondary: '#1e1e2e' } },
          error: { iconTheme: { primary: '#f38ba8', secondary: '#1e1e2e' } }
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="notes" element={<Notes />} />
          <Route path="notes/create" element={<CreateNote />} />
          <Route path="notes/:id" element={<NoteDetail />} />
          <Route path="flashcards" element={<Flashcards />} />
          <Route path="planner" element={<StudyPlanner />} />
          <Route path="progress" element={<ProgressDashboard />} />
          <Route path="quiz/:id" element={<QuizPage />} />
          <Route path="quiz/:id/results" element={<QuizResults />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;

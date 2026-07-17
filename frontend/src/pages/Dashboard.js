import React from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h2>Welcome back, {user?.name || 'Student'}!</h2>
          <p>Track your study notes and quizzes in one place.</p>
        </div>
      </div>
      <div className="stats-grid">
        <div className="stat-card card">
          <h3>Total Notes</h3>
          <p>{user?.totalNotes ?? 0}</p>
        </div>
        <div className="stat-card card">
          <h3>Total Quizzes</h3>
          <p>{user?.totalQuizzes ?? 0}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

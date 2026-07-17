import React, { useEffect, useState } from 'react';
import { getProgress } from '../utils/api';

const ProgressDashboard = () => {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await getProgress();
        setProgress(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProgress();
  }, []);

  return (
    <div className="progress-dashboard-page card">
      <div className="page-header">
        <div>
          <h2>Learning Progress</h2>
          <p>View your study streak, points, and activity summary.</p>
        </div>
      </div>
      {progress ? (
        <div className="progress-grid">
          <div className="progress-card card">
            <h3>Lessons Completed</h3>
            <p>{progress.completedLessons}</p>
          </div>
          <div className="progress-card card">
            <h3>Quizzes Taken</h3>
            <p>{progress.quizzesTaken}</p>
          </div>
          <div className="progress-card card">
            <h3>Flashcards Reviewed</h3>
            <p>{progress.flashcardsReviewed}</p>
          </div>
          <div className="progress-card card">
            <h3>Points</h3>
            <p>{progress.points}</p>
          </div>
          <div className="progress-card card">
            <h3>Current Streak</h3>
            <p>{progress.streakDays} days</p>
          </div>
          <div className="progress-card card">
            <h3>Last Activity</h3>
            <p>{new Date(progress.lastActivity).toLocaleDateString()}</p>
          </div>
        </div>
      ) : (
        <div className="loading-card card">Loading progress...</div>
      )}
    </div>
  );
};

export default ProgressDashboard;

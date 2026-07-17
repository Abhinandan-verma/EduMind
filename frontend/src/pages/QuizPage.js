import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getNote, generateQuiz } from '../utils/api';

const QuizPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchNote = async () => {
    try {
      const res = await getNote(id);
      setNote(res.data.note);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load note');
    }
  };

  useEffect(() => { fetchNote(); }, [id]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await generateQuiz(id, { difficulty, numQuestions: 5 });
      navigate(`/quiz/${res.data.quiz._id}/results`, { state: { quiz: res.data.quiz } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="quiz-page card">
      <div className="page-header">
        <div>
          <h2>Generate Quiz</h2>
          <p>Use your note as the source for an AI-generated quiz.</p>
        </div>
      </div>
      {error && <p className="error-text">{error}</p>}
      <div className="form-group">
        <label className="form-label">Note</label>
        <input className="form-input" type="text" value={note?.title || ''} disabled />
      </div>
      <div className="form-group">
        <label className="form-label">Difficulty</label>
        <select className="form-input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>
      <button className="btn btn-primary" disabled={!note || loading} onClick={handleGenerate}>
        {loading ? 'Generating...' : 'Generate Quiz'}
      </button>
    </div>
  );
};

export default QuizPage;

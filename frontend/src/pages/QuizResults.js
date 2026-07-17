import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getQuiz, submitQuiz } from '../utils/api';

const QuizResults = () => {
  const { state } = useLocation();
  const { id } = useParams();
  const [quiz, setQuiz] = useState(state?.quiz || null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchQuiz = async () => {
    try {
      const res = await getQuiz(id);
      setQuiz(res.data.quiz);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load quiz');
    }
  };

  useEffect(() => { if (!quiz) fetchQuiz(); }, [quiz, id]);

  const handleChange = (index, optionIndex) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = optionIndex;
      return next;
    });
  };

  const handleSubmit = async () => {
    if (answers.length !== quiz.questions.length || answers.includes(undefined)) {
      setError('Please answer all questions before submitting.');
      return;
    }
    setLoading(true);
    try {
      const res = await submitQuiz(id, { answers });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setLoading(false);
    }
  };

  if (!quiz) return <div className="loading-card card">Loading quiz...</div>;

  return (
    <div className="quiz-results-page card">
      <div className="page-header">
        <div>
          <h2>{quiz.title}</h2>
          <p>Answer the quiz questions below.</p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {result ? (
        <div className="results-card card">
          <h3>Results</h3>
          <p>Score: {result.score} / {result.total}</p>
          <p>Percentage: {result.percentage}%</p>
          <div className="result-list">
            {result.results.map((item, index) => (
              <div key={index} className={`result-item card ${item.isCorrect ? 'correct' : 'incorrect'}`}>
                <h4>{item.question}</h4>
                <p><strong>Your answer:</strong> {item.yourAnswer || 'Not answered'}</p>
                <p><strong>Correct answer:</strong> {item.correctAnswer}</p>
                <p>{item.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="quiz-form">
          {quiz.questions.map((question, index) => (
            <div key={index} className="quiz-question card">
              <h4>{index + 1}. {question.question}</h4>
              <div className="options-list">
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex} className="option-item">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      checked={answers[index] === optionIndex}
                      onChange={() => handleChange(index, optionIndex)}
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button className="btn btn-primary" disabled={loading} onClick={handleSubmit}>
            {loading ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizResults;

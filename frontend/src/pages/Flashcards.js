import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getFlashcards,
  generateFlashcards,
  reviewFlashcard,
  deleteFlashcard,
  getNotes
} from '../utils/api';

const Flashcards = () => {
  const [notes, setNotes] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [selectedNote, setSelectedNote] = useState('');
  const [generateCount, setGenerateCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(null);
  const [expanded, setExpanded] = useState({});

  const fetchFlashcards = async () => {
    try {
      const res = await getFlashcards();
      setFlashcards(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Unable to load flashcards');
    }
  };

  const fetchNotes = async () => {
    try {
      const res = await getNotes();
      setNotes(res.data.notes);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFlashcards();
    fetchNotes();
  }, []);

  const handleGenerate = async () => {
    if (!selectedNote) {
      return toast.error('Please choose a note to generate flashcards from');
    }
    setLoading(true);
    try {
      const res = await generateFlashcards(selectedNote, { generateCount });
      setFlashcards(res.data);
      toast.success('Flashcards generated successfully');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to generate flashcards');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id, correct) => {
    setReviewLoading(id);
    try {
      const res = await reviewFlashcard(id, { correct });
      setFlashcards((prev) => prev.map((card) => (card._id === id ? res.data : card)));
      toast.success(correct ? 'Marked correct' : 'Marked incorrect');
    } catch (err) {
      console.error(err);
      toast.error('Unable to update card');
    } finally {
      setReviewLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this flashcard?')) return;
    try {
      await deleteFlashcard(id);
      setFlashcards((prev) => prev.filter((card) => card._id !== id));
      toast.success('Flashcard deleted');
    } catch (err) {
      console.error(err);
      toast.error('Unable to delete flashcard');
    }
  };

  return (
    <div className="flashcards-page">
      <div className="page-header">
        <div>
          <h2>Flashcards</h2>
          <p>Create, review, and track your flashcard study sessions.</p>
        </div>
      </div>

      <div className="card form-card">
        <h3>Generate Flashcards from Note</h3>
        <div className="form-grid">
          <select className="form-input" value={selectedNote} onChange={(e) => setSelectedNote(e.target.value)}>
            <option value="">Choose a note</option>
            {notes.map((note) => (
              <option key={note._id} value={note._id}>{note.title}</option>
            ))}
          </select>
          <input
            className="form-input"
            type="number"
            min="1"
            max="20"
            value={generateCount}
            onChange={(e) => setGenerateCount(Number(e.target.value))}
            placeholder="Number of flashcards"
          />
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Flashcards'}
          </button>
        </div>
      </div>

      {flashcards.length === 0 ? (
        <div className="empty-card card">No flashcards yet. Generate some from a note to get started.</div>
      ) : (
        <div className="flashcards-grid">
          {flashcards.map((card) => (
            <div key={card._id} className="flashcard-card card">
              <div className="card-header">
                <h4>{card.question}</h4>
                <button className="btn btn-secondary btn-sm" onClick={() => setExpanded((prev) => ({ ...prev, [card._id]: !prev[card._id] }))}>
                  {expanded[card._id] ? 'Hide Answer' : 'Show Answer'}
                </button>
              </div>
              {expanded[card._id] && <p className="flashcard-answer">{card.answer}</p>}
              <div className="flashcard-actions">
                <button className="btn btn-success btn-sm" disabled={reviewLoading === card._id} onClick={() => handleReview(card._id, true)}>
                  Correct
                </button>
                <button className="btn btn-secondary btn-sm" disabled={reviewLoading === card._id} onClick={() => handleReview(card._id, false)}>
                  Incorrect
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(card._id)}>Delete</button>
              </div>
              <div className="flashcard-meta">
                <span>Next review: {new Date(card.nextReview).toLocaleDateString()}</span>
                <span>Mastery: {card.mastery}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Flashcards;

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNotes, deleteNote, getSubjects } from '../utils/api';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('All');
  const [search, setSearch] = useState('');
  const [subjects, setSubjects] = useState(['All']);
  const [error, setError] = useState('');

  const fetchNotes = async (retryCount = 0) => {
    setLoading(true);
    setError('');
    try {
      const res = await getNotes({ subject, search });
      setNotes(res.data.notes || []);
    } catch (err) {
      if (err.response?.status === 429 && retryCount < 3) {
        const delay = (retryCount + 1) * 500;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchNotes(retryCount + 1);
      }
      const message = err.response?.data?.message || err.message || 'Unable to load notes';
      setError(message);
      setNotes([]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await getSubjects();
      setSubjects(['All', ...res.data.subjects]);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [subject]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    await deleteNote(id);
    await fetchNotes();
  };

  return (
    <div className="notes-page">
      <div className="page-header">
        <div>
          <h2>Your Notes</h2>
          <p>Browse, filter, and manage your study material.</p>
        </div>
        <Link to="/notes/create" className="btn btn-primary">New Note</Link>
      </div>

      <div className="filters card">
        <input
          className="form-input"
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchNotes()}
        />
        <select className="form-input" value={subject} onChange={(e) => setSubject(e.target.value)}>
          {subjects.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
        </select>
        <button className="btn btn-secondary" type="button" onClick={fetchNotes}>Filter</button>
      </div>

      {error && (
        <div className="error-card card">{error}</div>
      )}

      {loading ? (
        <div className="loading-card card">Loading notes...</div>
      ) : notes.length === 0 ? (
        <div className="empty-card card">No notes found. Create your first note.</div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <div key={note._id} className="note-card card">
              <h3>{note.title}</h3>
              <p>{note.subject}</p>
              <div className="note-actions">
                <Link to={`/notes/${note._id}`} className="btn btn-secondary btn-sm">View</Link>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(note._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notes;

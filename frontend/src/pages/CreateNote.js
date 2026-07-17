import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createNote, uploadNote } from '../utils/api';

const CreateNote = () => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('General');
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('subject', subject);
        await uploadNote(formData);
      } else {
        await createNote({ title, subject, content });
      }
      navigate('/notes');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create note');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page card">
      <h2>Create Note</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-input" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Subject</label>
          <input className="form-input" type="text" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Content</label>
          <textarea className="form-textarea" value={content} onChange={(e) => setContent(e.target.value)} rows={8} placeholder="Write or paste your notes here" />
        </div>
        <div className="form-group">
          <label className="form-label">Upload File (optional)</label>
          <input className="form-input" type="file" accept=".pdf,.docx,.txt" onChange={(e) => setFile(e.target.files[0] || null)} />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Note'}</button>
      </form>
    </div>
  );
};

export default CreateNote;

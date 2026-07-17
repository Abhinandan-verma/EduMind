import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getNote, shareNote, exportNote, summarizeNote, askQuestion, explainConcept } from '../utils/api';
import toast from 'react-hot-toast';

const NoteDetail = () => {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shareEmail, setShareEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [qaAnswer, setQaAnswer] = useState('');
  const [concept, setConcept] = useState('');
  const [explanation, setExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const fetchNote = async () => {
    try {
      const res = await getNote(id);
      setNote(res.data.note);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load note');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!shareEmail) return toast.error('Enter an email address to share with');
    try {
      await shareNote(id, { email: shareEmail });
      toast.success('Note shared successfully');
      setShareEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to share note');
    }
  };

  const handleExport = async () => {
    try {
      const res = await exportNote(id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${note.title.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to export note');
    }
  };

  const handleSummarize = async () => {
    setAiLoading(true);
    try {
      const res = await summarizeNote(id);
      setNote((prev) => ({ ...prev, summary: res.data.summary, keyPoints: res.data.keyPoints }));
      toast.success('Summary generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Summarization failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAsk = async () => {
    if (!question) return toast.error('Ask a question first');
    setAiLoading(true);
    try {
      const res = await askQuestion(id, { question });
      setQaAnswer(res.data.answer);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Question failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleExplain = async () => {
    if (!concept) return toast.error('Enter a concept to explain');
    setAiLoading(true);
    try {
      const res = await explainConcept({ concept, noteId: id });
      setExplanation(res.data.explanation);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Explanation failed');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => { fetchNote(); }, [id]);

  if (loading) return <div className="loading-card card">Loading note...</div>;
  if (error) return <div className="error-card card">{error}</div>;
  if (!note) return null;

  return (
    <div className="note-detail-page card">
      <div className="page-header">
        <div>
          <h2>{note.title}</h2>
          <p>{note.subject}</p>
        </div>
        <Link to={`/quiz/${note._id}`} className="btn btn-primary">Generate Quiz</Link>
      </div>

      <div className="note-meta">
        <span>Type: {note.fileType}</span>
        <span>Words: {note.wordCount || 'N/A'}</span>
      </div>
      <div className="note-actions-row">
        <button className="btn btn-secondary btn-sm" onClick={handleSummarize} disabled={aiLoading}>
          {aiLoading ? 'Summarizing...' : 'Summarize Note'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={handleExport}>Export PDF</button>
      </div>
      <div className="note-content card">
        <h3>Content</h3>
        <p>{note.content}</p>
      </div>
      {note.summary && (
        <div className="note-summary card">
          <h3>Summary</h3>
          <p>{note.summary}</p>
          {note.keyPoints?.length > 0 && (
            <ul>
              {note.keyPoints.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
          )}
        </div>
      )}

      <div className="qa-section card">
        <h3>Study Assistant</h3>
        <div className="form-group">
          <label className="form-label">Ask a question about this note</label>
          <textarea className="form-textarea" value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} placeholder="Type your question here" />
          <button className="btn btn-primary" onClick={handleAsk} disabled={aiLoading}>Ask Question</button>
        </div>
        {qaAnswer && (
          <div className="answer-card card">
            <h4>Answer</h4>
            <p>{qaAnswer}</p>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Explain a concept</label>
          <input className="form-input" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Enter concept to explain" />
          <button className="btn btn-primary" onClick={handleExplain} disabled={aiLoading}>Explain Concept</button>
        </div>
        {explanation && (
          <div className="answer-card card">
            <h4>Explanation</h4>
            <p>{explanation}</p>
          </div>
        )}
      </div>

      <div className="share-section card">
        <h3>Share this note</h3>
        <div className="form-group">
          <input
            className="form-input"
            type="email"
            value={shareEmail}
            onChange={(e) => setShareEmail(e.target.value)}
            placeholder="Email address"
          />
          <button className="btn btn-secondary" onClick={handleShare}>Share Note</button>
        </div>
      </div>
    </div>
  );
};

export default NoteDetail;

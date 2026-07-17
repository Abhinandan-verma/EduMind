import React, { useEffect, useState } from 'react';
import { getStudyPlans, createStudyPlan, updateStudyPlan, deleteStudyPlan, getNotes } from '../utils/api';
import toast from 'react-hot-toast';

const StudyPlanner = () => {
  const [notes, setNotes] = useState([]);
  const [plans, setPlans] = useState([]);
  const [title, setTitle] = useState('My Study Plan');
  const [itemTopic, setItemTopic] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemDueDate, setItemDueDate] = useState('');
  const [noteRef, setNoteRef] = useState('');

  const loadPlans = async () => {
    try {
      const res = await getStudyPlans();
      setPlans(res.data.plans || res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Unable to load study plans');
    }
  };

  const loadNotes = async () => {
    try {
      const res = await getNotes();
      setNotes(res.data.notes);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPlans();
    loadNotes();
  }, []);

  const handleAddItem = async () => {
    if (!itemTopic) return toast.error('Add a topic title first');

    const nextPlan = {
      title,
      items: [{
        topic: itemTopic,
        description: itemDescription,
        dueDate: itemDueDate ? new Date(itemDueDate) : null,
        completed: false
      }],
      notes: noteRef ? [noteRef] : []
    };

    try {
      await createStudyPlan(nextPlan);
      setItemTopic('');
      setItemDescription('');
      setItemDueDate('');
      setNoteRef('');
      toast.success('Study plan created');
      loadPlans();
    } catch (err) {
      console.error(err);
      toast.error('Failed to create plan');
    }
  };

  const handleToggleItem = async (planId, index) => {
    const plan = plans.find((plan) => plan._id === planId);
    const items = (plan?.items || []).map((item, idx) => idx === index ? { ...item, completed: !item.completed } : item);
    try {
      await updateStudyPlan(planId, { items });
      loadPlans();
    } catch (err) {
      console.error(err);
      toast.error('Unable to update item');
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm('Delete this study plan?')) return;
    try {
      await deleteStudyPlan(planId);
      toast.success('Study plan removed');
      loadPlans();
    } catch (err) {
      console.error(err);
      toast.error('Unable to delete plan');
    }
  };

  return (
    <div className="study-planner-page">
      <div className="page-header">
        <div>
          <h2>Study Planner</h2>
          <p>Plan your study sessions, assign notes, and keep track of progress.</p>
        </div>
      </div>

      <div className="planner-card card">
        <h3>Create Study Plan</h3>
        <div className="form-grid">
          <input className="form-input" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Plan title" />
          <input className="form-input" type="text" value={itemTopic} onChange={(e) => setItemTopic(e.target.value)} placeholder="Task topic" />
          <textarea className="form-textarea" value={itemDescription} onChange={(e) => setItemDescription(e.target.value)} placeholder="Task description" rows={3} />
          <input className="form-input" type="date" value={itemDueDate} onChange={(e) => setItemDueDate(e.target.value)} />
          <select className="form-input" value={noteRef} onChange={(e) => setNoteRef(e.target.value)}>
            <option value="">Attach note (optional)</option>
            {notes.map((note) => (
              <option key={note._id} value={note._id}>{note.title}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={handleAddItem}>Save Plan</button>
        </div>
      </div>

      <div className="plans-grid">
        {plans.length === 0 ? (
          <div className="empty-card card">No study plans yet. Create one to organize your learning.</div>
        ) : plans.map((plan) => (
          <div key={plan._id} className="plan-card card">
            <div className="plan-header">
              <h3>{plan.title}</h3>
              <button className="btn btn-danger btn-sm" onClick={() => handleDeletePlan(plan._id)}>Delete Plan</button>
            </div>
            <p>Status: {plan.status || 'active'}</p>
            {(plan.items || []).map((item, idx) => (
              <div key={idx} className={`plan-item ${item.completed ? 'completed' : ''}`}>
                <label>
                  <input type="checkbox" checked={item.completed || false} onChange={() => handleToggleItem(plan._id, idx)} />
                  <strong>{item.topic}</strong>
                </label>
                <p>{item.description}</p>
                {item.dueDate && <span>Due: {new Date(item.dueDate).toLocaleDateString()}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudyPlanner;

import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api'
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('edumind_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('edumind_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

export const getNotes = (params) => API.get('/notes', { params });
export const getNote = (id) => API.get(`/notes/${id}`);
export const createNote = (data) => API.post('/notes', data);
export const uploadNote = (formData) => API.post('/notes/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateNote = (id, data) => API.put(`/notes/${id}`, data);
export const deleteNote = (id) => API.delete(`/notes/${id}`);
export const getSubjects = () => API.get('/notes/subjects');

export const summarizeNote = (noteId) => API.post(`/ai/summarize/${noteId}`);
export const askQuestion = (noteId, data) => API.post(`/ai/ask/${noteId}`, data);
export const explainConcept = (data) => API.post('/ai/explain', data);

export const getFlashcards = () => API.get('/flashcards');
export const generateFlashcards = (noteId, data) => API.post(`/flashcards`, { noteId, ...data });
export const reviewFlashcard = (id, data) => API.put(`/flashcards/${id}/review`, data);
export const deleteFlashcard = (id) => API.delete(`/flashcards/${id}`);

export const getStudyPlans = () => API.get('/planner');
export const createStudyPlan = (data) => API.post('/planner', data);
export const updateStudyPlan = (id, data) => API.put(`/planner/${id}`, data);
export const deleteStudyPlan = (id) => API.delete(`/planner/${id}`);

export const getProgress = () => API.get('/progress');
export const updateProgress = (data) => API.put('/progress', data);

export const shareNote = (id, data) => API.post(`/notes/${id}/share`, data);
export const exportNote = (id) => API.get(`/notes/${id}/export`, { responseType: 'blob' });

export const generateQuiz = (noteId, data) => API.post(`/quiz/generate/${noteId}`, data);
export const getQuiz = (id) => API.get(`/quiz/${id}`);
export const getQuizzesByNote = (noteId) => API.get(`/quiz/note/${noteId}`);
export const getAllQuizzes = () => API.get('/quiz');
export const submitQuiz = (id, data) => API.post(`/quiz/${id}/submit`, data);

export default API;

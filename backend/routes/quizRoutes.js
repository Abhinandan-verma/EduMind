const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateQuiz, getQuizzesByNote, getQuiz, submitQuiz, getAllQuizzes } = require('../controllers/quizController');

router.get('/', protect, getAllQuizzes);
router.post('/generate/:noteId', protect, generateQuiz);
router.get('/note/:noteId', protect, getQuizzesByNote);
router.get('/:id', protect, getQuiz);
router.post('/:id/submit', protect, submitQuiz);

module.exports = router;

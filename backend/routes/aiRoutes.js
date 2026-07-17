const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { summarizeNote, askQuestion, explainConcept } = require('../controllers/aiController');

router.post('/summarize/:noteId', protect, summarizeNote);
router.post('/ask/:noteId', protect, askQuestion);
router.post('/explain', protect, explainConcept);

module.exports = router;

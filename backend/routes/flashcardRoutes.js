const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createFlashcards,
  getFlashcards,
  reviewFlashcard,
  deleteFlashcard
} = require('../controllers/flashcardController');


router.use(protect);
router.post('/', createFlashcards);
router.get('/', getFlashcards);
router.put('/:id/review', reviewFlashcard);
router.delete('/:id', deleteFlashcard);

module.exports = router;

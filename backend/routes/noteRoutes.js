const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const {
  getNotes, getNote, createNote, uploadNote,
  updateNote, deleteNote, getSubjects,
  shareNote, exportNotePDF
} = require('../controllers/noteController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'file-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, TXT, DOCX allowed.'), false);
    }
  }
});

router.get('/subjects', protect, getSubjects);
router.get('/', protect, getNotes);
router.post('/', protect, createNote);
router.post('/upload', protect, upload.single('file'), uploadNote);
router.post('/:id/share', protect, shareNote);
router.get('/:id/export', protect, exportNotePDF);
router.get('/:id', protect, getNote);
router.put('/:id', protect, updateNote);
router.delete('/:id', protect, deleteNote);

module.exports = router;

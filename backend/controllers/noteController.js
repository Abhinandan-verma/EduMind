const Note = require('../models/Note');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');

// @desc    Get all notes for user
// @route   GET /api/notes
const getNotes = async (req, res) => {
  try {
    const { subject, search, sort = '-createdAt' } = req.query;
    const query = {
      $or: [
        { user: req.user._id },
        { sharedWith: req.user._id }
      ]
    };

    if (subject && subject !== 'All') query.subject = subject;
    if (search) {
      query.$and = [{
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ]
      }];
    }

    const notes = await Note.find(query).sort(sort).select('-content');
    res.json({ success: true, count: notes.length, notes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      $or: [
        { user: req.user._id },
        { sharedWith: req.user._id }
      ]
    });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create note manually
// @route   POST /api/notes
const createNote = async (req, res) => {
  try {
    const { title, content, subject, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const note = await Note.create({
      user: req.user._id,
      title,
      content,
      subject: subject || 'General',
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      fileType: 'manual'
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalNotes: 1 } });

    res.status(201).json({ success: true, message: 'Note created successfully!', note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload file and create note
// @route   POST /api/notes/upload
const uploadNote = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { subject, title } = req.body;
    const file = req.file;
    let content = '';
    let fileType = 'text';

    if (file.mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(file.path);
      const pdfData = await pdfParse(dataBuffer);
      content = pdfData.text;
      fileType = 'pdf';
    } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: file.path });
      content = result.value;
      fileType = 'docx';
    } else if (file.mimetype === 'text/plain') {
      content = fs.readFileSync(file.path, 'utf8');
      fileType = 'text';
    } else {
      fs.unlinkSync(file.path);
      return res.status(400).json({ success: false, message: 'Unsupported file type. Upload PDF, DOCX, or TXT.' });
    }

    // Cleanup uploaded file
    fs.unlinkSync(file.path);

    if (!content || content.trim().length < 50) {
      return res.status(400).json({ success: false, message: 'File content is too short or could not be extracted.' });
    }

    const noteTitle = title || file.originalname.replace(/\.[^/.]+$/, '');

    const note = await Note.create({
      user: req.user._id,
      title: noteTitle,
      content: content.trim(),
      subject: subject || 'General',
      fileType,
      originalFileName: file.originalname
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalNotes: 1 } });

    res.status(201).json({ success: true, message: 'File uploaded and note created!', note });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update note
// @route   PUT /api/notes/:id
const updateNote = async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, message: 'Note updated!', note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalNotes: -1 } });
    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all unique subjects
// @route   GET /api/notes/subjects
const getSubjects = async (req, res) => {
  try {
    const subjects = await Note.distinct('subject', { user: req.user._id });
    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Share note with another user by email
// @route   POST /api/notes/:id/share
const shareNote = async (req, res) => {
  try {
    const { email } = req.body;
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    const targetUser = await User.findOne({ email });
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });
    if (targetUser._id.equals(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot share with yourself' });
    }

    if (!note.sharedWith.some((id) => id.equals(targetUser._id))) {
      note.sharedWith.push(targetUser._id);
      await note.save();
    }

    res.json({ success: true, message: 'Note shared successfully!', sharedWith: note.sharedWith });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Export note as PDF
// @route   GET /api/notes/:id/export
const exportNotePDF = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      $or: [
        { user: req.user._id },
        { sharedWith: req.user._id }
      ]
    });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => {
      const pdf = Buffer.concat(chunks);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${note.title.replace(/\s+/g, '_')}.pdf"`);
      res.send(pdf);
    });

    doc.fontSize(24).text(note.title, { underline: true });
    doc.moveDown();
    doc.fontSize(12).fillColor('gray').text(`Subject: ${note.subject}`);
    doc.moveDown();
    doc.fontSize(14).fillColor('black').text(note.content || 'No content available');
    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getNotes, getNote, createNote, uploadNote, updateNote, deleteNote, getSubjects, shareNote, exportNotePDF };
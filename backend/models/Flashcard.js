const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true
  },
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    default: 'General'
  },
  nextReview: {
    type: Date,
    default: () => new Date()
  },
  intervalDays: {
    type: Number,
    default: 1
  },
  mastery: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }]
}, { timestamps: true });

module.exports = mongoose.model('Flashcard', flashcardSchema);

const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required']
  },
  subject: {
    type: String,
    default: 'General',
    trim: true
  },
  fileType: {
    type: String,
    enum: ['text', 'pdf', 'docx', 'manual'],
    default: 'manual'
  },
  originalFileName: {
    type: String,
    default: ''
  },
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  summary: {
    type: String,
    default: ''
  },
  keyPoints: [{
    type: String
  }],
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  wordCount: {
    type: Number,
    default: 0
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

noteSchema.pre('save', function(next) {
  if (this.content) {
    this.wordCount = this.content.split(/\s+/).filter(Boolean).length;
  }
  next();
});

noteSchema.index({ user: 1, createdAt: -1 });
noteSchema.index({ user: 1, subject: 1 });

module.exports = mongoose.model('Note', noteSchema);
const OpenAI = require("openai");
const Quiz = require("../models/Quiz");
const Note = require("../models/Note");
const User = require("../models/User");
const Progress = require("../models/Progress");

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "EduMind AI",
  },
});

const MODEL = "google/gemma-3-27b-it";

// @desc    Generate quiz from note
// @route   POST /api/quiz/generate/:noteId
const generateQuiz = async (req, res) => {
  try {
    const { difficulty = 'medium', numQuestions = 5 } = req.body;

    const note = await Note.findOne({ _id: req.params.noteId, user: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    const contentSnippet = note.content.substring(0, 6000);

   const prompt = `
Generate exactly ${numQuestions} multiple-choice quiz questions.

Difficulty: ${difficulty}

Subject: ${note.subject}

Title: ${note.title}

Content:
${contentSnippet}

Return ONLY valid JSON.
Do NOT use markdown.
Do NOT use \`\`\`.
Do NOT add explanations outside JSON.

Format:

{
  "questions": [
    {
      "question": "...",
      "options": [
        "...",
        "...",
        "...",
        "..."
      ],
      "correctAnswer": 0,
      "explanation": "..."
    }
  ]
}
`;

const completion = await client.chat.completions.create({
  model: MODEL,
  max_tokens: 1800,
  temperature: 0.3,
  messages: [
    {
      role: "user",
      content: prompt,
    },
  ],
});

    const responseText = completion.choices[0].message.content;
    let parsed;
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
    } catch {
      return res.status(500).json({ success: false, message: 'Failed to parse AI response. Try again.' });
    }

    if (!parsed.questions || !Array.isArray(parsed.questions)) {
      return res.status(500).json({ success: false, message: 'Invalid quiz format from AI.' });
    }

    const quiz = await Quiz.create({
      user: req.user._id,
      note: note._id,
      title: `Quiz: ${note.title}`,
      questions: parsed.questions,
      difficulty
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalQuizzes: 1 } });

    res.status(201).json({ success: true, message: 'Quiz generated!', quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get quizzes for a note
// @route   GET /api/quiz/note/:noteId
const getQuizzesByNote = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      note: req.params.noteId,
      user: req.user._id
    }).sort('-createdAt').select('-questions');
    res.json({ success: true, quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single quiz
// @route   GET /api/quiz/:id
const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit quiz attempt
// @route   POST /api/quiz/:id/submit
const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    console.log("===== SUBMIT QUIZ =====");
console.log("Quiz ID:", req.params.id);
console.log("User:", req.user._id);
console.log("Answers:", answers);
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) score++;
      return {
        question: q.question,
        yourAnswer: q.options[answers[i]],
        correctAnswer: q.options[q.correctAnswer],
        isCorrect,
        explanation: q.explanation
      };
    });

    const attempt = { score, totalQuestions: quiz.questions.length, answers };
    quiz.attempts.push(attempt);
    if (score > quiz.bestScore) quiz.bestScore = score;
    await quiz.save();

    const progress = await Progress.findOne({ user: req.user._id }) || new Progress({ user: req.user._id });
    progress.quizzesTaken += 1;
    progress.correctAnswers += score;
    progress.points += Math.max(10, score * 5);
    progress.lastActivity = new Date();
    await progress.save();
    console.log("Progress Updated");
console.log(progress);

    res.json({
      success: true,
      score,
      total: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
      results
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all user quizzes
// @route   GET /api/quiz
const getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ user: req.user._id })
      .populate('note', 'title subject')
      .sort('-createdAt')
      .select('-questions');
    res.json({ success: true, quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { generateQuiz, getQuizzesByNote, getQuiz, submitQuiz, getAllQuizzes };

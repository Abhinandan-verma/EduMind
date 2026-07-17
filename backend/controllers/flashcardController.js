const Flashcard = require("../models/Flashcard");
const Note = require("../models/Note");
const Progress = require("../models/Progress");
const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "EduMind AI",
  },
});

exports.createFlashcards = async (req, res) => {
  try {
    const { noteId, flashcards, generateCount = 5 } = req.body;

    const note = await Note.findById(noteId);

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    let cardDocs = [];

    if (flashcards && flashcards.length > 0) {
      cardDocs = flashcards.map((card) => ({
        ...card,
        user: req.user.id,
        note: noteId,
        subject: note.subject || "General",
      }));
    } else {
      const contentSnippet = note.content.substring(0, 6000);

      const prompt = `
Create exactly ${generateCount} study flashcards.

Return ONLY valid JSON.

Do NOT use markdown.
Do NOT use backticks.
Do NOT write anything except JSON.

Format:

{
  "flashcards":[
    {
      "question":"...",
      "answer":"..."
    }
  ]
}

Title:
${note.title}

Subject:
${note.subject}

Content:
${contentSnippet}
`;

      const completion = await client.chat.completions.create({
        model: "google/gemma-3-27b-it",
        temperature: 0.3,
        max_tokens: 1500,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

      const responseText =
        completion.choices[0].message.content.trim();

      let parsed;

      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);

        parsed = JSON.parse(
          jsonMatch ? jsonMatch[0] : responseText
        );
      } catch (err) {
        console.error("Parse Error:");
        console.error(responseText);

        return res.status(500).json({
          message: "Failed to parse AI response.",
        });
      }

      if (
        !parsed.flashcards ||
        !Array.isArray(parsed.flashcards)
      ) {
        return res.status(500).json({
          message: "AI returned invalid flashcards.",
        });
      }

      cardDocs = parsed.flashcards.map((card) => ({
        user: req.user.id,
        note: noteId,
        question: card.question,
        answer: card.answer,
        subject: note.subject || "General",
      }));
    }

    const created = await Flashcard.insertMany(cardDocs);

    return res.status(201).json(created);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message,
    });
  }
};



// @desc    Get all flashcards
// @route   GET /api/flashcards
exports.getFlashcards = async (req, res) => {
  try {
    const flashcards = await Flashcard.find({
      user: req.user.id,
    }).sort({ nextReview: 1 });

    res.json(flashcards);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to load flashcards",
    });
  }
};

// @desc    Review flashcard
// @route   PUT /api/flashcards/:id/review
exports.reviewFlashcard = async (req, res) => {
  try {
    const { id } = req.params;
    const { correct } = req.body;

    const card = await Flashcard.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!card) {
      return res.status(404).json({
        message: "Flashcard not found",
      });
    }

    card.mastery = Math.min(
      100,
      card.mastery + (correct ? 10 : -5)
    );

    card.intervalDays = Math.max(
      1,
      card.intervalDays + (correct ? 1 : 0)
    );

    card.nextReview = new Date(
      Date.now() + card.intervalDays * 24 * 60 * 60 * 1000
    );

    await card.save();

    let progress = await Progress.findOne({
      user: req.user.id,
    });

    if (!progress) {
      progress = new Progress({
        user: req.user.id,
      });
    }

    progress.flashcardsReviewed += 1;
    progress.points += correct ? 5 : 1;
    progress.lastActivity = new Date();

    await progress.save();

    res.json(card);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to update flashcard",
    });
  }
};

// @desc    Delete flashcard
// @route   DELETE /api/flashcards/:id
exports.deleteFlashcard = async (req, res) => {
  try {
    const card = await Flashcard.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!card) {
      return res.status(404).json({
        message: "Flashcard not found",
      });
    }

    res.json({
      message: "Flashcard deleted",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to delete flashcard",
    });
  }
};
const OpenAI = require("openai");
const Note = require("../models/Note");

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "EduMind AI",
  },
});

const MODEL = "google/gemma-3-27b-it";

// @desc    Summarize a note
// @route   POST /api/ai/summarize/:noteId
const summarizeNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.noteId, user: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    const contentSnippet = note.content.substring(0, 8000);

    const completion = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 1024,
       temperature: 0.3,
      messages: [{
        role: 'user',
        content: `You are an expert study assistant. Analyze the following study material and provide:
1. A concise summary (3-4 paragraphs)
2. 5-7 key bullet points the student must remember

Study Material Title: ${note.title}
Subject: ${note.subject}

Content:
${contentSnippet}

Respond in this JSON format (no markdown, no backticks, raw JSON only):
{
  "summary": "your detailed summary here",
  "keyPoints": ["point 1", "point 2", "point 3"]
}`
      }]
    });

    const responseText = completion.choices[0].message.content;
    let parsed;
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
    } catch {
      parsed = { summary: responseText, keyPoints: [] };
    }

    note.summary = parsed.summary;
    note.keyPoints = parsed.keyPoints || [];
    await note.save();

    res.json({ success: true, summary: parsed.summary, keyPoints: parsed.keyPoints || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Ask question about a note
// @route   POST /api/ai/ask/:noteId
const askQuestion = async (req, res) => {
  try {
    const { question, chatHistory = [] } = req.body;

    if (!question) {
      return res.status(400).json({ success: false, message: 'Question is required' });
    }

    const note = await Note.findOne({ _id: req.params.noteId, user: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    const contentSnippet = note.content.substring(0, 6000);

    const systemPrompt = `You are EduMind AI, an intelligent study assistant. You help students understand their study material.

The student has uploaded study material:
Title: ${note.title}
Subject: ${note.subject}

Content:
${contentSnippet}

Answer questions based ONLY on this material. If information is not in the material, say so clearly. Keep answers concise, clear, and educational. Use examples when helpful.`;

    const messages = [{ role: 'system', content: systemPrompt }];
    chatHistory.slice(-6).forEach(msg => {
      messages.push({ role: msg.role, content: msg.content });
    });
    messages.push({ role: 'user', content: question });

    const completion = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 1024,
      temperature: 0.3,
      messages
    });

    res.json({ success: true, answer: completion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Explain a concept
// @route   POST /api/ai/explain
const explainConcept = async (req, res) => {
  try {
    const { concept, noteId } = req.body;

    if (!concept) {
      return res.status(400).json({ success: false, message: 'Concept is required' });
    }

    let context = '';
    if (noteId) {
      const note = await Note.findOne({ _id: noteId, user: req.user._id });
      if (note) context = `Context from student's notes (${note.subject}): ${note.content.substring(0, 3000)}`;
    }

    const completion = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 1024,
      temperature: 0.3,
      messages: [{
        role: 'user',
        content: `Explain the concept "${concept}" in simple terms that a student can understand.
${context ? `Use this context from their notes: ${context}` : ''}
Include:
- Simple definition
- Real-world example
- Why it matters for studying this subject`
      }]
    });

    res.json({ success: true, explanation: completion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { summarizeNote, askQuestion, explainConcept };

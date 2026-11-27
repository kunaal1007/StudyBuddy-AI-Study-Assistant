const Note = require('../models/Note');
const AIRequest = require('../models/AIRequest');

exports.createNote = async (req, res, next) => {
  try {
    const note = await Note.create({
      user: req.user.id,
      title: req.body.title,
      content: req.body.content
    });
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
};

exports.getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    next(error);
  }
};

exports.updateNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!note) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json(note);
  } catch (error) {
    next(error);
  }
};

exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!note) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ message: 'Note deleted' });
  } catch (error) {
    next(error);
  }
};

exports.generateAI = async (req, res, next) => {
  try {
    const { noteId, requestType } = req.body;
    const note = await Note.findOne({ _id: noteId, user: req.user.id });
    if (!note) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      return next(err);
    }

    const prompt = requestType === 'summary'
      ? `Summarize these study notes clearly in bullet points:\n\n${note.content}`
      : `Generate 5 practice exam questions with short answers from these notes:\n\n${note.content}`;

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const err = new Error('AI Service failed to respond');
      err.statusCode = 502;
      return next(err);
    }

    const data = await response.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';

    const savedRequest = await AIRequest.create({
      user: req.user.id,
      note: note._id,
      requestType,
      aiResponse: aiText
    });

    res.status(201).json(savedRequest);
  } catch (error) {
    next(error);
  }
};

exports.getAIHistory = async (req, res, next) => {
  try {
    const history = await AIRequest.find({ user: req.user.id })
      .populate('note', 'title')
      .sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    next(error);
  }
};

exports.getAdminStats = async (req, res, next) => {
  try {
    const stats = await AIRequest.aggregate([
      {
        $group: {
          _id: {
            user: '$user',
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
          },
          totalRequests: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id.user',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      {
        $project: {
          _id: 0,
          date: '$_id.date',
          userName: '$userDetails.name',
          userEmail: '$userDetails.email',
          totalRequests: 1
        }
      },
      { $sort: { date: -1 } }
    ]);
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

const Note = require("../model/Note");
const AIRequest = require("../model/AIRequest");

const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const note = await Note.create({
      user: req.user.id,
      title,
      content
    });
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
};

const getMyNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    next(err);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const updated = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!updated) {
      const err = new Error("Note not found");
      err.statusCode = 404;
      return next(err);
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    const deleted = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    if (!deleted) {
      const err = new Error("Note not found");
      err.statusCode = 404;
      return next(err);
    }
    res.json({ message: "Note deleted" });
  } catch (err) {
    next(err);
  }
};

const generateStudyHelp = async (req, res, next) => {
  try {
    const { noteId, requestType } = req.body;
    const note = await Note.findOne({ _id: noteId, user: req.user.id });
    if (!note) {
      const err = new Error("Note not found");
      err.statusCode = 404;
      return next(err);
    }

    const promptText =
      requestType === "summary"
        ? `Summarize these notes into crisp points:\n\n${note.content}`
        : `Create 5 practice questions with short answers from these notes:\n\n${note.content}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const apiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }]
      })
    });

    if (!apiRes.ok) {
      const err = new Error("External AI API error");
      err.statusCode = 502;
      return next(err);
    }

    const result = await apiRes.json();
    const output =
      result.candidates?.[0]?.content?.parts?.[0]?.text || "No output returned";

    const log = await AIRequest.create({
      user: req.user.id,
      note: note._id,
      requestType,
      aiResponse: output
    });

    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
};

const getRequestHistory = async (req, res, next) => {
  try {
    const logs = await AIRequest.find({ user: req.user.id })
      .populate("note", "title")
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    next(err);
  }
};

const getUsageReport = async (req, res, next) => {
  try {
    const report = await AIRequest.aggregate([
      {
        $group: {
          _id: {
            user: "$user",
            day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
          },
          requestsCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id.user",
          foreignField: "_id",
          as: "userInfo"
        }
      },
      { $unwind: "$userInfo" },
      {
        $project: {
          _id: 0,
          date: "$_id.day",
          name: "$userInfo.name",
          email: "$userInfo.email",
          requestsCount: 1
        }
      },
      { $sort: { date: -1 } }
    ]);

    res.json(report);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createNote,
  getMyNotes,
  updateNote,
  deleteNote,
  generateStudyHelp,
  getRequestHistory,
  getUsageReport
};

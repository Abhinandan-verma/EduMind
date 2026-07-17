const Progress = require('../models/Progress');

exports.getProgress = async (req, res) => {
  try {
    let progress = await Progress.findOne({ user: req.user.id });
    if (!progress) {
      progress = new Progress({ user: req.user.id });
      await progress.save();
    }
    res.json(progress);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to fetch progress' });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const updates = req.body;
    let progress = await Progress.findOne({ user: req.user.id });
    if (!progress) {
      progress = new Progress({ user: req.user.id });
    }
    Object.assign(progress, updates, { lastActivity: new Date() });
    await progress.save();
    res.json(progress);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update progress' });
  }
};

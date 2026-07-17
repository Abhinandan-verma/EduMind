const StudyPlan = require('../models/StudyPlan');

exports.createStudyPlan = async (req, res) => {
  try {
    const plan = new StudyPlan({
      user: req.user.id,
      title: req.body.title || 'Study Plan',
      items: req.body.items || [],
      targetDate: req.body.targetDate,
      notes: req.body.notes || []
    });

    await plan.save();
    res.status(201).json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to create study plan' });
  }
};

exports.getStudyPlans = async (req, res) => {
  try {
    const plans = await StudyPlan.find({ user: req.user.id }).populate('notes');
    res.json(plans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to fetch study plans' });
  }
};

exports.updateStudyPlan = async (req, res) => {
  try {
    const plan = await StudyPlan.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!plan) return res.status(404).json({ message: 'Study plan not found' });
    res.json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update study plan' });
  }
};

exports.deleteStudyPlan = async (req, res) => {
  try {
    const plan = await StudyPlan.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!plan) return res.status(404).json({ message: 'Study plan not found' });
    res.json({ message: 'Study plan deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to delete study plan' });
  }
};

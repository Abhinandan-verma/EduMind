const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createStudyPlan,
  getStudyPlans,
  updateStudyPlan,
  deleteStudyPlan
} = require('../controllers/studyPlanController');

router.use(protect);
router.post('/', createStudyPlan);
router.get('/', getStudyPlans);
router.put('/:id', updateStudyPlan);
router.delete('/:id', deleteStudyPlan);

module.exports = router;

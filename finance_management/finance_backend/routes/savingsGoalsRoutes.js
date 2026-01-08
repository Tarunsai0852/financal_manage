import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  contributeToSavingsGoal
} from '../controllers/savingsGoalsController.js';

const router = express.Router();

router.get('/', authMiddleware, getSavingsGoals);
router.post('/add', authMiddleware, createSavingsGoal);
router.put('/:id', authMiddleware, updateSavingsGoal);
router.delete('/:id', authMiddleware, deleteSavingsGoal);
router.post('/:id/contribute', authMiddleware, contributeToSavingsGoal);

export default router;

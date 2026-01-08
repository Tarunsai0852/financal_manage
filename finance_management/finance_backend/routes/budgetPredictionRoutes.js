
import express from 'express';
import { getBudgetPrediction, trainModel } from '../controllers/budgetPredictionController.js';

const router = express.Router();

// GET route to fetch budget prediction
router.get('/budget-prediction', getBudgetPrediction);

// POST route to update budget prediction (with optional income)
router.post('/budget-prediction', getBudgetPrediction);

// POST route to retrain the model
router.post('/train-model', trainModel);

export default router;
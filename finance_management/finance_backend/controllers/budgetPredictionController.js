import { BudgetPredictor } from '../mlmodels/BudgetPredictor.js';

// Create a single instance that persists between requests
const budgetPredictor = new BudgetPredictor();

// Initialize the model immediately
(async () => {
    try {
        await budgetPredictor.createModel();
      
    } catch (error) {
        console.error('Failed to initialize budget prediction model:', error);
    }
})();

export const getBudgetPrediction = async (req, res) => {
    try {
        // Get income from request query or body or use default
        const income = parseFloat(req.query.income || req.body.income || 7000);
    
        
        // Generate prediction
        const prediction = await budgetPredictor.generateBudgetPrediction(income);
        
        // Add debug information to response
        const debug = {
            receivedIncome: income,
            usedIncome: prediction.income,
            timestamp: new Date().toISOString()
        };
        
        res.json({
            ...prediction,
            debug
        });
    } catch (error) {
        console.error('Budget Prediction Error:', error);
        res.status(500).json({
            error: 'Failed to generate budget prediction',
            details: error.message
        });
    }
};

export const trainModel = async (req, res) => {
    try {
        // Retrain the model
        await budgetPredictor.createModel();
        
        res.json({
            message: 'Model retrained successfully',
            status: 'success'
        });
    } catch (error) {
        console.error('Model Training Error:', error);
        res.status(500).json({
            error: 'Failed to train model',
            details: error.message
        });
    }
};
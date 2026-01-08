// routes/dashboardRoutes.js
import express from "express";
import { 
  getSummary, 
  getMonthlyData, 
  getCategoryBreakdown 
} from "../controllers/dashboardController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Dashboard routes
router.get("/summary", authMiddleware, getSummary);
router.get("/monthly-data", authMiddleware, getMonthlyData);
router.get("/category-breakdown", authMiddleware, getCategoryBreakdown);

export default router;
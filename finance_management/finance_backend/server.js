import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import transactionRoutes from "./routes/transactionRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import authRoutes from "./routes/authRoutes.js"
import dashboardRoutes from "./routes/dashboardRoutes.js";
import savingsGoalsRoutes from './routes/savingsGoalsRoutes.js';
import budgetPredictionRoutes from './routes/budgetPredictionRoutes.js';
import userControllerRoutes from './routes/userControllerRoutes.js';

import { db } from "./config/firebase.js"; // Import Firebase

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(cors());



// Test Firebase Connection
(async () => {
    try {
        await db.collection("test").doc("connectionTest").set({ message: "Firebase connected!" });
        console.log("🔥 Firebase connected successfully!");
    } catch (error) {
        console.error("❌ Firebase connection error:", error);
    }
})();

// Routes

app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use('/api/savings-goals', savingsGoalsRoutes);
app.use('/api/budgetpredictor', budgetPredictionRoutes);
app.use('/api/user', userControllerRoutes);
// Server listening
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

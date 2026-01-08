// authRoutes.js
import express from 'express';
import { register, login, logout } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Register endpoint should NOT use authMiddleware
router.post('/register', register);

// Login and logout should still use authMiddleware
router.post('/login', authMiddleware, login);
router.post('/logout', authMiddleware, logout);

export default router;
import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import userController from '../controllers/userController.js';

const router = Router();

// User profile routes
router.get('/profile', authMiddleware, userController.getProfile);
router.put('/profile', authMiddleware, userController.updateProfile);


export default router;
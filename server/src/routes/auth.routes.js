
import express from 'express';

import {
  register,
  login,
  startGoogleAuth,
  googleCallback,
  completeProfile,
  getMe,
} from '../controllers/auth.controller.js';

import protect from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

// Public authentication routes
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

// Google OAuth routes
router.get('/google', authLimiter, startGoogleAuth);
router.get('/google/callback', googleCallback);

// Protected routes
router.get('/me', protect, getMe);
router.patch('/complete-profile', protect, completeProfile);

export default router;

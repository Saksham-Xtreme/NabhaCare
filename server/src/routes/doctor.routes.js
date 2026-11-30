// Doctor Routes
import express from 'express';
import protect from '../middleware/auth.middleware.js';
import authorizeRoles from '../middleware/role.middleware.js';
import { requireCompleteProfile } from '../middleware/profile.middleware.js';
import {
  getDoctors,
  getDoctorById,
  getMyProfile,
  updateMyProfile,
} from '../controllers/doctor.controller.js';

const router = express.Router();

// Doctor‑only endpoints (must precede /:id)
router.get('/profile/me', protect, requireCompleteProfile, authorizeRoles('DOCTOR'), getMyProfile);
router.patch('/profile', protect, requireCompleteProfile, authorizeRoles('DOCTOR'), updateMyProfile);

// Public endpoints
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

export default router;

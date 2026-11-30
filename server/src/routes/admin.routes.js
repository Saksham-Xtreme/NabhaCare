// Admin Routes
import express from 'express';
import protect from '../middleware/auth.middleware.js';
import authorizeRoles from '../middleware/role.middleware.js';
import { requireCompleteProfile } from '../middleware/profile.middleware.js';
import {
  getPendingDoctors,
  verifyDoctor,
  rejectDoctor,
  updateDoctorAvailability,
  getUsers,
  updateUserStatus,
} from '../controllers/admin.controller.js';

const router = express.Router();

// All admin routes require auth, profile complete, and ADMIN role
router.use(protect, requireCompleteProfile, authorizeRoles('ADMIN'));

// Doctor verification
router.get('/doctors/pending', getPendingDoctors);
router.patch('/doctors/:id/verify', verifyDoctor);
router.patch('/doctors/:id/reject', rejectDoctor);
router.patch('/doctors/:id/status', updateDoctorAvailability);

// User management
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);

export default router;

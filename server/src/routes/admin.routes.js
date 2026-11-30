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
  getAdminStats,
  getAllDoctors,
  getDoctorByIdAdmin,
  getUserByIdAdmin,
  getAdminAppointments,
} from '../controllers/admin.controller.js';

const router = express.Router();

// All admin routes require auth, profile complete, and ADMIN role
router.use(protect, requireCompleteProfile, authorizeRoles('ADMIN'));

// Dashboard stats
router.get('/stats', getAdminStats);

// Doctor verification & management
router.get('/doctors', getAllDoctors);
router.get('/doctors/pending', getPendingDoctors);
router.get('/doctors/:id', getDoctorByIdAdmin);
router.patch('/doctors/:id/verify', verifyDoctor);
router.patch('/doctors/:id/reject', rejectDoctor);
router.patch('/doctors/:id/status', updateDoctorAvailability);

// User management
router.get('/users', getUsers);
router.get('/users/:id', getUserByIdAdmin);
router.patch('/users/:id/status', updateUserStatus);

// Appointment monitoring
router.get('/appointments', getAdminAppointments);

export default router;

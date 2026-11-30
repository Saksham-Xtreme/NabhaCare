// Appointment Routes
import express from 'express';
import protect from '../middleware/auth.middleware.js';
import authorizeRoles from '../middleware/role.middleware.js';
import { requireCompleteProfile } from '../middleware/profile.middleware.js';
import {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
  completeAppointment,
  getBookedSlots,
} from '../controllers/appointment.controller.js';

const router = express.Router();

// Patient routes
router.get('/booked-slots', protect, requireCompleteProfile, getBookedSlots);
router.post('/', protect, requireCompleteProfile, authorizeRoles('PATIENT'), createAppointment);
router.get('/my', protect, requireCompleteProfile, authorizeRoles('PATIENT'), getMyAppointments);
router.patch('/:id/cancel', protect, requireCompleteProfile, authorizeRoles('PATIENT', 'DOCTOR'), cancelAppointment);

// Doctor routes
router.get('/doctor', protect, requireCompleteProfile, authorizeRoles('DOCTOR'), getDoctorAppointments);
router.patch('/:id/status', protect, requireCompleteProfile, authorizeRoles('DOCTOR'), updateAppointmentStatus);
router.patch('/:id/complete', protect, requireCompleteProfile, authorizeRoles('DOCTOR'), completeAppointment);

// Shared route for details (must be after specific routes)
router.get('/:id', protect, requireCompleteProfile, authorizeRoles('PATIENT', 'DOCTOR'), getAppointmentById);

export default router;

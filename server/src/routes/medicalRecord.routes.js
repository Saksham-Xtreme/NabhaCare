import express from 'express';
import protect from '../middleware/auth.middleware.js';
import role from '../middleware/role.middleware.js';
import { requireCompleteProfile } from '../middleware/profile.middleware.js';
import {
  createMedicalRecord,
  getPatientHistory,
  getDoctorMyRecords,
  getDoctorPatientRecords,
  getMedicalRecordById,
} from '../controllers/medicalRecord.controller.js';

const router = express.Router();

// All routes require authentication
router.use(protect);
router.use(requireCompleteProfile);

// Doctor creates a record (must have APPROVED or COMPLETED appointment)
router.post(
  '/',
  role('DOCTOR'),
  createMedicalRecord
);

// Patient fetch own history
router.get(
  '/my',
  role('PATIENT'),
  getPatientHistory
);

// Doctor fetch own authored records
router.get(
  '/doctor/my',
  role('DOCTOR'),
  getDoctorMyRecords
);

// Doctor fetch records for a specific patient
router.get(
  '/patient/:patientId',
  role('DOCTOR'),
  getDoctorPatientRecords
);

// Get a specific record (patient or owning doctor)
router.get(
  '/:id',
  getMedicalRecordById // authorization inside controller
);

export default router;

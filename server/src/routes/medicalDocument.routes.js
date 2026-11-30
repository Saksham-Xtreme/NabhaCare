import express from 'express';
import protect from '../middleware/auth.middleware.js';
import authorizeRoles from '../middleware/role.middleware.js';
import { requireCompleteProfile } from '../middleware/profile.middleware.js';
import { uploadMedicalDocument } from '../middleware/upload.middleware.js';
import {
  uploadDocument,
  getAppointmentDocuments,
  getMyDocuments,
  getDoctorDocuments,
  getDocumentById,
  getDocumentAccessUrl,
} from '../controllers/medicalDocument.controller.js';

const router = express.Router();

// All medical document routes require authentication, complete profile, and PATIENT or DOCTOR role
router.use(protect, requireCompleteProfile, authorizeRoles('PATIENT', 'DOCTOR'));

// Upload a medical document
router.post('/upload', uploadMedicalDocument, uploadDocument);

// Specific retrieval routes before parameterized :id routes
router.get('/my', authorizeRoles('PATIENT'), getMyDocuments);
router.get('/doctor/my', authorizeRoles('DOCTOR'), getDoctorDocuments);
router.get('/appointment/:appointmentId', getAppointmentDocuments);

// Single document access, metadata
router.get('/:id/access', getDocumentAccessUrl);
router.get('/:id', getDocumentById);

export default router;

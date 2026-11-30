import crypto from 'crypto';
import mongoose from 'mongoose';
import cloudinary from '../config/cloudinary.js';
import MedicalDocument from '../models/MedicalDocument.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';

const ALLOWED_APPOINTMENT_STATUSES = ['PENDING', 'APPROVED', 'COMPLETED'];
const ALLOWED_DOCUMENT_TYPES = [
  'PATIENT_ATTACHMENT',
  'PRESCRIPTION',
  'LAB_REPORT',
  'OTHER',
];
const PATIENT_ALLOWED_TYPES = ['PATIENT_ATTACHMENT', 'LAB_REPORT', 'OTHER'];
const DOCTOR_ALLOWED_TYPES = ['PRESCRIPTION', 'LAB_REPORT', 'OTHER'];

const SIGNED_URL_TTL_SECONDS = 300; // 5 minutes

/**
 * Format MedicalDocument safely for API responses (never expose secrets or public URLs).
 */
const formatDocument = (doc) => {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: obj._id,
    appointment: obj.appointment,
    patient: obj.patient,
    doctor: obj.doctor,
    uploadedBy: obj.uploadedBy,
    documentType: obj.documentType,
    resourceType: obj.resourceType,
    deliveryType: obj.deliveryType,
    format: obj.format,
    mimeType: obj.mimeType,
    originalFilename: obj.originalFilename,
    bytes: obj.bytes,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

/**
 * Parse pagination query parameters safely.
 */
const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
};

/**
 * Upload a Buffer to Cloudinary as an authenticated asset.
 */
const uploadBufferToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        return reject(error);
      }
      resolve(result);
    });
    stream.end(buffer);
  });
};

/**
 * Safely populate document references without exposing sensitive User fields.
 */
const populateDocumentQuery = (query) => {
  return query
    .populate('patient', 'name email')
    .populate('uploadedBy', 'name role')
    .populate({
      path: 'doctor',
      select: 'specialization qualification user',
      populate: { path: 'user', select: 'name' },
    })
    .populate('appointment', 'appointmentDate status consultationMode');
};

/**
 * Verify that the authenticated PATIENT or DOCTOR owns/is assigned to a document or appointment.
 */
const verifyOwnership = async (user, patientId, doctorId) => {
  if (user.role === 'PATIENT') {
    return patientId.toString() === user.id;
  }
  if (user.role === 'DOCTOR') {
    const doctorProfile = await Doctor.findOne({ user: user.id }).select('_id');
    if (!doctorProfile) return false;
    return doctorId.toString() === doctorProfile._id.toString();
  }
  return false;
};

/**
 * @desc   Upload a medical document for an appointment
 * @route  POST /api/medical-documents/upload
 * @access Patient or Doctor (must own/be assigned to appointment)
 */
export const uploadDocument = async (req, res, next) => {
  let uploadedAsset = null;

  try {
    const { appointmentId, documentType } = req.body;

    if (!appointmentId || !mongoose.isValidObjectId(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid appointmentId is required.',
      });
    }

    if (!documentType || !ALLOWED_DOCUMENT_TYPES.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: `documentType must be one of: ${ALLOWED_DOCUMENT_TYPES.join(', ')}`,
      });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (!ALLOWED_APPOINTMENT_STATUSES.includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot upload documents for an appointment with status ${appointment.status}.`,
      });
    }

    if (req.user.role === 'PATIENT') {
      if (!appointment.patient.equals(req.user.id)) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to upload documents to this appointment.',
        });
      }
      if (!PATIENT_ALLOWED_TYPES.includes(documentType)) {
        return res.status(403).json({
          success: false,
          message: `Patients may only upload document types: ${PATIENT_ALLOWED_TYPES.join(', ')}`,
        });
      }
    } else if (req.user.role === 'DOCTOR') {
      const doctorProfile = await Doctor.findOne({ user: req.user.id }).select('_id');
      if (!doctorProfile) {
        return res.status(403).json({
          success: false,
          message: 'Doctor profile not found.',
        });
      }
      if (!appointment.doctor.equals(doctorProfile._id)) {
        return res.status(403).json({
          success: false,
          message: 'You are not assigned to this appointment.',
        });
      }
      if (!DOCTOR_ALLOWED_TYPES.includes(documentType)) {
        return res.status(403).json({
          success: false,
          message: `Doctors may only upload document types: ${DOCTOR_ALLOWED_TYPES.join(', ')}`,
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to upload medical documents.',
      });
    }

    const { format, mimeType, resourceType, originalFilename, bytes } = req.fileMeta;
    const uniqueSuffix = crypto.randomUUID();
    const publicIdBase = `doc_${appointment._id}_${uniqueSuffix}`;
    const publicId = resourceType === 'raw' ? `${publicIdBase}.${format}` : publicIdBase;

    const uploadOptions = {
      folder: 'nabhacare/medical-documents',
      public_id: publicId,
      resource_type: resourceType,
      type: 'authenticated',
      overwrite: false,
    };

    if (resourceType === 'image') {
      uploadOptions.format = format;
    }

    uploadedAsset = await uploadBufferToCloudinary(req.file.buffer, uploadOptions);

    const document = await MedicalDocument.create({
      appointment: appointment._id,
      patient: appointment.patient,
      doctor: appointment.doctor,
      uploadedBy: req.user.id,
      documentType,
      cloudinaryPublicId: uploadedAsset.public_id,
      resourceType,
      deliveryType: 'authenticated',
      format,
      mimeType,
      originalFilename,
      bytes,
    });

    const populated = await populateDocumentQuery(
      MedicalDocument.findById(document._id)
    );

    return res.status(201).json({
      success: true,
      message: 'Medical document uploaded successfully.',
      data: formatDocument(populated),
    });
  } catch (error) {
    // Clean up orphaned Cloudinary asset if DB persistence failed
    if (uploadedAsset?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedAsset.public_id, {
          resource_type: req.fileMeta?.resourceType || 'image',
          type: 'authenticated',
          invalidate: true,
        });
      } catch {
        console.error(
          'Operational error: failed to delete orphaned Cloudinary asset:',
          uploadedAsset.public_id
        );
      }
    }
    next(error);
  }
};

/**
 * @desc   Get all medical documents for an appointment
 * @route  GET /api/medical-documents/appointment/:appointmentId
 * @access Patient (owner) or Doctor (assigned)
 */
export const getAppointmentDocuments = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    if (!mongoose.isValidObjectId(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID.',
      });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const authorized = await verifyOwnership(
      req.user,
      appointment.patient,
      appointment.doctor
    );
    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view documents for this appointment.',
      });
    }

    const { page, limit, skip } = getPagination(req.query);
    const filter = { appointment: appointment._id };

    const [docs, total] = await Promise.all([
      populateDocumentQuery(
        MedicalDocument.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
      ),
      MedicalDocument.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: docs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: docs.map(formatDocument),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get logged-in patient's medical documents
 * @route  GET /api/medical-documents/my
 * @access Patient
 */
export const getMyDocuments = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { patient: req.user.id };

    if (req.query.documentType) {
      if (!ALLOWED_DOCUMENT_TYPES.includes(req.query.documentType)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid documentType filter.',
        });
      }
      filter.documentType = req.query.documentType;
    }

    const [docs, total] = await Promise.all([
      populateDocumentQuery(
        MedicalDocument.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
      ),
      MedicalDocument.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: docs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: docs.map(formatDocument),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get medical documents for appointments assigned to the logged-in doctor
 * @route  GET /api/medical-documents/doctor/my
 * @access Doctor
 */
export const getDoctorDocuments = async (req, res, next) => {
  try {
    const doctorProfile = await Doctor.findOne({ user: req.user.id }).select('_id');
    if (!doctorProfile) {
      return res.status(403).json({
        success: false,
        message: 'Doctor profile not found.',
      });
    }

    const { page, limit, skip } = getPagination(req.query);
    const filter = { doctor: doctorProfile._id };

    if (req.query.documentType) {
      if (!ALLOWED_DOCUMENT_TYPES.includes(req.query.documentType)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid documentType filter.',
        });
      }
      filter.documentType = req.query.documentType;
    }

    const [docs, total] = await Promise.all([
      populateDocumentQuery(
        MedicalDocument.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
      ),
      MedicalDocument.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: docs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: docs.map(formatDocument),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get metadata for a specific medical document
 * @route  GET /api/medical-documents/:id
 * @access Patient (owner) or Doctor (assigned)
 */
export const getDocumentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID.',
      });
    }

    const doc = await populateDocumentQuery(MedicalDocument.findById(id));
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Medical document not found.',
      });
    }

    const patientId = doc.patient?._id || doc.patient;
    const doctorId = doc.doctor?._id || doc.doctor;
    const authorized = await verifyOwnership(req.user, patientId, doctorId);
    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this medical document.',
      });
    }

    return res.status(200).json({
      success: true,
      data: formatDocument(doc),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Generate a temporary signed URL to view/download an authenticated medical document
 * @route  GET /api/medical-documents/:id/access
 * @access Patient (owner) or Doctor (assigned)
 */
export const getDocumentAccessUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID.',
      });
    }

    const doc = await MedicalDocument.findById(id);
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Medical document not found.',
      });
    }

    const authorized = await verifyOwnership(req.user, doc.patient, doc.doctor);
    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this medical document.',
      });
    }

    const expiresAt = Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS;
    const download = req.query.download === 'true';

    // For raw files whose public_id already ends with .ext, pass empty format to avoid double extension
    const formatArg =
      doc.resourceType === 'raw' &&
      doc.cloudinaryPublicId.toLowerCase().endsWith(`.${doc.format}`)
        ? ''
        : doc.format;

    const signedUrl = cloudinary.utils.private_download_url(
      doc.cloudinaryPublicId,
      formatArg,
      {
        resource_type: doc.resourceType,
        type: 'authenticated',
        expires_at: expiresAt,
        attachment: download,
      }
    );

    return res.status(200).json({
      success: true,
      data: {
        id: doc._id,
        originalFilename: doc.originalFilename,
        mimeType: doc.mimeType,
        format: doc.format,
        expiresAt: new Date(expiresAt * 1000).toISOString(),
        expiresInSeconds: SIGNED_URL_TTL_SECONDS,
        url: signedUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

